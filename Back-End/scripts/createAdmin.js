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

const createAdmin = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("This admin-creation script cannot run in production.");
    }

    // STEP 1: Validate environment variables
    const name = process.env.ADMIN_NAME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error(
        "Please provide ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env.setup",
      );
    }

    if (password.length < 12) {
      throw new Error("Admin password must contain at least 12 characters.");
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      throw new Error("Admin password must not exceed 72 UTF-8 bytes.");
    }

    // STEP 2: Connect to MongoDB
    await connectDB();

    // STEP 3: Check whether email already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === "admin") {
        console.log("An admin with this email already exists.");
        return;
      }

      throw new Error("This email already belongs to a non-admin account.");
    }

    // STEP 4: Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // STEP 5: Create admin
    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin created successfully!");

    console.log({
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    });
  } catch (error) {
    if (error.code === 11000) {
      console.error("An account with this email already exists.");
    } else {
      console.error("Error creating admin:", error.message);
    }

    process.exitCode = 1;
  } finally {
    // Close MongoDB connection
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

createAdmin();
