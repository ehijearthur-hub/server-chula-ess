const {
  getBusinessSettings,
  createBusinessSettings,
  updateBusinessSettings,
  updateShopLocation,
} = require("../services/businessSettings.service");

const { success } = require("../utils/response");
const { asyncHandler } = require("../utils/helpers");

// ============================================
// GET BUSINESS SETTINGS
// ADMIN
// ============================================

const getSettings = asyncHandler(
  async (req, res) => {
    const settings =
      await getBusinessSettings();

    return success(
      res,
      200,
      "Business settings retrieved successfully",
      settings
    );
  }
);

// ============================================
// CREATE BUSINESS SETTINGS
// ADMIN
// ============================================

const createSettings = asyncHandler(
  async (req, res) => {
    const settings =
      await createBusinessSettings(
        req.body
      );

    return success(
      res,
      201,
      "Business settings created successfully",
      settings
    );
  }
);

// ============================================
// UPDATE BUSINESS SETTINGS
// ADMIN
// ============================================

const updateSettings = asyncHandler(
  async (req, res) => {
    const settings =
      await updateBusinessSettings(
        req.body
      );

    return success(
      res,
      200,
      "Business settings updated successfully",
      settings
    );
  }
);

// ============================================
// UPDATE SHOP LOCATION
// ADMIN
// ============================================

const updateLocation = asyncHandler(
  async (req, res) => {
    const settings =
      await updateShopLocation(
        req.body
      );

    return success(
      res,
      200,
      "Shop location updated successfully",
      settings
    );
  }
);

// ============================================
// EXPORTS
// ============================================

module.exports = {
  getSettings,
  createSettings,
  updateSettings,
  updateLocation,
};