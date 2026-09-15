const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },

    // Paystack reference (must be unique)
    reference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // Amount in kobo (Paystack standard)
    amount: {
      type: Number,
      required: true,
      min: [0, "Amount cannot be negative"],
    },

    currency: {
      type: String,
      default: "NGN",
      uppercase: true,
      trim: true,
    },

    // From Paystack Initialize response
    accessCode: {
      type: String,
      trim: true,
      default: null,
    },

    authorizationUrl: {
      type: String,
      trim: true,
      default: null,
    },

    status: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
    },

    channel: {
      type: String, // card, bank, ussd, etc.
      trim: true,
      default: null,
    },

    paidAt: {
      type: Date,
      default: null,
    },

    // Full response from Paystack (for debugging/audit)
    gatewayResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Payment", paymentSchema);