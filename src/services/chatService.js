const mongoose = require("mongoose");

const User = require("../models/User");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

// ============================================
// CONSTANTS
// ============================================

const MAX_MESSAGE_LENGTH = 2000;

const DEFAULT_MESSAGE_LIMIT = 30;
const MAX_MESSAGE_LIMIT = 50;

// ============================================
// CREATE ERROR
// ============================================

const createError = (
  message,
  statusCode = 400
) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// ============================================
// VALIDATE OBJECT ID
// ============================================

const validateObjectId = (
  id,
  fieldName
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createError(
      `Invalid ${fieldName}`,
      400
    );
  }
};

// ============================================
// VALIDATE MESSAGE
// ============================================

const normalizeMessageContent = (
  content
) => {
  if (typeof content !== "string") {
    throw createError(
      "Message content must be text",
      400
    );
  }

  const trimmed = content.trim();

  if (!trimmed) {
    throw createError(
      "Message cannot be empty",
      400
    );
  }

  if (
    trimmed.length >
    MAX_MESSAGE_LENGTH
  ) {
    throw createError(
      `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`,
      400
    );
  }

  return trimmed;
};

// ============================================
// GET ACTIVE ADMIN
// ============================================

const getActiveAdmin =
  async () => {
    const admin =
      await User.findOne({
        role: "Admin",
        isActive: true,
      }).select(
        "fullname email phoneNumber role isActive"
      );

    if (!admin) {
      throw createError(
        "Chula Essence support is currently unavailable",
        503
      );
    }

    return admin;
  };

// ============================================
// VERIFY CONVERSATION ACCESS
// ============================================

const getConversationForUser =
  async (
    conversationId,
    userId
  ) => {
    validateObjectId(
      conversationId,
      "conversation ID"
    );

    validateObjectId(
      userId,
      "user ID"
    );

    const conversation =
      await Conversation.findById(
        conversationId
      );

    if (!conversation) {
      throw createError(
        "Conversation not found",
        404
      );
    }

    const isCustomer =
      String(
        conversation.customer
      ) === String(userId);

    const isAdmin =
      String(
        conversation.admin
      ) === String(userId);

    if (!isCustomer && !isAdmin) {
      throw createError(
        "You are not authorized to access this conversation",
        403
      );
    }

    return conversation;
  };

// ============================================
// CREATE / GET CUSTOMER CONVERSATION
// ============================================

const getOrCreateCustomerConversation =
  async (customerId) => {
    validateObjectId(
      customerId,
      "customer ID"
    );

    const customer =
      await User.findById(
        customerId
      );

    if (
      !customer ||
      !customer.isActive
    ) {
      throw createError(
        "Customer account not found",
        404
      );
    }

    if (customer.role !== "Customer") {
      throw createError(
        "Only customer accounts can create customer conversations",
        403
      );
    }

    const admin =
      await getActiveAdmin();

    let conversation =
      await Conversation.findOne({
        customer: customer._id,
        admin: admin._id,
      });

    if (!conversation) {
      try {
        conversation =
          await Conversation.findOneAndUpdate(
            {
              customer: customer._id,
              admin: admin._id,
            },
            {
              $setOnInsert: {
                customer: customer._id,
                admin: admin._id,
              },
            },
            {
              new: true,
              upsert: true,
              setDefaultsOnInsert: true,
            }
          );
      } catch (error) {
        // Prevent duplicate conversations
        // if two requests arrive at the same time.
        if (error.code === 11000) {
          conversation =
            await Conversation.findOne({
              customer: customer._id,
              admin: admin._id,
            });
        } else {
          throw error;
        }
      }
    }

    return conversation;
  };

// ============================================
// GET CONVERSATIONS
// ============================================

const getConversations =
  async (user) => {
    if (!user || !user._id) {
      throw createError(
        "Authenticated user is required",
        401
      );
    }

    const query =
      user.role === "Admin"
        ? {
            admin: user._id,
          }
        : {
            customer: user._id,
          };

    return Conversation.find(query)
      .populate(
        "customer",
        "fullname email phoneNumber"
      )
      .populate(
        "admin",
        "fullname email phoneNumber"
      )
      .populate(
        "lastMessage",
        "sender receiver content status sentAt deliveredAt readAt"
      )
      .sort({
        lastMessageAt: -1,
        updatedAt: -1,
      });
  };

// ============================================
// GET SINGLE CONVERSATION
// ============================================

const getConversationById =
  async (
    conversationId,
    userId
  ) => {
    const conversation =
      await getConversationForUser(
        conversationId,
        userId
      );

    return Conversation.findById(
      conversation._id
    )
      .populate(
        "customer",
        "fullname email phoneNumber"
      )
      .populate(
        "admin",
        "fullname email phoneNumber"
      )
      .populate(
        "lastMessage",
        "sender receiver content status sentAt deliveredAt readAt"
      );
  };

// ============================================
// GET MESSAGE HISTORY
// ============================================

const getMessages = async ({
  conversationId,
  userId,
  before = null,
  limit = DEFAULT_MESSAGE_LIMIT,
}) => {
  await getConversationForUser(
    conversationId,
    userId
  );

  let messageLimit =
    Number(limit);

  if (
    !Number.isFinite(
      messageLimit
    )
  ) {
    messageLimit =
      DEFAULT_MESSAGE_LIMIT;
  }

  messageLimit = Math.min(
    Math.max(
      Math.floor(messageLimit),
      1
    ),
    MAX_MESSAGE_LIMIT
  );

  const query = {
    conversation:
      conversationId,
  };

  // Used when loading older messages.
  if (before) {
    validateObjectId(
      before,
      "message cursor"
    );

    query._id = {
      $lt: before,
    };
  }

  const messages =
    await Message.find(query)
      .populate(
        "sender",
        "fullname email role"
      )
      .populate(
        "receiver",
        "fullname email role"
      )
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .limit(
        messageLimit + 1
      );

  const hasMore =
    messages.length >
    messageLimit;

  if (hasMore) {
    messages.pop();
  }

  // We queried newest first,
  // but return oldest → newest.
  messages.reverse();

  return {
    messages,
    hasMore,
  };
};

// ============================================
// CREATE MESSAGE
// ============================================

const createMessage = async ({
  conversationId,
  senderId,
  content,
}) => {
  const conversation =
    await getConversationForUser(
      conversationId,
      senderId
    );

  const normalizedContent =
    normalizeMessageContent(
      content
    );

  const isCustomerSender =
    String(
      conversation.customer
    ) === String(senderId);

  const receiverId =
    isCustomerSender
      ? conversation.admin
      : conversation.customer;

  const message =
    await Message.create({
      conversation:
        conversation._id,

      sender: senderId,

      receiver: receiverId,

      content:
        normalizedContent,

      status: "sent",

      sentAt: new Date(),
    });

  // Short preview for inboxes.
  const preview =
    normalizedContent.length >
    120
      ? `${normalizedContent.slice(
          0,
          117
        )}...`
      : normalizedContent;

  const unreadField =
    isCustomerSender
      ? "adminUnreadCount"
      : "customerUnreadCount";

  await Conversation.findByIdAndUpdate(
    conversation._id,
    {
      $set: {
        lastMessage:
          message._id,

        lastMessagePreview:
          preview,

        lastMessageAt:
          message.sentAt,

        lastMessageSender:
          senderId,
      },

      $inc: {
        [unreadField]: 1,
      },
    }
  );

  return Message.findById(
    message._id
  )
    .populate(
      "sender",
      "fullname email role"
    )
    .populate(
      "receiver",
      "fullname email role"
    );
};

// ============================================
// MARK ONE MESSAGE DELIVERED
// ============================================

const markMessageDelivered =
  async (messageId) => {
    validateObjectId(
      messageId,
      "message ID"
    );

    return Message.findOneAndUpdate(
      {
        _id: messageId,

        status: "sent",
      },
      {
        $set: {
          status: "delivered",

          deliveredAt:
            new Date(),
        },
      },
      {
        new: true,
      }
    );
  };

// ============================================
// MARK PENDING MESSAGES DELIVERED
// ============================================

const markPendingMessagesDelivered =
  async (receiverId) => {
    validateObjectId(
      receiverId,
      "receiver ID"
    );

    const pendingMessages =
      await Message.find({
        receiver: receiverId,

        status: "sent",
      }).select(
        "_id sender conversation"
      );

    if (
      pendingMessages.length === 0
    ) {
      return [];
    }

    const messageIds =
      pendingMessages.map(
        (message) =>
          message._id
      );

    await Message.updateMany(
      {
        _id: {
          $in: messageIds,
        },

        status: "sent",
      },
      {
        $set: {
          status: "delivered",

          deliveredAt:
            new Date(),
        },
      }
    );

    return pendingMessages.map(
      (message) => ({
        messageId:
          message._id,

        senderId:
          message.sender,

        conversationId:
          message.conversation,
      })
    );
  };

// ============================================
// MARK CONVERSATION AS READ
// ============================================

const markConversationRead =
  async ({
    conversationId,
    userId,
  }) => {
    const conversation =
      await getConversationForUser(
        conversationId,
        userId
      );

    const unreadMessages =
      await Message.find({
        conversation:
          conversation._id,

        receiver: userId,

        status: {
          $ne: "read",
        },
      }).select(
        "_id sender"
      );

    if (
      unreadMessages.length === 0
    ) {
      return {
        messageIds: [],
        senderIds: [],
      };
    }

    const messageIds =
      unreadMessages.map(
        (message) =>
          message._id
      );

    const senderIds = [
      ...new Set(
        unreadMessages.map(
          (message) =>
            String(
              message.sender
            )
        )
      ),
    ];

    await Message.updateMany(
      {
        _id: {
          $in: messageIds,
        },
      },
      {
        $set: {
          status: "read",

          readAt:
            new Date(),
        },
      }
    );

    const unreadField =
      String(
        conversation.customer
      ) === String(userId)
        ? "customerUnreadCount"
        : "adminUnreadCount";

    await Conversation.findByIdAndUpdate(
      conversation._id,
      {
        $set: {
          [unreadField]: 0,
        },
      }
    );

    return {
      messageIds,
      senderIds,
    };
  };

// ============================================
// GET TOTAL UNREAD COUNT
// ============================================

const getUnreadCount =
  async (user) => {
    if (!user || !user._id) {
      throw createError(
        "Authenticated user is required",
        401
      );
    }

    const unreadField =
      user.role === "Admin"
        ? "adminUnreadCount"
        : "customerUnreadCount";

    const query =
      user.role === "Admin"
        ? {
            admin: user._id,
          }
        : {
            customer: user._id,
          };

    const result =
      await Conversation.aggregate([
        {
          $match: query,
        },

        {
          $group: {
            _id: null,

            unreadCount: {
              $sum: `$${unreadField}`,
            },
          },
        },
      ]);

    return (
      result[0]?.unreadCount ||
      0
    );
  };

module.exports = {
  getActiveAdmin,
  getOrCreateCustomerConversation,
  getConversationForUser,
  getConversations,
  getConversationById,
  getMessages,
  createMessage,
  markMessageDelivered,
  markPendingMessagesDelivered,
  markConversationRead,
  getUnreadCount,
};