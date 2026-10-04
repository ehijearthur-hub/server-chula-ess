const {
  createMessage,
  getConversationForUser,
  markMessageDelivered,
  markPendingMessagesDelivered,
  markConversationRead,
} = require("../services/chatService");

const onlineUsers = new Map();

// userId -> Set of socket IDs

// ============================================
// ONLINE USER HELPERS
// ============================================

const addOnlineUser = (userId, socketId) => {
  const key = String(userId);

  if (!onlineUsers.has(key)) {
    onlineUsers.set(key, new Set());
  }

  onlineUsers.get(key).add(socketId);
};

const removeOnlineUser = (userId, socketId) => {
  const key = String(userId);

  const sockets = onlineUsers.get(key);

  if (!sockets) {
    return false;
  }

  sockets.delete(socketId);

  // User has no more active connections.
  if (sockets.size === 0) {
    onlineUsers.delete(key);

    return true;
  }

  // User is still online from another tab/device.
  return false;
};

const isUserOnline = (userId) => {
  const sockets = onlineUsers.get(String(userId));

  return Boolean(
    sockets &&
      sockets.size > 0
  );
};

// ============================================
// ROOMS
// ============================================

const userRoom = (userId) =>
  `user:${userId}`;

const conversationRoom = (
  conversationId
) =>
  `conversation:${conversationId}`;

// ============================================
// SAFE ACK
// ============================================

const safeAck = (
  callback,
  data
) => {
  if (
    typeof callback ===
    "function"
  ) {
    callback(data);
  }
};

// ============================================
// SOCKET INITIALIZATION
// ============================================

const initializeChatSocket = (
  io
) => {
  io.on(
    "connection",
    (socket) => {
      const userId = String(
        socket.user._id
      );

      const role =
        socket.user.role;

      // Track conversations joined by
      // this particular socket.
      const joinedConversations =
        new Set();

      console.log(
        `🔌 Chat socket connected: ${userId} (${role})`
      );

      // ==========================================
      // REGISTER USER ONLINE
      // ==========================================

      addOnlineUser(
        userId,
        socket.id
      );

      // Private room for this user.
      socket.join(
        userRoom(userId)
      );

      // Tell the user/client that they
      // are currently online.
      socket.emit(
        "presence:update",
        {
          userId,
          isOnline: true,
        }
      );

      // ==========================================
      // JOIN CONVERSATION
      // ==========================================

      socket.on(
        "conversation:join",
        async (
          payload = {},
          callback
        ) => {
          console.log(
            "📥 conversation:join received",
            {
              userId,
              role,
              payload,
            }
          );

          try {
            const conversationId =
              payload.conversationId;

            if (!conversationId) {
              return safeAck(
                callback,
                {
                  success: false,
                  message:
                    "Conversation ID is required.",
                }
              );
            }

            const conversation =
              await getConversationForUser(
                conversationId,
                userId
              );

            if (!conversation) {
              return safeAck(
                callback,
                {
                  success: false,
                  message:
                    "Conversation not found or access denied.",
                }
              );
            }

            const room =
              conversationRoom(
                conversation._id
              );

            // Join the private conversation room.
            socket.join(room);

            joinedConversations.add(
              String(
                conversation._id
              )
            );

            const customerId =
              String(
                conversation.customer
              );

            const adminId =
              String(
                conversation.admin
              );

            const response = {
              success: true,
              message:
                "Conversation joined.",
              data: {
                conversationId:
                  String(
                    conversation._id
                  ),

                customerOnline:
                  isUserOnline(
                    customerId
                  ),

                adminOnline:
                  isUserOnline(
                    adminId
                  ),
              },
            };

            console.log(
              "✅ Conversation joined:",
              response
            );

            safeAck(
              callback,
              response
            );

            // Notify the other participant
            // that this user is online in
            // the conversation.
            socket
              .to(room)
              .emit(
                "presence:update",
                {
                  userId,
                  isOnline: true,
                }
              );
          } catch (error) {
            console.error(
              "❌ conversation:join error:",
              error
            );

            safeAck(
              callback,
              {
                success: false,
                message:
                  error.message ||
                  "Unable to join conversation.",
              }
            );
          }
        }
      );

      // ==========================================
      // LEAVE CONVERSATION
      // ==========================================

      socket.on(
        "conversation:leave",
        async (
          payload = {},
          callback
        ) => {
          try {
            const conversationId =
              payload.conversationId;

            if (!conversationId) {
              return safeAck(
                callback,
                {
                  success: false,
                  message:
                    "Conversation ID is required.",
                }
              );
            }

            const conversation =
              await getConversationForUser(
                conversationId,
                userId
              );

            if (!conversation) {
              return safeAck(
                callback,
                {
                  success: false,
                  message:
                    "Conversation not found or access denied.",
                }
              );
            }

            const conversationIdString =
              String(
                conversation._id
              );

            socket.leave(
              conversationRoom(
                conversationIdString
              )
            );

            joinedConversations.delete(
              conversationIdString
            );

            safeAck(
              callback,
              {
                success: true,
                message:
                  "Conversation left.",
              }
            );
          } catch (error) {
            console.error(
              "❌ conversation:leave error:",
              error.message
            );

            safeAck(
              callback,
              {
                success: false,
                message:
                  "Unable to leave conversation.",
              }
            );
          }
        }
      );

      // ==========================================
      // SEND MESSAGE
      // ==========================================

      socket.on(
        "message:send",
        async (
          payload = {},
          callback
        ) => {
          try {
            const {
              conversationId,
              content,
              clientMessageId,
            } = payload;

            if (!conversationId) {
              return safeAck(
                callback,
                {
                  success: false,
                  message:
                    "Conversation ID is required.",
                }
              );
            }

            if (
              !content ||
              !String(content).trim()
            ) {
              return safeAck(
                callback,
                {
                  success: false,
                  message:
                    "Message content is required.",
                }
              );
            }

            // Verify that the sender belongs
            // to this conversation.
            const conversation =
              await getConversationForUser(
                conversationId,
                userId
              );

            if (!conversation) {
              return safeAck(
                callback,
                {
                  success: false,
                  message:
                    "Conversation not found or access denied.",
                }
              );
            }

            const message =
              await createMessage({
                conversationId,
                senderId: userId,
                content:
                  String(
                    content
                  ).trim(),
              });

            // Determine the receiver.
            const receiverId =
              String(
                conversation.customer
              ) === userId
                ? String(
                    conversation.admin
                  )
                : String(
                    conversation.customer
                  );

            let delivered =
              false;

            // ======================================
            // RECIPIENT IS ONLINE
            // ======================================

            if (
              isUserOnline(
                receiverId
              )
            ) {
              const deliveredMessage =
                await markMessageDelivered(
                  message._id,
                  receiverId
                );

              delivered = true;

              if (deliveredMessage) {
                message.status =
                  "delivered";

                message.deliveredAt =
                  deliveredMessage.deliveredAt;
              }

              // Deliver message in real time.
              io.to(
                userRoom(
                  receiverId
                )
              ).emit(
                "message:new",
                {
                  message,
                  clientMessageId:
                    clientMessageId ||
                    null,
                }
              );
            }

            // ======================================
            // ACKNOWLEDGE SENDER
            // ======================================

            socket.emit(
              "message:sent",
              {
                message,
                delivered,
                clientMessageId:
                  clientMessageId ||
                  null,
              }
            );

            // Also use callback when the
            // frontend supplies one.
            safeAck(
              callback,
              {
                success: true,
                data: {
                  message,
                  delivered,
                  clientMessageId:
                    clientMessageId ||
                    null,
                },
              }
            );

            // ======================================
            // UPDATE CONVERSATION PREVIEW
            // ======================================

            const conversationUpdate = {
              conversationId:
                String(
                  conversation._id
                ),

              lastMessagePreview:
                message.content,

              lastMessageAt:
                message.createdAt ||
                new Date(),

              lastMessageSender:
                userId,
            };

            // Update sender inbox.
            io.to(
              userRoom(userId)
            ).emit(
              "conversation:updated",
              conversationUpdate
            );

            // Update receiver inbox.
            io.to(
              userRoom(
                receiverId
              )
            ).emit(
              "conversation:updated",
              conversationUpdate
            );
          } catch (error) {
            console.error(
              "❌ message:send error:",
              error.message
            );

            safeAck(
              callback,
              {
                success: false,
                message:
                  error.message ||
                  "Unable to send message.",
              }
            );

            socket.emit(
              "message:error",
              {
                message:
                  error.message ||
                  "Unable to send message.",
              }
            );
          }
        }
      );

      // ==========================================
      // MARK CONVERSATION AS READ
      // ==========================================

      socket.on(
        "conversation:read",
        async (
          payload = {},
          callback
        ) => {
          try {
            const conversationId =
              payload.conversationId;

            if (!conversationId) {
              return safeAck(
                callback,
                {
                  success: false,
                  message:
                    "Conversation ID is required.",
                }
              );
            }

            const conversation =
              await getConversationForUser(
                conversationId,
                userId
              );

            if (!conversation) {
              return safeAck(
                callback,
                {
                  success: false,
                  message:
                    "Conversation not found or access denied.",
                }
              );
            }

            const result =
              await markConversationRead({
                conversationId,
                userId,
              });

            // Inform the original sender
            // that their messages were read.
            for (
              const senderId of
                result.senderIds ||
                []
            ) {
              io.to(
                userRoom(
                  senderId
                )
              ).emit(
                "messages:read",
                {
                  conversationId:
                    String(
                      conversationId
                    ),

                  messageIds:
                    (
                      result.messageIds ||
                      []
                    ).map(String),

                  readBy: userId,

                  readAt:
                    new Date(),
                }
              );
            }

            safeAck(
              callback,
              {
                success: true,
                messageIds:
                  result.messageIds ||
                  [],
              }
            );
          } catch (error) {
            console.error(
              "❌ conversation:read error:",
              error.message
            );

            safeAck(
              callback,
              {
                success: false,
                message:
                  "Unable to mark messages as read.",
              }
            );
          }
        }
      );

      // ==========================================
      // TYPING START
      // ==========================================

      socket.on(
        "typing:start",
        async (
          payload = {}
        ) => {
          try {
            const conversationId =
              payload.conversationId;

            if (!conversationId) {
              return;
            }

            const conversation =
              await getConversationForUser(
                conversationId,
                userId
              );

            if (!conversation) {
              return;
            }

            socket
              .to(
                conversationRoom(
                  conversationId
                )
              )
              .emit(
                "typing:start",
                {
                  conversationId:
                    String(
                      conversationId
                    ),

                  userId,

                  name:
                    socket.user
                      .fullname,
                }
              );
          } catch (error) {
            console.error(
              "❌ typing:start error:",
              error.message
            );
          }
        }
      );

      // ==========================================
      // TYPING STOP
      // ==========================================

      socket.on(
        "typing:stop",
        async (
          payload = {}
        ) => {
          try {
            const conversationId =
              payload.conversationId;

            if (!conversationId) {
              return;
            }

            const conversation =
              await getConversationForUser(
                conversationId,
                userId
              );

            if (!conversation) {
              return;
            }

            socket
              .to(
                conversationRoom(
                  conversationId
                )
              )
              .emit(
                "typing:stop",
                {
                  conversationId:
                    String(
                      conversationId
                    ),

                  userId,
                }
              );
          } catch (error) {
            console.error(
              "❌ typing:stop error:",
              error.message
            );
          }
        }
      );

      // ==========================================
      // RECOVER OFFLINE MESSAGES
      // ==========================================
      //
      // IMPORTANT:
      // This is placed AFTER all socket listeners
      // have been registered.
      //
      // This prevents a fast client from sending
      // conversation:join while the server is still
      // waiting for offline-message recovery.

      (async () => {
        try {
          const deliveredMessages =
            await markPendingMessagesDelivered(
              userId
            );

          if (
            !deliveredMessages ||
            deliveredMessages.length === 0
          ) {
            return;
          }

          // Notify each original sender.
          for (
            const item of
              deliveredMessages
          ) {
            io.to(
              userRoom(
                item.senderId
              )
            ).emit(
              "messages:delivered",
              {
                conversationId:
                  String(
                    item.conversationId
                  ),

                messageIds: [
                  String(
                    item.messageId
                  ),
                ],
              }
            );
          }

          // Tell the reconnecting user
          // which messages are now delivered.
          socket.emit(
            "messages:delivered",
            {
              messageIds:
                deliveredMessages.map(
                  (item) =>
                    String(
                      item.messageId
                    )
                ),
            }
          );
        } catch (error) {
          console.error(
            "❌ Failed to recover pending chat messages:",
            error.message
          );
        }
      })();

      // ==========================================
      // DISCONNECT
      // ==========================================

      socket.on(
        "disconnect",
        () => {
          const becameOffline =
            removeOnlineUser(
              userId,
              socket.id
            );

          console.log(
            `🔌 Chat socket disconnected: ${userId}`
          );

          // Only notify others when the user
          // has no other active connections.
          if (becameOffline) {
            // Notify participants in conversations
            // this socket had joined.
            for (
              const conversationId of
                joinedConversations
            ) {
              socket
                .to(
                  conversationRoom(
                    conversationId
                  )
                )
                .emit(
                  "presence:update",
                  {
                    userId,
                    isOnline: false,
                  }
                );
            }

            // Also notify the user's own tabs/devices.
            io.to(
              userRoom(userId)
            ).emit(
              "presence:update",
              {
                userId,
                isOnline: false,
              }
            );
          }

          joinedConversations.clear();
        }
      );
    }
  );
};

module.exports = {
  initializeChatSocket,
  isUserOnline,
};