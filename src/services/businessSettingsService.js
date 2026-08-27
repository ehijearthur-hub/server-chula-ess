const BusinessSettings = require("../models/BusinessSettings");

// ============================================
// CONSTANTS
// ============================================

const DEFAULT_BUSINESS_NAME = "Chula Essence";

// ============================================
// ERROR HELPER
// ============================================

const createError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// ============================================
// VALIDATE LOCATION
// ============================================

const validateShopLocation = (shopLocation) => {
    if (!shopLocation) {
        throw createError("Shop location is required", 400);
    }

    const requiredFields = [
        "address",
        "city",
        "state",
    ];

    for (const field of requiredFields) {
        if (
            !shopLocation[field] ||
            !String(shopLocation[field]).trim()
        ) {
            throw createError(
                `${field} is required for Shop location`,
                400
            );
        }
    }

    // Validate latitude if provided
    if (
        shopLocation.latitude !== undefined &&
        shopLocation.latitude !== null
    ) {
        if (
            typeof shopLocation.latitude !== "number" ||
            shopLocation.latitude < -90 ||
            shopLocation.latitude > 90
        ) {
            throw createError(
                "Latitude must be a number between -90 and 90",
                400
            );
        }
    }

    // Validate longitude if provided
    if (
        shopLocation.longitude !== undefined &&
        shopLocation.longitude !== null
    ) {
        if (
            typeof shopLocation.longitude !== "number" ||
            shopLocation.longitude < -180 ||
            shopLocation.longitude > 180
        ) {
            throw createError(
                "Longitude must be a number between -180 and 180",
                400
            );
        }
    }
};

// ============================================
// CLEAN LOCATION
// ============================================

const cleanShopLocation = (shopLocation) => {
    if (!shopLocation) {
        return null;
    }

    return {
        address: shopLocation.address?.trim(),
        landmark: shopLocation.landmark?.trim() || null,
        city: shopLocation.city?.trim(),
        state: shopLocation.state?.trim(),
        latitude:
            shopLocation.latitude ?? null,
        longitude:
            shopLocation.longitude ?? null,
    };
};

// ============================================
// GET CURRENT SETTINGS
// ============================================

const getBusinessSettings = async () => {
    const settings = await BusinessSettings.findOne({
        isActive: true,
    });

    if (!settings) {
        throw createError(
            "Business settings have not been configured",
            404
        );
    }

    return settings;
};

// ============================================
// CREATE / INITIALIZE SETTINGS
// ============================================

const createBusinessSettings = async (
    settingsData
) => {
    const existingSettings =
        await BusinessSettings.findOne();

    if (existingSettings) {
        throw createError(
            "Business settings have already been configured",
            409
        );
    }

    const {
        businessName,
        phone,
        email,
        shopLocation,
        homeServiceEnabled,
        homeServiceFee,
        instagramUrl,
        facebookUrl,
        whatsappUrl,
        tiktokUrl,
    } = settingsData;

    if (shopLocation) {
        validateShopLocation(shopLocation);
    }

    const settings =
        await BusinessSettings.create({
            businessName:
                businessName?.trim() ||
                DEFAULT_BUSINESS_NAME,

            phone: phone?.trim() || null,

            email:
                email?.trim().toLowerCase() || null,

            shopLocation:
                cleanShopLocation(shopLocation),

            homeServiceEnabled:
                homeServiceEnabled ?? false,

            homeServiceFee:
                homeServiceFee ?? 0,

            instagramUrl:
                instagramUrl?.trim() || null,

            facebookUrl:
                facebookUrl?.trim() || null,

            whatsappUrl:
                whatsappUrl?.trim() || null,
            tiktokUrl:
                tiktokUrl?.trim() || null,
            isActive: true,
        });

    return settings;
};

// ============================================
// UPDATE BUSINESS SETTINGS
// ============================================

const updateBusinessSettings = async (
    updateData
) => {
    const settings =
        await BusinessSettings.findOne({
            isActive: true,
        });

    if (!settings) {
        throw createError(
            "Business settings have not been configured",
            404
        );
    }

    // ==========================================
    // BUSINESS INFORMATION
    // ==========================================

    if (updateData.businessName !== undefined) {
        const businessName =
            String(updateData.businessName).trim();

        if (!businessName) {
            throw createError(
                "Business name cannot be empty",
                400
            );
        }

        settings.businessName = businessName;
    }

    if (updateData.phone !== undefined) {
        settings.phone =
            updateData.phone?.trim() || null;
    }

    if (updateData.email !== undefined) {
        settings.email =
            updateData.email
                ?.trim()
                .toLowerCase() || null;
    }

    // ==========================================
    // SHOP LOCATION
    // ==========================================

    if (updateData.shopLocation !== undefined) {
        validateShopLocation(
            updateData.shopLocation
        );

        settings.shopLocation =
            cleanShopLocation(
                updateData.shopLocation
            );
    }

    // ==========================================
    // HOME SERVICE
    // ==========================================

    if (
        updateData.homeServiceEnabled !==
        undefined
    ) {
        settings.homeServiceEnabled =
            updateData.homeServiceEnabled;
    }

    if (
        updateData.homeServiceFee !== undefined
    ) {
        if (
            typeof updateData.homeServiceFee !==
            "number" ||
            updateData.homeServiceFee < 0
        ) {
            throw createError(
                "Home service fee must be a non-negative number",
                400
            );
        }

        settings.homeServiceFee =
            updateData.homeServiceFee;
    }

    // ==========================================
    // SOCIAL MEDIA LINKS
    // ==========================================

    if (updateData.instagramUrl !== undefined) {
        settings.instagramUrl =
            updateData.instagramUrl?.trim() ||
            null;
    }

    if (updateData.facebookUrl !== undefined) {
        settings.facebookUrl =
            updateData.facebookUrl?.trim() ||
            null;
    }

    if (updateData.whatsappUrl !== undefined) {
        settings.whatsappUrl =
            updateData.whatsappUrl?.trim() ||
            null;
    }

    if (updateData.tiktokUrl !== undefined) {
        settings.tiktokUrl =
            updateData.tiktokUrl?.trim() ||
            null;
    }

    return settings.save();
};

// ============================================
// UPDATE SHOP LOCATION ONLY
// ============================================

const updateShopLocation = async (
    shopLocation
) => {
    const settings =
        await BusinessSettings.findOne({
            isActive: true,
        });

    if (!settings) {
        throw createError(
            "Business settings have not been configured",
            404
        );
    }

    validateShopLocation(shopLocation);

    settings.shopLocation =
        cleanShopLocation(shopLocation);

    return settings.save();
};

// ============================================
// EXPORTS
// ============================================

module.exports = {
    getBusinessSettings,
    createBusinessSettings,
    updateBusinessSettings,
    updateShopLocation,
};