const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address",
      ],
    },
    password: {
      type: String,
      required: true,
      minlength: 12,
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "student", "teacher", "parent"],
      default: "student",
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      default: null,
    },
    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Password Reset Fields
    passwordResetToken: {
      type: String,
      select: false,
      default: undefined,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
      default: undefined,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
