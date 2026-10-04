const chatService = require("../services/chatService");

const { success } = require("../utils/response");
const { asyncHandler } = require("../utils/helpers");

// ============================================
// CREATE / GET CUSTOMER CONVERSATION
// ============================================

const createConversation = asyncHandler(
  async (req, res) => {
    const conversation =
      await chatService.getOrCreateCustomerConversation(
        req.user._id
      );

    return success(
      res,
      200,
      "Conversation ready",
      conversation
    );
  }
);

// ============================================
// GET CONVERSATIONS
// ============================================

const getConversations = asyncHandler(
  async (req, res) => {
    const conversations =
      await chatService.getConversations(
        req.user
      );

    return success(
      res,
      200,
      "Conversations retrieved successfully",
      conversations
    );
  }
);

// ============================================
// GET SINGLE CONVERSATION
// ============================================

const getConversation = asyncHandler(
  async (req, res) => {
    const conversation =
      await chatService.getConversationById(
        req.params.id,
        req.user._id
      );

    return success(
      res,
      200,
      "Conversation retrieved successfully",
      conversation
    );
  }
);

// ============================================
// GET MESSAGE HISTORY
// ============================================

const getMessages = asyncHandler(
  async (req, res) => {
    const result =
      await chatService.getMessages({
        conversationId: req.params.id,
        userId: req.user._id,
        before: req.query.before,
        limit: req.query.limit,
      });

    return success(
      res,
      200,
      "Messages retrieved successfully",
      result
    );
  }
);

// ============================================
// MARK CONVERSATION AS READ
// ============================================

const markAsRead = asyncHandler(
  async (req, res) => {
    const result =
      await chatService.markConversationRead({
        conversationId: req.params.id,
        userId: req.user._id,
      });

    return success(
      res,
      200,
      "Messages marked as read",
      result
    );
  }
);

// ============================================
// GET UNREAD COUNT
// ============================================

const getUnreadCount = asyncHandler(
  async (req, res) => {
    const unreadCount =
      await chatService.getUnreadCount(
        req.user
      );

    return success(
      res,
      200,
      "Unread message count retrieved successfully",
      {
        unreadCount,
      }
    );
  }
);

module.exports = {
  createConversation,
  getConversations,
  getConversation,
  getMessages,
  markAsRead,
  getUnreadCount,
};