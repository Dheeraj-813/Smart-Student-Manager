const path = require("path");
const dotenv = require("dotenv");

// Load normal backend configuration
dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

// Load account setup credentials
dotenv.config({
  path: path.resolve(__dirname, "../.env.setup"),
});

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("../config/db");
const User = require("../models/user");

const createTeacher = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("This teacher-creation script cannot run in production.");
    }

    // STEP 1: Read credentials from .env.setup
    const name = process.env.TEACHER_NAME?.trim();
    const email = process.env.TEACHER_EMAIL?.trim().toLowerCase();
    const password = process.env.TEACHER_PASSWORD;

    // STEP 2: Validate credentials
    if (!name || !email || !password) {
      throw new Error(
        "Please provide TEACHER_NAME, TEACHER_EMAIL and TEACHER_PASSWORD in .env.setup",
      );
    }

    if (password.length < 12) {
      throw new Error("Teacher password must contain at least 12 characters.");
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      throw new Error("Teacher password must not exceed 72 UTF-8 bytes.");
    }

    // STEP 3: Connect to MongoDB
    await connectDB();

    // STEP 4: Check existing account
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === "teacher") {
        console.log("A teacher with this email already exists.");
        return;
      }

      throw new Error("This email already belongs to a non-teacher account.");
    }

    // STEP 5: Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // STEP 6: Create teacher
    const teacher = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "teacher",
    });

    console.log("Teacher created successfully!");

    console.log({
      id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      role: teacher.role,
    });
  } catch (error) {
    if (error.code === 11000) {
      console.error("A user with this email already exists.");
    } else {
      console.error("Error creating teacher:", error.message);
    }

    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      try {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
      } catch (error) {
        console.error("MongoDB disconnection failed:", error.message);
        process.exitCode = 1;
      }
    }
  }
};

createTeacher();
