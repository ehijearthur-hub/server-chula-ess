const mongoose = require("mongoose");

// BUSINESS LOCATION SCHEMA

const locationSchema = new mongoose.Schema(
    {
        address: {
            type: String,
            trim: true,
            default: null,
        },

        landmark: {
            type: String,
            trim: true,
            default: null,
        },

        city: {
            type: String,
            trim: true,
            default: null,
        },

        state: {
            type: String,
            trim: true,
            default: null,
        },

        latitude: {
            type: Number,
            default: null,
        },

        longitude: {
            type: Number,
            default: null,
        },
    },
    {
        _id: false,
    }
);

// BUSINESS SETTINGS SCHEMA

const businessSettingsSchema = new mongoose.Schema(
    {
        // BUSINESS INFORMATION

        businessName: {
            type: String,
            required: true,
            trim: true,
            default: "Chula Essence",
        },

        phone: {
            type: String,
            trim: true,
            default: null,
        },

        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: null,
        },

        // BUSINESS LOCATION

        // Current location where Shop Service is provided.
        // Admin can update this whenever the business location changes.
        shopLocation: {
            type: locationSchema,
            default: null,
        },

        // HOME SERVICE

        homeServiceEnabled: {
            type: Boolean,
            default: false,
        },

        // Home service fee controlled by Admin.
        // Stored in the smallest currency unit if that
        // is how the rest of the payment system is designed.
        homeServiceFee: {
            type: Number,
            min: 0,
            default: 0,
        },

        // SOCIAL MEDIA / BUSINESS LINKS

        instagramUrl: {
            type: String,
            trim: true,
            default: null,
        },

        facebookUrl: {
            type: String,
            trim: true,
            default: null,
        },

        whatsappUrl: {
            type: String,
            trim: true,
            default: null,
        },

        tiktokUrl: {
            type: String,
            trim: true,
            default: null,
        },

        // BUSINESS STATUS

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);


// SINGLE BUSINESS SETTINGS DOCUMENT

// MVP has one Chula Essence business configuration.
// There should not be multiple active settings documents.
businessSettingsSchema.index(
    { businessName: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "BusinessSettings",
    businessSettingsSchema
);