const express = require("express");
const router = express.Router();
const { rateLimit } = require("express-rate-limit");

const {
  loginUser,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
} = require("../Controller/authController");

const authMiddleware = require("../middlewares/authMiddleware");

const configuredLoginLimit = Number(process.env.AUTH_LOGIN_LIMIT || 5);

if (!Number.isInteger(configuredLoginLimit) || configuredLoginLimit < 1) {
  throw new Error("AUTH_LOGIN_LIMIT must be a positive integer.");
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: configuredLoginLimit,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// Forgot password rate limit
const configuredForgotPasswordLimit = Number(
  process.env.AUTH_FORGOT_PASSWORD_LIMIT || 5
);

if (
  !Number.isInteger(configuredForgotPasswordLimit) ||
  configuredForgotPasswordLimit < 1
) {
  throw new Error("AUTH_FORGOT_PASSWORD_LIMIT must be a positive integer.");
}

// Reset password rate limit
const configuredResetPasswordLimit = Number(
  process.env.AUTH_RESET_PASSWORD_LIMIT || 10
);

if (
  !Number.isInteger(configuredResetPasswordLimit) ||
  configuredResetPasswordLimit < 1
) {
  throw new Error("AUTH_RESET_PASSWORD_LIMIT must be a positive integer.");
}

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: configuredForgotPasswordLimit,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset requests. Please try again later.",
  },
});

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: configuredResetPasswordLimit,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset attempts. Please try again later.",
  },
});

// Authentication routes
router.post("/login", loginLimiter, loginUser);

// Password reset routes
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);
router.post("/reset-password/:token", resetPasswordLimiter, resetPassword);

// Protected routes
router.put("/change-password", authMiddleware, changePassword);
router.get("/profile", authMiddleware, getProfile);

module.exports = router;
