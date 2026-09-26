const mongoose = require("mongoose");

const Booking = require("../models/Booking");
const Service = require("../models/Service");
const BusinessSettings = require("../models/BusinessSettings");

const { checkSlotAvailability } = require("./availabilityService");
const emailService = require("./emailService");

// ============================================
// CONSTANTS / HELPERS
// ============================================

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Convert a date into a date-only UTC value.
 *
 * This keeps booking dates consistent with the
 * Availability model.
 */
const normalizeDate = (date) => {
  const normalizedDate = new Date(date);

  if (Number.isNaN(normalizedDate.getTime())) {
    const error = new Error("Invalid appointment date");
    error.statusCode = 400;
    throw error;
  }

  normalizedDate.setUTCHours(0, 0, 0, 0);

  return normalizedDate;
};

/**
 * Validate HH:mm format.
 */
const validateTimeFormat = (time, fieldName) => {
  if (typeof time !== "string" || !TIME_REGEX.test(time)) {
    const error = new Error(
      `${fieldName} must be in HH:mm format`
    );

    error.statusCode = 400;
    throw error;
  }
};

/**
 * Convert HH:mm into total minutes.
 *
 * Example:
 * "10:30" -> 630
 */
const timeToMinutes = (time) => {
  validateTimeFormat(time, "Time");

  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
};

/**
 * Convert total minutes back to HH:mm.
 *
 * Example:
 * 630 -> "10:30"
 */
const minutesToTime = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(
    remainingMinutes
  ).padStart(2, "0")}`;
};

/**
 * Create a standard application error.
 */
const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;

  return error;
};

// ============================================
// BOOKING EMAIL HELPERS
// ============================================

/**
 * Reload a booking with the customer and services
 * populated so the email service receives complete data.
 */
const getBookingForEmail = async (bookingId) => {
  return Booking.findById(bookingId)
    .populate(
      "customer",
      "fullname email phoneNumber"
    )
    .populate(
      "services",
      "name description price shopPrice homePrice duration category"
    );
};

/**
 * Send booking email without allowing an email
 * failure to break the booking operation.
 */
const sendBookingEmailSafely = async (
  emailType,
  booking
) => {
  try {
    if (
      !booking ||
      !booking.customer ||
      !booking.customer.email
    ) {
      console.error(
        `Booking ${emailType} email skipped: customer email not found`
      );

      return;
    }

    const emailData = {
      customerName: booking.customer.fullname,
      customerEmail: booking.customer.email,
      booking,
    };

    if (emailType === "confirmed") {
      await emailService.sendBookingConfirmedEmail(
        emailData
      );
    }

    if (emailType === "rescheduled") {
      await emailService.sendBookingRescheduledEmail(
        emailData
      );
    }

    if (emailType === "cancelled") {
      await emailService.sendBookingCancelledEmail(
        emailData
      );
    }
  } catch (emailError) {
    console.error(
      `Booking ${emailType} email failed:`,
      emailError
    );
  }
};

// ============================================
// VALIDATE CUSTOMER
// ============================================

/**
 * Make sure the authenticated customer ID
 * is a valid MongoDB ObjectId.
 *
 * Authentication middleware should already have
 * identified the user before this service is called.
 *
 * Guest booking is NOT allowed in the MVP.
 */
const validateCustomerId = (customerId) => {
  if (
    !customerId ||
    !mongoose.Types.ObjectId.isValid(customerId)
  ) {
    throw createError("Invalid customer ID", 400);
  }
};

// ============================================
// SERVICE VALIDATION
// ============================================

/**
 * Get and validate all selected services.
 *
 * The customer can select ANY number of services.
 *
 * Important:
 * - Duplicate service IDs are rejected.
 * - Every service must exist.
 * - Every service must be active.
 */
const getSelectedServices = async (serviceIds) => {
  if (
    !Array.isArray(serviceIds) ||
    serviceIds.length === 0
  ) {
    throw createError(
      "At least one service must be selected",
      400
    );
  }

  // Detect duplicate service IDs.
  const uniqueServiceIds = [
    ...new Set(
      serviceIds.map((id) => String(id))
    ),
  ];

  if (
    uniqueServiceIds.length !== serviceIds.length
  ) {
    throw createError(
      "A service cannot be selected more than once",
      400
    );
  }

  // Validate every ID before querying MongoDB.
  for (const serviceId of uniqueServiceIds) {
    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      throw createError(
        `Invalid service ID: ${serviceId}`,
        400
      );
    }
  }

  const services = await Service.find({
    _id: {
      $in: uniqueServiceIds,
    },
  });

  if (
    services.length !== uniqueServiceIds.length
  ) {
    throw createError(
      "One or more selected services were not found",
      404
    );
  }

  const inactiveService = services.find(
    (service) => !service.isActive
  );

  if (inactiveService) {
    throw createError(
      `Service "${inactiveService.name}" is currently unavailable`,
      400
    );
  }

  return services;
};

// ============================================
// CALCULATE BOOKING DETAILS
// ============================================

/**
 * Calculate total duration and total price.
 *
 * Shop:
 * Uses shopPrice.
 *
 * Home:
 * Uses homePrice.
 *
 * Legacy fallback:
 * If an older service does not yet have shopPrice/homePrice,
 * the existing price field is used.
 *
 * The returned servicePriceBreakdown is saved into the
 * Booking document so historical bookings keep the price
 * that was actually charged at the time of booking.
 */
const calculateBookingDetails = (
  services,
  serviceType
) => {
  if (!["Home", "Shop"].includes(serviceType)) {
    throw createError(
      "Service type must be either Home or Shop",
      400
    );
  }

  const totalDuration = services.reduce(
    (total, service) =>
      total + Number(service.duration),
    0
  );

  const servicePriceBreakdown = services.map(
    (service) => {
      let price;

      // ------------------------------------------
      // HOME SERVICE PRICE
      // ------------------------------------------

      if (serviceType === "Home") {
        price =
          service.homePrice ??
          service.shopPrice ??
          service.price;
      }

      // ------------------------------------------
      // SHOP SERVICE PRICE
      // ------------------------------------------

      if (serviceType === "Shop") {
        price =
          service.shopPrice ??
          service.price;
      }

      // ------------------------------------------
      // VALIDATE PRICE
      // ------------------------------------------

      if (
        price === undefined ||
        price === null ||
        Number.isNaN(Number(price))
      ) {
        throw createError(
          `Price is not configured for service "${service.name}"`,
          400
        );
      }

      return {
        service: service._id,
        name: service.name,
        price: Number(price),
        duration: Number(service.duration),
      };
    }
  );

  // --------------------------------------------
  // TOTAL PRICE
  // --------------------------------------------

  const totalPrice =
    servicePriceBreakdown.reduce(
      (total, item) =>
        total + item.price,
      0
    );

  return {
    totalDuration,
    totalPrice,
    servicePriceBreakdown,
  };
};

// ============================================
// CALCULATE END TIME
// ============================================

/**
 * Calculate appointment end time from:
 *
 * startTime + totalDuration
 */
const calculateEndTime = (
  startTime,
  totalDuration
) => {
  const startMinutes = timeToMinutes(startTime);

  const endMinutes =
    startMinutes + totalDuration;

  // Prevent appointments from going beyond 23:59.
  if (endMinutes > 23 * 60 + 59) {
    throw createError(
      "Appointment would extend beyond the end of the day",
      400
    );
  }

  return minutesToTime(endMinutes);
};

// ============================================
// AVAILABILITY INTEGRATION
// ============================================

/**
 * Make sure the requested booking slot is available.
 *
 * The actual availability logic lives in:
 *
 * availabilityService.js
 *
 * This function simply calls that service and
 * converts an unavailable result into an error
 * suitable for the booking flow.
 */
const ensureSlotAvailable = async ({
  date,
  startTime,
  endTime,
  excludeBookingId = null,
}) => {
  const result = await checkSlotAvailability({
    date,
    startTime,
    endTime,
    excludeBookingId,
  });

  if (!result.available) {
    const statusCode =
      result.reason ===
      "Requested time conflicts with an existing booking"
        ? 409
        : 400;

    throw createError(
      result.reason,
      statusCode
    );
  }

  return result;
};

// ============================================
// GET BUSINESS SETTINGS
// ============================================

/**
 * MVP has one BusinessSettings document.
 *
 * This function retrieves the current business
 * configuration.
 */
const getBusinessSettings = async () => {
  const settings = await BusinessSettings.findOne({
    isActive: true,
  });

  if (!settings) {
    throw createError(
      "Business settings have not been configured",
      500
    );
  }

  return settings;
};

// ============================================
// VALIDATE SERVICE LOCATION
// ============================================

/**
 * Validate Home Service / Shop Service.
 *
 * HOME:
 * Customer provides the service location.
 *
 * SHOP:
 * Get the current Admin-managed business location.
 */
const resolveServiceLocation = async (
  serviceType,
  serviceLocation
) => {
  if (!["Home", "Shop"].includes(serviceType)) {
    throw createError(
      "Service type must be either Home or Shop",
      400
    );
  }

  const settings =
    await getBusinessSettings();

  // ============================================
  // HOME SERVICE
  // ============================================

  if (serviceType === "Home") {
    if (!settings.homeServiceEnabled) {
      throw createError(
        "Home Service is currently unavailable",
        400
      );
    }

    if (!serviceLocation) {
      throw createError(
        "Service location is required for Home Service",
        400
      );
    }

    const requiredFields = [
      "address",
      "city",
      "state",
    ];

    for (const field of requiredFields) {
      if (
        !serviceLocation[field] ||
        !String(
          serviceLocation[field]
        ).trim()
      ) {
        throw createError(
          `${field} is required for Home Service`,
          400
        );
      }
    }

    return {
      address:
        serviceLocation.address.trim(),

      city:
        serviceLocation.city.trim(),

      state:
        serviceLocation.state.trim(),

      landmark:
        serviceLocation.landmark?.trim() ||
        null,

      additionalInfo:
        serviceLocation.additionalInfo?.trim() ||
        null,

      latitude:
        serviceLocation.latitude ??
        null,

      longitude:
        serviceLocation.longitude ??
        null,
    };
  }

  // ============================================
  // SHOP SERVICE
  // ============================================

  if (!settings.shopLocation) {
    throw createError(
      "The current Shop Service location has not been configured",
      400
    );
  }

  const shopLocation =
    settings.shopLocation;

  if (
    !shopLocation.address ||
    !shopLocation.city ||
    !shopLocation.state
  ) {
    throw createError(
      "The current Shop Service location is incomplete",
      500
    );
  }

  /**
   * IMPORTANT:
   *
   * We use the Admin's current location rather
   * than trusting a location sent by the customer.
   *
   * This creates a snapshot of the current location
   * inside the Booking document.
   */
  return {
    address: shopLocation.address,

    city: shopLocation.city,

    state: shopLocation.state,

    landmark:
      shopLocation.landmark ?? null,

    additionalInfo: null,

    latitude:
      shopLocation.latitude ?? null,

    longitude:
      shopLocation.longitude ?? null,
  };
};

// ============================================
// CREATE BOOKING
// ============================================

const createBooking = async ({
  customerId,
  services,
  appointmentDate,
  startTime,
  serviceType,
  serviceLocation,
  additionalDetails,
}) => {
  // ============================================
  // CUSTOMER
  // ============================================

  // Account is required for booking in the MVP.
  validateCustomerId(customerId);

  // ============================================
  // DATE
  // ============================================

  const normalizedDate =
    normalizeDate(
      appointmentDate
    );

  // ============================================
  // TIME
  // ============================================

  validateTimeFormat(
    startTime,
    "Appointment start time"
  );

  // ============================================
  // SERVICE TYPE
  // ============================================

  if (!["Home", "Shop"].includes(serviceType)) {
    throw createError(
      "Service type must be either Home or Shop",
      400
    );
  }

  // ============================================
  // SERVICES
  // ============================================

  const selectedServices =
    await getSelectedServices(
      services
    );

  // ============================================
  // CALCULATE DURATION + PRICE
  // ============================================

  /**
   * IMPORTANT:
   *
   * serviceType is passed here so the system
   * knows whether to use:
   *
   * Home  -> homePrice
   * Shop  -> shopPrice
   *
   * servicePriceBreakdown is also returned so
   * we can snapshot the exact price used.
   */
  const {
    totalDuration,
    totalPrice,
    servicePriceBreakdown,
  } =
    calculateBookingDetails(
      selectedServices,
      serviceType
    );

  // ============================================
  // CALCULATE END TIME
  // ============================================

  const endTime =
    calculateEndTime(
      startTime,
      totalDuration
    );

  // ============================================
  // SERVICE LOCATION
  // ============================================

  const resolvedLocation =
    await resolveServiceLocation(
      serviceType,
      serviceLocation
    );

  // ============================================
  // AVAILABILITY
  // ============================================

  await ensureSlotAvailable({
    date: normalizedDate,
    startTime,
    endTime,
  });

  // ============================================
  // CREATE BOOKING
  // ============================================

  const booking =
    await Booking.create({
      // ----------------------------------------
      // Authenticated customer
      // ----------------------------------------

      customer: customerId,

      // ----------------------------------------
      // Selected services
      // ----------------------------------------

      services:
        selectedServices.map(
          (service) => service._id
        ),

      // ----------------------------------------
      // Combined service duration
      // ----------------------------------------

      totalDuration,

      // ----------------------------------------
      // Appointment details
      // ----------------------------------------

      appointmentDate:
        normalizedDate,

      startTime,

      endTime,

      // ----------------------------------------
      // Service type
      // ----------------------------------------

      serviceType,

      // ----------------------------------------
      // Resolved/snapshotted location
      // ----------------------------------------

      serviceLocation:
        resolvedLocation,

      // ----------------------------------------
      // Optional customer requirements
      // ----------------------------------------

      additionalDetails:
        additionalDetails?.trim() ||
        null,

      // ----------------------------------------
      // Calculated total price
      // ----------------------------------------

      totalPrice,

      // ----------------------------------------
      // PRICE SNAPSHOT
      // ----------------------------------------
      //
      // This preserves the exact price that
      // the customer booked at.
      //
      // Future changes to Service.homePrice
      // or Service.shopPrice will NOT change
      // this historical booking.
      // ----------------------------------------

      servicePriceBreakdown,

      // ----------------------------------------
      // New bookings start as Pending
      // ----------------------------------------

      status: "Pending",
    });

  return booking;
};

// ============================================
// GET BOOKING BY ID
// ============================================

const getBookingById = async (
  bookingId,
  customerId = null
) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw createError(
      "Invalid booking ID",
      400
    );
  }

  const query = {
    _id: bookingId,
  };

  // If customerId is supplied, only allow
  // that customer to retrieve their booking.
  if (customerId) {
    validateCustomerId(customerId);

    query.customer = customerId;
  }

  const booking =
    await Booking.findOne(query)
      .populate(
        "customer",
        "fullname email phoneNumber role"
      )
      .populate(
        "services",
        "name description price shopPrice homePrice duration category"
      );

  if (!booking) {
    throw createError(
      "Booking not found",
      404
    );
  }

  return booking;
};

// ============================================
// GET CUSTOMER BOOKINGS
// ============================================

const getCustomerBookings = async (
  customerId
) => {
  validateCustomerId(customerId);

  return Booking.find({
    customer: customerId,
  })
    .populate(
      "services",
      "name description price shopPrice homePrice duration category"
    )
    .sort({
      appointmentDate: -1,
      startTime: -1,
    });
};

// ============================================
// GET ALL BOOKINGS
// ADMIN
// ============================================

const getAllBookings = async (
  state = null
) => {
  const filter = {};

  // ==========================================
  // OPTIONAL STATE FILTER
  // ==========================================

  if (
    state &&
    typeof state === "string" &&
    state.trim() &&
    state.trim().toLowerCase() !== "all"
  ) {
    const normalizedState =
      state.trim();

    // Escape special RegExp characters.
    const escapedState =
      normalizedState.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

    // Exact state match, but case-insensitive.
    //
    // Edo
    // edo
    // EDO
    //
    // will all match Edo.
    filter["serviceLocation.state"] =
      new RegExp(
        `^${escapedState}$`,
        "i"
      );
  }

  return Booking.find(filter)
    .populate(
      "customer",
      "fullname email phoneNumber role"
    )
    .populate(
      "services",
      "name description price shopPrice homePrice duration category"
    )
    .sort({
      appointmentDate: 1,
      startTime: 1,
    });
};

// ============================================
// GET BOOKING STATES
// ADMIN
// ============================================

const getBookingStates =
  async () => {
    const states =
      await Booking.distinct(
        "serviceLocation.state"
      );

    return states
      .filter(
        (state) =>
          typeof state === "string" &&
          state.trim().length > 0
      )
      .map((state) =>
        state.trim()
      )
      .sort((a, b) =>
        a.localeCompare(b)
      );
  };

// ============================================
// CONFIRM BOOKING
// ADMIN
// ============================================

const confirmBooking = async (
  bookingId,
  adminNotes = null
) => {
  const booking =
    await Booking.findById(
      bookingId
    );

  if (!booking) {
    throw createError(
      "Booking not found",
      404
    );
  }

  if (booking.status !== "Pending") {
    throw createError(
      `Only Pending bookings can be confirmed. Current status: ${booking.status}`,
      400
    );
  }

  // Re-check availability before confirmation.
  //
  // Another booking may have been created
  // after this booking was submitted.
  //
  // Exclude this booking itself so it does
  // not conflict with its own time slot.
  await ensureSlotAvailable({
    date: booking.appointmentDate,

    startTime: booking.startTime,

    endTime: booking.endTime,

    excludeBookingId:
      booking._id,
  });

  booking.status = "Confirmed";

  if (adminNotes !== undefined) {
    booking.adminNotes =
      adminNotes?.trim() ||
      null;
  }

  const savedBooking =
    await booking.save();

  const emailBooking =
    await getBookingForEmail(
      savedBooking._id
    );

  await sendBookingEmailSafely(
    "confirmed",
    emailBooking
  );

  return savedBooking;
};

// ============================================
// RESCHEDULE BOOKING
// ADMIN
// ============================================

const rescheduleBooking = async ({
  bookingId,
  newDate,
  newStartTime,
  adminNotes = null,
}) => {
  const booking =
    await Booking.findById(
      bookingId
    );

  if (!booking) {
    throw createError(
      "Booking not found",
      404
    );
  }

  if (
    booking.status === "Cancelled" ||
    booking.status === "Completed"
  ) {
    throw createError(
      `A ${booking.status.toLowerCase()} booking cannot be rescheduled`,
      400
    );
  }

  const normalizedDate =
    normalizeDate(newDate);

  validateTimeFormat(
    newStartTime,
    "New appointment start time"
  );

  // Duration does NOT change when rescheduling.
  const newEndTime =
    calculateEndTime(
      newStartTime,
      booking.totalDuration
    );

  // Check the new slot while excluding
  // the booking currently being rescheduled.
  await ensureSlotAvailable({
    date: normalizedDate,

    startTime: newStartTime,

    endTime: newEndTime,

    excludeBookingId:
      booking._id,
  });

  // Preserve the old appointment details.
  booking.rescheduledFrom = {
    date: booking.appointmentDate,

    startTime: booking.startTime,

    endTime: booking.endTime,
  };

  // Apply new appointment details.
  booking.appointmentDate =
    normalizedDate;

  booking.startTime =
    newStartTime;

  booking.endTime =
    newEndTime;

  booking.status = "Rescheduled";

  if (adminNotes !== undefined) {
    booking.adminNotes =
      adminNotes?.trim() ||
      null;
  }

  const savedBooking =
    await booking.save();

  const emailBooking =
    await getBookingForEmail(
      savedBooking._id
    );

  await sendBookingEmailSafely(
    "rescheduled",
    emailBooking
  );

  return savedBooking;
};

// ============================================
// CANCEL BOOKING
// ADMIN
// ============================================

const cancelBooking = async ({
  bookingId,
  cancellationReason = null,
  adminNotes = null,
}) => {
  const booking =
    await Booking.findById(
      bookingId
    );

  if (!booking) {
    throw createError(
      "Booking not found",
      404
    );
  }

  if (booking.status === "Cancelled") {
    throw createError(
      "Booking is already cancelled",
      400
    );
  }

  if (booking.status === "Completed") {
    throw createError(
      "A completed booking cannot be cancelled",
      400
    );
  }

  booking.status = "Cancelled";

  booking.cancellationReason =
    cancellationReason?.trim() ||
    null;

  if (adminNotes !== undefined) {
    booking.adminNotes =
      adminNotes?.trim() ||
      null;
  }

  const savedBooking =
    await booking.save();

  const emailBooking =
    await getBookingForEmail(
      savedBooking._id
    );

  await sendBookingEmailSafely(
    "cancelled",
    emailBooking
  );

  return savedBooking;
};

// ============================================
// COMPLETE BOOKING
// ADMIN
// ============================================

const completeBooking = async (
  bookingId
) => {
  const booking =
    await Booking.findById(
      bookingId
    );

  if (!booking) {
    throw createError(
      "Booking not found",
      404
    );
  }

  if (booking.status !== "Confirmed") {
    throw createError(
      "Only Confirmed bookings can be marked as Completed",
      400
    );
  }

  booking.status = "Completed";

  return booking.save();
};

// ============================================
// EXPORTS
// ============================================

module.exports = {
  createBooking,
  getBookingById,
  getCustomerBookings,
  getAllBookings,
  getBookingStates,
  confirmBooking,
  rescheduleBooking,
  cancelBooking,
  completeBooking,
};