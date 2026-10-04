const express = require("express");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  createConversation,
  getConversations,
  getConversation,
  getMessages,
  markAsRead,
  getUnreadCount,
} = require("../controllers/chatController");

const router = express.Router();

// ============================================
// ALL CHAT ROUTES REQUIRE LOGIN
// ============================================

router.use(protect);

// ============================================
// CREATE / GET CUSTOMER CONVERSATION
// ============================================

// POST /api/chat/conversations
//
// Customer creates or retrieves their private
// conversation with the Chula Essence Admin.

router.post(
  "/conversations",
  createConversation
);

// ============================================
// GET CONVERSATIONS
// ============================================

// GET /api/chat/conversations
//
// Customer:
// -> gets their own conversation(s)
//
// Admin:
// -> gets all conversations belonging to them

router.get(
  "/conversations",
  getConversations
);

// ============================================
// GET TOTAL UNREAD COUNT
// ============================================

// GET /api/chat/conversations/unread-count

router.get(
  "/conversations/unread-count",
  getUnreadCount
);

// ============================================
// GET ONE CONVERSATION
// ============================================

// GET /api/chat/conversations/:id

router.get(
  "/conversations/:id",
  getConversation
);

// ============================================
// GET MESSAGE HISTORY
// ============================================

// GET /api/chat/conversations/:id/messages
//
// Optional:
// ?limit=30
// ?before=MESSAGE_ID

router.get(
  "/conversations/:id/messages",
  getMessages
);

// ============================================
// MARK CONVERSATION AS READ
// ============================================

// PATCH /api/chat/conversations/:id/read

router.patch(
  "/conversations/:id/read",
  markAsRead
);

module.exports = router;