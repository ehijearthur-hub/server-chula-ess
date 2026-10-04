const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },

    lastMessagePreview: {
      type: String,
      trim: true,
      default: null,
    },

    lastMessageAt: {
      type: Date,
      default: null,
    },

    lastMessageSender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    customerUnreadCount: {
      type: Number,
      min: 0,
      default: 0,
    },

    adminUnreadCount: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// One private conversation between a customer
// and the Chula Essence admin.
conversationSchema.index(
  {
    customer: 1,
    admin: 1,
  },
  {
    unique: true,
  }
);

conversationSchema.index({
  lastMessageAt: -1,
});

module.exports =
  mongoose.models.Conversation ||
  mongoose.model(
    "Conversation",
    conversationSchema
  );