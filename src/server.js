require("dotenv").config();

const http = require("http");
const app = require("./app");
const connectDB = require("./config/database");
const initializeSocket = require("./socket");

const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";

const startServer = async () => {
  try {
    await connectDB();

    // Create HTTP server from Express app
    const httpServer = http.createServer(app);

    // Initialize Socket.IO
    initializeSocket(httpServer);

    // Start the HTTP + Socket.IO server
    httpServer.listen(PORT, HOST, () => {
      console.log(
        `Chula Essence API running on http://${HOST}:${PORT}`
      );

      console.log(
        `Chula Essence Socket.IO running on http://${HOST}:${PORT}`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();