
const express = require("express");
const router = express.Router();

const studentController = require("../Controller/StudentController");
const authMiddleware = require("../middlewares/authMiddleware");
const authorizeRoles = require("../middlewares/authorizeRoles");

// All student routes require authentication
router.use(authMiddleware);

// Student: Access only their own report
router.get(
  "/my-report",
  authorizeRoles("student"),
  studentController.getMyStudentReport
);

// Admin: Add a student
router.post(
  "/add",
  authorizeRoles("admin"),
  studentController.addStudent
);

// Admin and Teacher: View all students
router.get(
  "/",
  authorizeRoles("admin", "teacher"),
  studentController.getStudents
);

// Admin and Teacher: View an individual student
router.get(
  "/:id",
  authorizeRoles("admin", "teacher"),
  studentController.getStudentById
);

// Admin and Teacher: Update a student
router.put(
  "/:id",
  authorizeRoles("admin", "teacher"),
  studentController.updateStudent
);

// Admin: Delete a student
router.delete(
  "/:id",
  authorizeRoles("admin"),
  studentController.deleteStudent
);

module.exports = router;
