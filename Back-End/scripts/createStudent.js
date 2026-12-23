require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("../config/db");
const User = require("../models/user");
const Student = require("../models/Student");

const createStudent = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("This student-creation script cannot run in production.");
    }

    // STEP 1: Get student details from environment variables
    const studentId = process.env.STUDENT_ID;
    const studentEmail = process.env.STUDENT_EMAIL?.trim().toLowerCase();
    const studentPassword = process.env.STUDENT_PASSWORD;

    // STEP 2: Validate environment variables
    if (!studentId || !studentEmail || !studentPassword) {
      throw new Error("Please provide all student details in .env");
    }

    if (!mongoose.isValidObjectId(studentId)) {
      throw new Error("Invalid STUDENT_ID format.");
    }

    if (studentPassword.length < 12) {
      throw new Error("Student password must contain at least 12 characters.");
    }

    if (Buffer.byteLength(studentPassword, "utf8") > 72) {
      throw new Error("Student password must not exceed 72 UTF-8 bytes.");
    }

    // STEP 3: Connect to MongoDB
    await connectDB();

    // STEP 4: Find existing student record
    const studentRecord = await Student.findById(studentId);

    if (!studentRecord) {
      throw new Error("Student record not found. Check STUDENT_ID.");
    }

    // STEP 5: Check whether email or studentId already exists
    const existingUser = await User.findOne({
      $or: [{ email: studentEmail }, { studentId: studentRecord._id }],
    });

    if (existingUser) {
      console.log("Login account already exists for this email or student.");
      return;
    }

    // STEP 6: Hash student password
    const hashedPassword = await bcrypt.hash(studentPassword, 12);

    // STEP 7: Create student login account
    const studentUser = await User.create({
      name: studentRecord.name,
      email: studentEmail,
      password: hashedPassword,
      role: "student",
      studentId: studentRecord._id,
    });

    // STEP 8: Display success message
    console.log("Student login created successfully!");

    console.log({
      id: studentUser._id,
      name: studentUser.name,
      email: studentUser.email,
      role: studentUser.role,
      studentId: studentUser.studentId,
    });
  } catch (error) {
    if (error.code === 11000) {
      console.error(
        "An account with this email or student record already exists.",
      );
    } else {
      console.error("Error creating student:", error.message);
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

createStudent();
