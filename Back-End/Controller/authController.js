const User = require("../models/user");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const crypto = require("crypto");
const { sendPasswordResetEmail } = require("../utils/emailService");

// Login user
const loginUser = async (req, res) => {
  const { email, password } = req.body || {};

  try {
    // Validate input
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email and password are required.",
      });
    }

    // Validate bcrypt password limit
    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Validate JWT configuration
    if (
      !process.env.JWT_SECRET ||
      Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32
    ) {
      console.error("JWT_SECRET is missing or too weak.");

      return res.status(500).json({
        success: false,
        message: "Authentication configuration error.",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Find user
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (
      !["admin", "student", "teacher", "parent"].includes(user.role) ||
      !Number.isInteger(user.tokenVersion) ||
      user.tokenVersion < 0
    ) {
      throw new Error("Invalid user authentication data.");
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
        tokenVersion: user.tokenVersion,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
        algorithm: "HS256",
      },
    );

    // Send response
    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Forgot password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};

    // Validate email
    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid email address is required.",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Validate frontend URL
    let frontendUrl;

    try {
      frontendUrl = new URL(process.env.FRONTEND_URL);
    } catch {
      throw new Error("Invalid FRONTEND_URL configuration.");
    }

    if (
      !["http:", "https:"].includes(frontendUrl.protocol) ||
      frontendUrl.username ||
      frontendUrl.password ||
      frontendUrl.pathname !== "/" ||
      frontendUrl.search ||
      frontendUrl.hash ||
      (process.env.NODE_ENV === "production" &&
        frontendUrl.protocol !== "https:")
    ) {
      throw new Error("Invalid FRONTEND_URL configuration.");
    }

    // Generic response to prevent account enumeration
    const genericMessage =
      "If an account exists with this email, a password reset link will be sent.";

    // Find user
    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: genericMessage,
      });
    }

    // Generate secure random reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash reset token before storing it
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Calculate token expiration
    const expiryMinutes = Number(process.env.RESET_TOKEN_EXPIRY_MINUTES || 15);

    if (
      !Number.isInteger(expiryMinutes) ||
      expiryMinutes < 1 ||
      expiryMinutes > 60
    ) {
      throw new Error("Invalid reset token expiry configuration.");
    }

    const expiryDate = new Date(Date.now() + expiryMinutes * 60 * 1000);

    // Store hashed token and expiration
    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = expiryDate;

    await user.save();

    // Generate reset link
    const resetLink = new URL(
      `/ResetPassword/${resetToken}`,
      frontendUrl.origin,
    ).toString();

    try {
      await sendPasswordResetEmail(user.email, resetLink);
    } catch (emailError) {
      console.error(
        "Password reset email delivery failed:",
        emailError.message,
      );

      try {
        await User.updateOne(
          { _id: user._id, passwordResetToken: hashedToken },
          { $unset: { passwordResetToken: 1, passwordResetExpires: 1 } },
        );
      } catch (cleanupError) {
        console.error(
          "Password reset token cleanup failed:",
          cleanupError.message,
        );
      }

      return res.status(200).json({
        success: true,
        message: genericMessage,
      });
    }

    return res.status(200).json({
      success: true,
      message: genericMessage,
    });
  } catch (error) {
    console.error("Forgot password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
    });
  }
};

// Reset password
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword, confirmPassword } = req.body || {};

    // Validate reset token
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Password reset link is invalid or has expired.",
      });
    }

    // Validate passwords
    if (
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string" ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password are required.",
      });
    }

    // Validate minimum password length
    if (newPassword.length < 12) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 12 characters.",
      });
    }

    // Validate bcrypt password limit
    if (Buffer.byteLength(newPassword, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "New password must not exceed 72 bytes.",
      });
    }

    // Confirm password validation
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match.",
      });
    }

    // Hash the received reset token
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Find user with a valid, unexpired reset token
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() },
    }).select("+password");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Password reset link is invalid or has expired.",
      });
    }

    // Prevent reuse of current password
    const isSamePassword = await bcrypt.compare(newPassword, user.password);

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from the current password.",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Atomically update password and invalidate reset token
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: new Date() },
      },
      {
        $set: {
          password: hashedPassword,
        },
        $inc: {
          tokenVersion: 1,
        },
        $unset: {
          passwordResetToken: 1,
          passwordResetExpires: 1,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    // Check whether token was already used or expired
    if (!updatedUser) {
      return res.status(400).json({
        success: false,
        message: "Password reset link is invalid or has expired.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Password reset successfully. Please log in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while resetting password.",
    });
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    // Validate input
    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }

    // Validate new password length
    if (newPassword.length < 12) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 12 characters.",
      });
    }

    // Validate bcrypt password limit
    if (Buffer.byteLength(newPassword, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "New password must not exceed 72 bytes.",
      });
    }

    // Find authenticated user
    const user = await User.findById(req.user.id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    // Validate current password bcrypt limit
    if (Buffer.byteLength(currentPassword, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Current password must not exceed 72 bytes.",
      });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    // Prevent reuse of current password
    const isSamePassword = await bcrypt.compare(newPassword, user.password);

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from the current password.",
      });
    }

    // Hash new password
    user.password = await bcrypt.hash(newPassword, 12);
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;

    // Invalidate any existing password reset link
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    // Save changes
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while changing password.",
    });
  }
};

// Get authenticated user's profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "name email role createdAt",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while retrieving profile.",
    });
  }
};

module.exports = {
  loginUser,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
};
