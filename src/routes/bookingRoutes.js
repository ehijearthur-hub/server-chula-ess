const express = require("express");

const {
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
} = require("../controllers/bookingController");

const {
  createBookingValidator,
  bookingIdValidator,
  confirmBookingValidator,
  rescheduleBookingValidator,
  cancelBookingValidator,
} = require("../validators/bookingValidator");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  requireAdmin,
} = require("../middleware/adminMiddleware");

const router = express.Router();

// ============================================
// CUSTOMER ROUTES
// ============================================

// CREATE BOOKING
// POST /api/bookings

router.post(
  "/",
  protect,
  createBookingValidator,
  create
);

// GET MY BOOKINGS
// GET /api/bookings/my

router.get(
  "/my",
  protect,
  getMyBookings
);

// GET MY BOOKING BY ID
// GET /api/bookings/my/:id

router.get(
  "/my/:id",
  protect,
  bookingIdValidator,
  getMyBookingById
);

// ============================================
// ADMIN ROUTES
// ============================================

// GET BOOKING STATES
// GET /api/bookings/states
//
// Returns states currently represented in bookings.

router.get(
  "/states",
  protect,
  requireAdmin,
  getStates
);

// GET ALL BOOKINGS
// GET /api/bookings
//
// Optional query:
// GET /api/bookings?state=Edo
// GET /api/bookings?state=Delta
// GET /api/bookings?state=All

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