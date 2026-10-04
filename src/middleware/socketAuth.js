const jwt = require("jsonwebtoken");
const User = require("../models/User");

const getTokenFromSocket = (socket) => {
  const authToken = socket.handshake.auth?.token;

  if (authToken) {
    return String(authToken).replace(
      /^Bearer\s+/i,
      ""
    );
  }

  const authorization =
    socket.handshake.headers?.authorization;

  if (
    authorization?.startsWith("Bearer ")
  ) {
    return authorization.split(" ")[1];
  }

  return null;
};

const socketAuth = async (socket, next) => {
  try {
    const token =
      getTokenFromSocket(socket);

    if (!token) {
      return next(
        new Error(
          "Please log in to use chat."
        )
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );
    } catch (error) {
      if (
        error.name ===
        "TokenExpiredError"
      ) {
        return next(
          new Error(
            "Your session has expired. Please log in again."
          )
        );
      }

      return next(
        new Error(
          "Invalid authentication. Please log in again."
        )
      );
    }

    const user =
      await User.findById(decoded.id);

    if (!user) {
      return next(
        new Error(
          "User account not found. Please log in again."
        )
      );
    }

    if (!user.isActive) {
      return next(
        new Error(
          "Your account is inactive. Please contact support."
        )
      );
    }

    if (
      !["Customer", "Admin"].includes(
        user.role
      )
    ) {
      return next(
        new Error(
          "Your account is not allowed to use chat."
        )
      );
    }

    socket.user = user;

    return next();
  } catch (error) {
    return next(
      new Error(
        "Chat authentication failed."
      )
    );
  }
};

module.exports = socketAuth;