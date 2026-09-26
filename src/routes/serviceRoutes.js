const express = require("express");

const router = express.Router();

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  requireAdmin,
} = require("../middleware/adminMiddleware");

const {
  validate,
  createServiceValidator,
  updateServiceValidator,
  serviceIdValidator,
} = require("../validators/serviceValidator");

const {
  create,
  getAll,
  getActive,
  getOne,
  update,
  deactivate,
} = require("../controllers/serviceController");

// ============================================
// PUBLIC ROUTES
// ============================================

// Get all active services
router.get(
  "/active",
  getActive
);

// Get a single service
router.get(
  "/:id",
  serviceIdValidator,
  validate,
  getOne
);

// ============================================
// ADMIN ROUTES
// ============================================

// Get all services
// Includes active and inactive services
router.get(
  "/",
  protect,
  requireAdmin,
  getAll
);

// Create a new service
router.post(
  "/",
  protect,
  requireAdmin,
  createServiceValidator,
  validate,
  create
);

// Update a service
router.patch(
  "/:id",
  protect,
  requireAdmin,
  updateServiceValidator,
  validate,
  update
);

// Deactivate a service
router.patch(
  "/:id/deactivate",
  protect,
  requireAdmin,
  serviceIdValidator,
  validate,
  deactivate
);

module.exports = router;