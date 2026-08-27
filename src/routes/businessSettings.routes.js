const express = require("express");

const {
  getSettings,
  createSettings,
  updateSettings,
  updateLocation,
} = require("../controllers/businessSettings.controller");

const {
  validate,
  createBusinessSettingsValidator,
  updateBusinessSettingsValidator,
  updateShopLocationValidator,
} = require("../validators/businessSettings.validator");

const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

const router = express.Router();

// ============================================
// ADMIN ROUTES
// ============================================

// GET CURRENT BUSINESS SETTINGS
// GET /api/business-settings

router.get(
  "/",
  protect,
  requireAdmin,
  getSettings
);

// INITIALIZE BUSINESS SETTINGS
// POST /api/business-settings

router.post(
  "/",
  protect,
  requireAdmin,
  createBusinessSettingsValidator,
  validate,
  createSettings
);

// UPDATE BUSINESS SETTINGS
// PATCH /api/business-settings

router.patch(
  "/",
  protect,
  requireAdmin,
  updateBusinessSettingsValidator,
  validate,
  updateSettings
);

// UPDATE SHOP LOCATION
// PATCH /api/business-settings/location

router.patch(
  "/location",
  protect,
  requireAdmin,
  updateShopLocationValidator,
  validate,
  updateLocation
);

module.exports = router;