const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

const {
  validate,
  createAvailabilityValidator,
  updateAvailabilityValidator,
  availabilityIdValidator,
  checkSlotValidator,
} = require("../validators/availabilityValidator");

const {
  create,
  getByDate,
  getPublic,
  getAll,
  checkSlot,
  update,
  remove,
} = require("../controllers/availabilityController");

// ============================================
// PUBLIC ROUTES
// ============================================

// Get future availability records for customer booking
router.get(
  "/public",
  getPublic
);

// Get availability for a specific date
router.get(
  "/date/:date",
  getByDate
);

// Check whether a specific time slot is available
router.get(
  "/check-slot",
  checkSlotValidator,
  validate,
  checkSlot
);

// ============================================
// ADMIN ROUTES
// ============================================

// Get all availability records
router.get(
  "/",
  protect,
  requireAdmin,
  getAll
);

// Create availability
router.post(
  "/",
  protect,
  requireAdmin,
  createAvailabilityValidator,
  validate,
  create
);

// Update availability
router.patch(
  "/:id",
  protect,
  requireAdmin,
  updateAvailabilityValidator,
  validate,
  update
);

// Delete availability
router.delete(
  "/:id",
  protect,
  requireAdmin,
  availabilityIdValidator,
  validate,
  remove
);

module.exports = router;