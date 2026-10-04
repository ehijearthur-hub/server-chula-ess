const { Server } = require("socket.io");

const socketAuth = require("../middleware/socketAuth");

const {
  initializeChatSocket,
} = require("./chatSocket");

const initializeSocket = (httpServer) => {
  const configuredOrigin =
    process.env.FRONTEND_URL || "*";

  const io = new Server(httpServer, {
    cors: {
      origin: configuredOrigin,
      methods: ["GET", "POST", "PATCH"],
    },

    connectionStateRecovery: {
      maxDisconnectionDuration:
        2 * 60 * 1000,

      skipMiddlewares: false,
    },
  });

  // Authenticate every Socket.IO connection
  io.use(socketAuth);

  // Register chat events
  initializeChatSocket(io);

  return io;
};

module.exports = initializeSocket;