const {
  createBooking,
  getBookingById,
  getCustomerBookings,
  getAllBookings,
  getBookingStates,
  confirmBooking,
  rescheduleBooking,
  cancelBooking,
  completeBooking,
} = require("../services/bookingService");

const { success } = require("../utils/response");
const { asyncHandler } = require("../utils/helpers");

// ============================================
// CREATE BOOKING
// CUSTOMER
// ============================================

const create = asyncHandler(async (req, res) => {
  const booking = await createBooking({
    customerId: req.user._id,
    services: req.body.services,
    appointmentDate: req.body.appointmentDate,
    startTime: req.body.startTime,
    serviceType: req.body.serviceType,
    serviceLocation: req.body.serviceLocation,
    additionalDetails: req.body.additionalDetails,
  });

  return success(
    res,
    201,
    "Booking submitted successfully",
    booking
  );
});

// ============================================
// GET MY BOOKINGS
// CUSTOMER
// ============================================

const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await getCustomerBookings(
    req.user._id
  );

  return success(
    res,
    200,
    "Bookings retrieved successfully",
    bookings
  );
});

// ============================================
// GET MY BOOKING BY ID
// CUSTOMER
// ============================================

const getMyBookingById = asyncHandler(
  async (req, res) => {
    const booking = await getBookingById(
      req.params.id,
      req.user._id
    );

    return success(
      res,
      200,
      "Booking retrieved successfully",
      booking
    );
  }
);

// ============================================
// GET ALL BOOKINGS
// ADMIN
// ============================================

const getAll = asyncHandler(async (req, res) => {
  const { state } = req.query;

  const bookings = await getAllBookings(state);

  return success(
    res,
    200,
    state
      ? `Bookings retrieved for ${state}`
      : "Bookings retrieved successfully",
    bookings
  );
});

// ============================================
// GET AVAILABLE BOOKING STATES
// ADMIN
// ============================================

const getStates = asyncHandler(async (req, res) => {
  const states = await getBookingStates();

  return success(
    res,
    200,
    "Booking states retrieved successfully",
    states
  );
});

// ============================================
// GET ANY BOOKING BY ID
// ADMIN
// ============================================

const getById = asyncHandler(async (req, res) => {
  const booking = await getBookingById(
    req.params.id
  );

  return success(
    res,
    200,
    "Booking retrieved successfully",
    booking
  );
});

// ============================================
// CONFIRM BOOKING
// ADMIN
// ============================================

const confirm = asyncHandler(async (req, res) => {
  const booking = await confirmBooking(
    req.params.id,
    req.body.adminNotes
  );

  return success(
    res,
    200,
    "Booking confirmed successfully",
    booking
  );
});

// ============================================
// RESCHEDULE BOOKING
// ADMIN
// ============================================

const reschedule = asyncHandler(
  async (req, res) => {
    const booking = await rescheduleBooking({
      bookingId: req.params.id,
      newDate: req.body.appointmentDate,
      newStartTime: req.body.startTime,
      adminNotes: req.body.adminNotes,
    });

    return success(
      res,
      200,
      "Booking rescheduled successfully",
      booking
    );
  }
);

// ============================================
// CANCEL BOOKING
// ADMIN
// ============================================

const cancel = asyncHandler(async (req, res) => {
  const booking = await cancelBooking({
    bookingId: req.params.id,
    cancellationReason:
      req.body.cancellationReason,
    adminNotes: req.body.adminNotes,
  });

  return success(
    res,
    200,
    "Booking cancelled successfully",
    booking
  );
});

// ============================================
// COMPLETE BOOKING
// ADMIN
// ============================================

const complete = asyncHandler(async (req, res) => {
  const booking = await completeBooking(
    req.params.id
  );

  return success(
    res,
    200,
    "Booking marked as completed",
    booking
  );
});

module.exports = {
  create,
  getMyBookings,
  getMyBookingById,
  getAll,
  getStates,
  getById,
  confirm,
  reschedule,
  cancel,
  complete,
};