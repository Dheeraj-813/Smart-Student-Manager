const express = require("express");
const router = express.Router();
const { rateLimit } = require("express-rate-limit");

const { loginUser, changePassword } = require("../Controller/authController");

const authMiddleware = require("../middlewares/authMiddleware");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

router.post("/login", loginLimiter, loginUser);
router.put("/change-password", authMiddleware, changePassword);

module.exports = router;
