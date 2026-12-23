const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const authMiddleware = async (req, res, next) => {
  const authHeader = req.header("Authorization");

  // Check Authorization header
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied. Valid Bearer token required.",
    });
  }

  const token = authHeader.slice(7).trim();

  // Check empty token
  if (!token) {
    return res.status(401).json({
      message: "Access denied. No token provided.",
    });
  }

  // Check JWT secret configuration
  if (
    !process.env.JWT_SECRET ||
    Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32
  ) {
    return res.status(500).json({
      message: "Authentication configuration error.",
    });
  }

  try {
    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    // Check if decoded payload is valid
    if (!decoded || typeof decoded !== "object" || Array.isArray(decoded)) {
      return res.status(401).json({
        message: "Invalid or expired token.",
      });
    }

    // Validate JWT payload
    if (
      !decoded.id ||
      typeof decoded.id !== "string" ||
      !mongoose.isObjectIdOrHexString(decoded.id) ||
      !["admin", "student", "teacher", "parent"].includes(decoded.role) ||
      !Number.isInteger(decoded.tokenVersion) ||
      decoded.tokenVersion < 0 ||
      !Number.isInteger(decoded.exp)
    ) {
      return res.status(401).json({
        message: "Invalid or expired token.",
      });
    }

    // Find authenticated user in MongoDB
    const user = await User.findById(decoded.id).select("role tokenVersion");

    if (!user) {
      return res.status(401).json({
        message: "Invalid or expired token.",
      });
    }

    // Check token version
    if (
      !Number.isInteger(user.tokenVersion) ||
      user.tokenVersion < 0 ||
      decoded.tokenVersion !== user.tokenVersion
    ) {
      return res.status(401).json({
        message: "Invalid or expired token.",
      });
    }

    // Check current role against token role
    if (decoded.role !== user.role) {
      return res.status(401).json({
        message: "Invalid or expired token.",
      });
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion,
    };
  } catch (error) {
    // Handle JWT errors
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired token.",
      });
    }

    // Handle database or server errors
    console.error("Authentication error:", error.message);

    return res.status(500).json({
      message: "Authentication service error.",
    });
  }
  return next();
};

module.exports = authMiddleware;
