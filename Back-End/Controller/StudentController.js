const mongoose = require("mongoose");
const studentService = require("../services/studentService");
const User = require("../models/user");

// Common error handler
const handleControllerError = (res, error, context) => {
  console.error(`${context}:`, {
    name: error.name,
    message: error.message,
  });

  // Custom service validation errors
  if (
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode < 500
  ) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  // Mongoose schema validation errors
  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Student validation failed.",
    });
  }

  // Invalid MongoDB ObjectId casting
  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID or data format.",
    });
  }

  // MongoDB duplicate key error
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A record with this information already exists.",
    });
  }

  // Mongoose strict mode error
  if (error.name === "StrictModeError") {
  return res.status(400).json({
    success: false,
    message: "Unsupported field provided.",
  });
}

  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
};

// Add Student
const addStudent = async (req, res) => {
  try {
    const body = req.body || {};
    const { name, age, course, subjects } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof age !== "number" ||
      !Number.isInteger(age) ||
      age < 18 ||
      age > 35 ||
      typeof course !== "string" ||
      !course.trim() ||
      !Array.isArray(subjects) ||
      subjects.length !== 5
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Valid name, age (18–35), course, and exactly five subjects are required.",
      });
    }

    const student = await studentService.addStudent(body);

    return res.status(201).json({
      success: true,
      data: student,
    });
  } catch (error) {
    return handleControllerError(res, error, "Add student error");
  }
};

// Update Student
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    if (
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "No valid data provided for update.",
      });
    }

    const updatedStudent = await studentService.updateStudent(id, body);

    if (!updatedStudent) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: updatedStudent,
    });
  } catch (error) {
    return handleControllerError(res, error, "Update student error");
  }
};

// Delete Student
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const deletedStudent = await studentService.deleteStudent(id);

    if (!deletedStudent) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully.",
    });
  } catch (error) {
    return handleControllerError(res, error, "Delete student error");
  }
};

// Get All Students
const getStudents = async (req, res) => {
  try {
    const students = await studentService.getAllStudents();

    return res.status(200).json({
      success: true,
      data: students,
    });
  } catch (error) {
    return handleControllerError(res, error, "Get students error");
  }
};

// Get Student By ID
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await studentService.getStudentById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    return handleControllerError(res, error, "Get student by ID error");
  }
};

// Get Logged-in Student's Own Report
const getMyStudentReport = async (req, res) => {
  try {
    // Only student accounts can access this endpoint
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    // Get the authenticated user's linked student ID
    const user = await User.findById(req.user.id).select("studentId");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (!user.studentId) {
      return res.status(404).json({
        success: false,
        message: "No student record is linked to this account.",
      });
    }

    const studentReport = await studentService.getMyStudentReport(
      user.studentId,
    );

    if (!studentReport) {
      return res.status(404).json({
        success: false,
        message: "Student report not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: studentReport,
    });
  } catch (error) {
    return handleControllerError(res, error, "Get student report error");
  }
};

module.exports = {
  addStudent,
  getStudents,
  updateStudent,
  deleteStudent,
  getStudentById,
  getMyStudentReport,
};
