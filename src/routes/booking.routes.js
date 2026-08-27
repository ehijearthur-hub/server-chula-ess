const express = require("express");

const {
  create,
  getMyBookings,
  getMyBookingById,
  getAll,
  getById,
  confirm,
  reschedule,
  cancel,
  complete,
} = require("../controllers/booking.controller");

const {
  createBookingValidator,
  bookingIdValidator,
  confirmBookingValidator,
  rescheduleBookingValidator,
  cancelBookingValidator,
} = require("../validators/booking.validator");

const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

const router = express.Router();

// ============================================
// CUSTOMER ROUTES
// ============================================

// CREATE BOOKING
// POST /api/bookings
//
// Customer must be logged in.
router.post(
  "/",
  protect,
  createBookingValidator,
  create
);

// GET MY BOOKINGS
// GET /api/bookings/my
//
// Customer can only see their own bookings.
router.get(
  "/my",
  protect,
  getMyBookings
);

// GET MY BOOKING BY ID
// GET /api/bookings/my/:id
//
// Customer can only access their own booking.
router.get(
  "/my/:id",
  protect,
  bookingIdValidator,
  getMyBookingById
);

// ============================================
// ADMIN ROUTES
// ============================================

// GET ALL BOOKINGS
// GET /api/bookings
router.get(
  "/",
  protect,
  requireAdmin,
  getAll
);

// GET ANY BOOKING BY ID
// GET /api/bookings/:id
router.get(
  "/:id",
  protect,
  requireAdmin,
  bookingIdValidator,
  getById
);

// CONFIRM BOOKING
// PATCH /api/bookings/:id/confirm
router.patch(
  "/:id/confirm",
  protect,
  requireAdmin,
  confirmBookingValidator,
  confirm
);

// RESCHEDULE BOOKING
// PATCH /api/bookings/:id/reschedule
router.patch(
  "/:id/reschedule",
  protect,
  requireAdmin,
  rescheduleBookingValidator,
  reschedule
);

// CANCEL BOOKING
// PATCH /api/bookings/:id/cancel
router.patch(
  "/:id/cancel",
  protect,
  requireAdmin,
  cancelBookingValidator,
  cancel
);

// COMPLETE BOOKING
// PATCH /api/bookings/:id/complete
router.patch(
  "/:id/complete",
  protect,
  requireAdmin,
  bookingIdValidator,
  complete
);

module.exports = router;