const dns = require("node:dns");
const mongoose = require("mongoose");

dns.setServers([
  "8.8.8.8",
  "8.8.4.4",
]);

const connectDB = async () => {
  try {
    const uri =
      process.env.MONGO_URI || process.env.MONGODB_URI;

    await mongoose.connect(uri);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error(
      "MongoDB connection failed:",
      error.message
    );
    throw error;
  }
};

module.exports = connectDB;