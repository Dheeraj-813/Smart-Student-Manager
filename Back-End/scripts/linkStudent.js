require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");

const connectDB = require("../config/db");
const User = require("../models/user");
const Student = require("../models/Student");

const linkStudent = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("This student-linking script cannot run in production.");
    }
    // STEP 1: Read details from .env
    const email = process.env.LINK_STUDENT_EMAIL?.trim().toLowerCase();

    const studentId = process.env.LINK_STUDENT_ID?.trim();

    // STEP 2: Validate environment variables
    if (!email || !studentId) {
      throw new Error(
        "Please provide LINK_STUDENT_EMAIL and LINK_STUDENT_ID in .env",
      );
    }

    if (!mongoose.isValidObjectId(studentId)) {
      throw new Error("Invalid LINK_STUDENT_ID format.");
    }

    // STEP 3: Connect to MongoDB
    await connectDB();

    // STEP 4: Find student login account
    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("Student login account not found.");
    }

    // STEP 5: Verify account role
    if (user.role !== "student") {
      throw new Error("The account does not have the student role.");
    }

    // STEP 6: Find Student record
    const student = await Student.findById(studentId);

    if (!student) {
      throw new Error("Student record not found.");
    }

    // STEP 7: Prevent accidental reassignment
    if (
      user.studentId &&
      user.studentId.toString() !== student._id.toString()
    ) {
      throw new Error("This account is already linked to another student.");
    }

    // STEP 8: Prevent duplicate student linking
    const existingLink = await User.findOne({
      studentId: student._id,
      _id: { $ne: user._id },
    });

    if (existingLink) {
      throw new Error(
        "This student record is already linked to another account.",
      );
    }

    // STEP 9: Link student account
    const isNewLink =
      !user.studentId || user.studentId.toString() !== student._id.toString();

    if (isNewLink) {
      user.studentId = student._id;
      user.tokenVersion += 1;

      await user.save();

      console.log("Student account linked successfully!");
    } else {
      console.log("Student account is already linked to this record.");
    }
  } catch (error) {
    console.error("Error linking student:", error.message);
    process.exitCode = 1;
  } finally {
    // STEP 10: Close MongoDB connection safely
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

linkStudent();
