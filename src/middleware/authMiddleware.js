const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { error } = require("../utils/response");
const { asyncHandler } = require("../utils/helpers");

const protect = asyncHandler(async (req, res, next) => {
  let token;

  // ========================================
  // CHECK FOR TOKEN
  // ========================================

  if (req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  // User is not logged in
  if (!token) {
    return error(
      res,
      401,
      "Please log in to access this service."
    );
  }

  // ========================================
  // VERIFY TOKEN
  // ========================================

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
  } catch (err) {
    // Token has expired
    if (err.name === "TokenExpiredError") {
      return error(
        res,
        401,
        "Your session has expired. Please log in again."
      );
    }

    // Token is invalid
    if (err.name === "JsonWebTokenError") {
      return error(
        res,
        401,
        "Invalid authentication. Please log in again."
      );
    }

    // Other JWT errors
    return error(
      res,
      401,
      "Authentication failed. Please log in again."
    );
  }

  // ========================================
  // FIND USER
  // ========================================

  const user = await User.findById(decoded.id);

  if (!user) {
    return error(
      res,
      401,
      "User account not found. Please log in again."
    );
  }

  // ========================================
  // CHECK ACTIVE STATUS
  // ========================================

  if (!user.isActive) {
    return error(
      res,
      401,
      "Your account is inactive. Please contact support."
    );
  }

  // ========================================
  // AUTHENTICATED USER
  // ========================================

  req.user = user;

  next();
});

module.exports = { protect };