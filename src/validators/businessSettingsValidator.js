const { body, validationResult } = require("express-validator");

// ============================================
// VALIDATION RESULT
// ============================================

const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array(),
        });
    }

    next();
};

// ============================================
// CREATE BUSINESS SETTINGS
// ============================================

const createBusinessSettingsValidator = [
    body("businessName")
        .optional()
        .trim()
        .isLength({ min: 2 })
        .withMessage(
            "Business name must be at least 2 characters"
        ),

    body("phone")
        .optional()
        .trim(),

    body("email")
        .optional()
        .trim()
        .isEmail()
        .withMessage(
            "Please provide a valid business email"
        ),

    // SHOP LOCATION

    body("shopLocation")
        .optional()
        .isObject()
        .withMessage(
            "Shop location must be an object"
        ),

    body("shopLocation.address")
        .if(body("shopLocation").exists())
        .trim()
        .notEmpty()
        .withMessage(
            "Shop address is required"
        ),

    body("shopLocation.city")
        .if(body("shopLocation").exists())
        .trim()
        .notEmpty()
        .withMessage(
            "Shop city is required"
        ),

    body("shopLocation.state")
        .if(body("shopLocation").exists())
        .trim()
        .notEmpty()
        .withMessage(
            "Shop state is required"
        ),

    body("shopLocation.latitude")
        .optional({ nullable: true })
        .isFloat({ min: -90, max: 90 })
        .withMessage(
            "Latitude must be between -90 and 90"
        ),

    body("shopLocation.longitude")
        .optional({ nullable: true })
        .isFloat({ min: -180, max: 180 })
        .withMessage(
            "Longitude must be between -180 and 180"
        ),

    // HOME SERVICE

    body("homeServiceEnabled")
        .optional()
        .isBoolean()
        .withMessage(
            "homeServiceEnabled must be a boolean"
        ),

    body("homeServiceFee")
        .optional()
        .isFloat({ min: 0 })
        .withMessage(
            "Home service fee must be a non-negative number"
        ),

    // SOCIAL LINKS

    body("instagramUrl")
        .optional()
        .trim()
        .isURL()
        .withMessage(
            "Instagram URL must be a valid URL"
        ),

    body("facebookUrl")
        .optional()
        .trim()
        .isURL()
        .withMessage(
            "Facebook URL must be a valid URL"
        ),

    body("whatsappUrl")
        .optional()
        .trim()
        .isURL()
        .withMessage(
            "WhatsApp URL must be a valid URL"
        ),

    body("tiktokUrl")
        .optional()
        .trim()
        .isURL()
        .withMessage(
            "TikTok URL must be a valid URL"
        ),
];

// ============================================
// UPDATE BUSINESS SETTINGS
// ============================================

const updateBusinessSettingsValidator = [
    body("businessName")
        .optional()
        .trim()
        .isLength({ min: 2 })
        .withMessage(
            "Business name must be at least 2 characters"
        ),

    body("phone")
        .optional()
        .trim(),

    body("email")
        .optional()
        .trim()
        .isEmail()
        .withMessage(
            "Please provide a valid business email"
        ),

    body("shopLocation")
        .optional()
        .isObject()
        .withMessage(
            "Shop location must be an object"
        ),

    body("shopLocation.address")
        .if(body("shopLocation").exists())
        .trim()
        .notEmpty()
        .withMessage(
            "Shop address is required"
        ),

    body("shopLocation.city")
        .if(body("shopLocation").exists())
        .trim()
        .notEmpty()
        .withMessage(
            "Shop city is required"
        ),

    body("shopLocation.state")
        .if(body("shopLocation").exists())
        .trim()
        .notEmpty()
        .withMessage(
            "Shop state is required"
        ),

    body("shopLocation.latitude")
        .optional({ nullable: true })
        .isFloat({ min: -90, max: 90 })
        .withMessage(
            "Latitude must be between -90 and 90"
        ),

    body("shopLocation.longitude")
        .optional({ nullable: true })
        .isFloat({ min: -180, max: 180 })
        .withMessage(
            "Longitude must be between -180 and 180"
        ),

    body("homeServiceEnabled")
        .optional()
        .isBoolean()
        .withMessage(
            "homeServiceEnabled must be a boolean"
        ),

    body("homeServiceFee")
        .optional()
        .isFloat({ min: 0 })
        .withMessage(
            "Home service fee must be a non-negative number"
        ),

    body("instagramUrl")
        .optional()
        .trim()
        .isURL()
        .withMessage(
            "Instagram URL must be a valid URL"
        ),

    body("facebookUrl")
        .optional()
        .trim()
        .isURL()
        .withMessage(
            "Facebook URL must be a valid URL"
        ),

    body("whatsappUrl")
        .optional()
        .trim()
        .isURL()
        .withMessage(
            "WhatsApp URL must be a valid URL"
        ),
];

// ============================================
// UPDATE SHOP LOCATION
// ============================================

const updateShopLocationValidator = [
    body("address")
        .trim()
        .notEmpty()
        .withMessage(
            "Shop address is required"
        ),

    body("city")
        .trim()
        .notEmpty()
        .withMessage(
            "Shop city is required"
        ),

    body("state")
        .trim()
        .notEmpty()
        .withMessage(
            "Shop state is required"
        ),

    body("landmark")
        .optional()
        .trim(),

    body("latitude")
        .optional({ nullable: true })
        .isFloat({ min: -90, max: 90 })
        .withMessage(
            "Latitude must be between -90 and 90"
        ),

    body("longitude")
        .optional({ nullable: true })
        .isFloat({ min: -180, max: 180 })
        .withMessage(
            "Longitude must be between -180 and 180"
        ),
];

module.exports = {
    validate,
    createBusinessSettingsValidator,
    updateBusinessSettingsValidator,
    updateShopLocationValidator,
};