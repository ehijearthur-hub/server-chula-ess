const Availability = require("../models/Availability");
const Booking = require("../models/Booking");

// ============================================
// CONSTANTS / HELPERS
// ============================================

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Convert a date into a date-only UTC value.
 *
 * This ensures that availability and booking
 * lookups for the same calendar date use the
 * same stored date value.
 */
const normalizeDate = (date) => {
  const normalizedDate = new Date(date);

  if (Number.isNaN(normalizedDate.getTime())) {
    const error = new Error("Invalid date");
    error.statusCode = 400;
    throw error;
  }

  normalizedDate.setUTCHours(0, 0, 0, 0);

  return normalizedDate;
};

/**
 * Validate HH:mm time format.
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
 * Validate a working-hour range.
 */
const validateTimeRange = (startTime, endTime) => {
  validateTimeFormat(startTime, "Start time");
  validateTimeFormat(endTime, "End time");

  if (startTime >= endTime) {
    const error = new Error(
      "End time must be after start time"
    );

    error.statusCode = 400;
    throw error;
  }
};

// ============================================
// BLOCKED PERIOD VALIDATION
// ============================================

const validateBlockedPeriods = (
  blockedPeriods,
  availabilityStart,
  availabilityEnd
) => {
  if (!Array.isArray(blockedPeriods)) {
    const error = new Error(
      "Blocked periods must be an array"
    );

    error.statusCode = 400;
    throw error;
  }

  for (const period of blockedPeriods) {
    if (!period.startTime || !period.endTime) {
      const error = new Error(
        "Each blocked period must have a start time and end time"
      );

      error.statusCode = 400;
      throw error;
    }

    validateTimeFormat(
      period.startTime,
      "Blocked period start time"
    );

    validateTimeFormat(
      period.endTime,
      "Blocked period end time"
    );

    if (period.startTime >= period.endTime) {
      const error = new Error(
        "Blocked period end time must be after start time"
      );

      error.statusCode = 400;
      throw error;
    }

    if (
      period.startTime < availabilityStart ||
      period.endTime > availabilityEnd
    ) {
      const error = new Error(
        "Blocked periods must fall within availability hours"
      );

      error.statusCode = 400;
      throw error;
    }
  }

  // Prevent blocked periods from overlapping
  for (let i = 0; i < blockedPeriods.length; i++) {
    for (let j = i + 1; j < blockedPeriods.length; j++) {
      const first = blockedPeriods[i];
      const second = blockedPeriods[j];

      const overlaps =
        first.startTime < second.endTime &&
        first.endTime > second.startTime;

      if (overlaps) {
        const error = new Error(
          "Blocked periods cannot overlap"
        );

        error.statusCode = 400;
        throw error;
      }
    }
  }
};

// ============================================
// CREATE AVAILABILITY
// ============================================

const createAvailability = async (availabilityData) => {
  const {
    date,
    startTime,
    endTime,
    isAvailable,
    blockedPeriods,
  } = availabilityData;

  const normalizedDate = normalizeDate(date);

  validateTimeRange(startTime, endTime);

  // Check whether availability already exists
  // for this calendar date.
  const existingAvailability = await Availability.findOne({
    date: normalizedDate,
  });

  if (existingAvailability) {
    const error = new Error(
      "Availability already exists for this date"
    );

    error.statusCode = 409;
    throw error;
  }

  const periods = blockedPeriods || [];

  validateBlockedPeriods(
    periods,
    startTime,
    endTime
  );

  const availability = await Availability.create({
    date: normalizedDate,
    startTime,
    endTime,
    isAvailable: isAvailable ?? true,
    blockedPeriods: periods,
  });

  return availability;
};

// ============================================
// GET AVAILABILITY BY DATE
// ============================================

const getAvailabilityByDate = async (date) => {
  const normalizedDate = normalizeDate(date);

  const availability = await Availability.findOne({
    date: normalizedDate,
  });

  if (!availability) {
    const error = new Error(
      "Availability not found for this date"
    );

    error.statusCode = 404;
    throw error;
  }

  return availability;
};

// ============================================
// GET PUBLIC AVAILABILITY
// CUSTOMER BOOKING
// ============================================

const getPublicAvailability = async () => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  return Availability.find({
    date: { $gte: today },
    isAvailable: true,
  })
    .select("date startTime endTime isAvailable blockedPeriods")
    .sort({ date: 1 });
};

// ============================================
// GET ALL AVAILABILITY
// ADMIN
// ============================================

const getAllAvailability = async () => {
  return Availability.find().sort({ date: 1 });
};

// ============================================
// UPDATE AVAILABILITY
// ============================================

const updateAvailability = async (
  availabilityId,
  updateData
) => {
  const availability = await Availability.findById(
    availabilityId
  );

  if (!availability) {
    const error = new Error(
      "Availability not found"
    );

    error.statusCode = 404;
    throw error;
  }

  const startTime =
    updateData.startTime ?? availability.startTime;

  const endTime =
    updateData.endTime ?? availability.endTime;

  validateTimeRange(startTime, endTime);

  const blockedPeriods =
    updateData.blockedPeriods ??
    availability.blockedPeriods;

  validateBlockedPeriods(
    blockedPeriods,
    startTime,
    endTime
  );

  // Normalize date if it is being changed.
  if (updateData.date) {
    const normalizedDate = normalizeDate(
      updateData.date
    );

    const existingAvailability =
      await Availability.findOne({
        date: normalizedDate,
        _id: { $ne: availabilityId },
      });

    if (existingAvailability) {
      const error = new Error(
        "Availability already exists for this date"
      );

      error.statusCode = 409;
      throw error;
    }

    updateData.date = normalizedDate;
  }

  Object.assign(availability, updateData);

  // Ensure the validated values are saved.
  availability.startTime = startTime;
  availability.endTime = endTime;
  availability.blockedPeriods = blockedPeriods;

  return availability.save();
};

// ============================================
// DELETE AVAILABILITY
// ============================================

const deleteAvailability = async (availabilityId) => {
  const availability =
    await Availability.findByIdAndDelete(
      availabilityId
    );

  if (!availability) {
    const error = new Error(
      "Availability not found"
    );

    error.statusCode = 404;
    throw error;
  }

  return availability;
};

// ============================================
// CHECK BLOCKED PERIOD
// ============================================

const isTimeBlocked = (
  availability,
  requestedStart,
  requestedEnd
) => {
  return availability.blockedPeriods.some(
    (period) =>
      requestedStart < period.endTime &&
      requestedEnd > period.startTime
  );
};

// ============================================
// CHECK SLOT AVAILABILITY
// ============================================

const checkSlotAvailability = async ({
  date,
  startTime,
  endTime,
  excludeBookingId = null,
}) => {
  const normalizedDate = normalizeDate(date);

  validateTimeRange(startTime, endTime);

  // Find availability configuration for the date.
  const availability = await Availability.findOne({
    date: normalizedDate,
  });

  if (!availability) {
    return {
      available: false,
      reason:
        "No availability has been configured for this date",
    };
  }

  // Business is closed/unavailable for the date.
  if (!availability.isAvailable) {
    return {
      available: false,
      reason:
        "The business is unavailable on this date",
    };
  }

  // Requested appointment must fit inside
  // the configured working hours.
  if (
    startTime < availability.startTime ||
    endTime > availability.endTime
  ) {
    return {
      available: false,
      reason:
        "Requested time is outside working hours",
    };
  }

  // Check blocked periods.
  if (
    isTimeBlocked(
      availability,
      startTime,
      endTime
    )
  ) {
    return {
      available: false,
      reason:
        "Requested time overlaps a blocked period",
    };
  }

  // ============================================
  // CHECK EXISTING BOOKINGS
  // ============================================

  const bookingQuery = {
    appointmentDate: normalizedDate,

    // Only bookings that still occupy a slot
    // should prevent another booking.
    status: {
      $in: [
        "Pending",
        "Confirmed",
        "Rescheduled",
      ],
    },

    // Existing booking starts before requested
    // appointment ends.
    startTime: {
      $lt: endTime,
    },

    // Existing booking ends after requested
    // appointment starts.
    endTime: {
      $gt: startTime,
    },
  };

  // When checking a booking during rescheduling,
  // exclude the booking being rescheduled.
  if (excludeBookingId) {
    bookingQuery._id = {
      $ne: excludeBookingId,
    };
  }

  const conflictingBooking =
    await Booking.findOne(bookingQuery);

  if (conflictingBooking) {
    return {
      available: false,
      reason:
        "Requested time conflicts with an existing booking",
      conflictingBooking,
    };
  }

  return {
    available: true,
  };
};

// ============================================
// EXPORTS
// ============================================

module.exports = {
  createAvailability,
  getAvailabilityByDate,
  getPublicAvailability,
  getAllAvailability,
  updateAvailability,
  deleteAvailability,
  isTimeBlocked,
  checkSlotAvailability,
};