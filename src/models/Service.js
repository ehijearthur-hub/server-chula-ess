const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    // Legacy price field.
    // Kept for backward compatibility.
    // It mirrors the Shop price.
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // Price when customer selects Shop Service
    shopPrice: {
      type: Number,
      min: 0,
    },

    // Price when customer selects Home Service
    homePrice: {
      type: Number,
      min: 0,
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.models.Service ||
  mongoose.model("Service", serviceSchema);