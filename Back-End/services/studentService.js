const mongoose = require("mongoose");
const Student = require("../models/Student");
const User = require("../models/user");
const courseSubjects = require("../config/courseSubjects");

// Create the five default subjects for a selected course
const createSubjects = (course) => {
  if (!Object.hasOwn(courseSubjects, course)) {
    const error = new Error("Invalid course selected.");
    error.statusCode = 400;
    throw error;
  }

  const subjects = courseSubjects[course];

  return subjects.map((subjectName) => ({
    subjectName,
    marks: 0,
  }));
};

// Add Student
const addStudent = async (data) => {
  // Validate request data
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    const error = new Error("Invalid student data.");
    error.statusCode = 400;
    throw error;
  }

  // Allow only approved student fields
  const allowedFields = ["name", "age", "course", "subjects"];

  const invalidFields = Object.keys(data).filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    const error = new Error(
      `Unsupported student fields: ${invalidFields.join(", ")}`,
    );
    error.statusCode = 400;
    throw error;
  }

  const { name, age, subjects } = data;
  const course =
    typeof data.course === "string" ? data.course.trim() : data.course;

  // Validate basic student details
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof age !== "number" ||
    !Number.isInteger(age) ||
    age < 18 ||
    age > 35 ||
    typeof course !== "string" ||
    !course
  ) {
    const error = new Error("Invalid student details.");
    error.statusCode = 400;
    throw error;
  }

  // Validate selected course
  if (!Object.hasOwn(courseSubjects, course)) {
    const error = new Error("Invalid course selected.");
    error.statusCode = 400;
    throw error;
  }

  const expectedSubjects = courseSubjects[course];

  // Validate exactly five subjects
  if (!Array.isArray(subjects) || subjects.length !== 5) {
    const error = new Error("Exactly five subjects are required.");
    error.statusCode = 400;
    throw error;
  }

  const submittedSubjects = new Map();

  for (const item of subjects) {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item) ||
      typeof item.subjectName !== "string"
    ) {
      const error = new Error("Invalid subject data.");
      error.statusCode = 400;
      throw error;
    }

    // Allow only approved subject properties
    const allowedSubjectFields = ["subjectName", "marks"];

    const invalidSubjectFields = Object.keys(item).filter(
      (field) => !allowedSubjectFields.includes(field),
    );

    if (invalidSubjectFields.length > 0) {
      const error = new Error("Unsupported subject properties.");
      error.statusCode = 400;
      throw error;
    }

    const subjectName = item.subjectName;

    // Prevent duplicate subjects
    if (submittedSubjects.has(subjectName)) {
      const error = new Error(`Duplicate subject: ${subjectName}`);
      error.statusCode = 400;
      throw error;
    }

    // Validate subject name and marks
    if (
      !expectedSubjects.includes(subjectName) ||
      typeof item.marks !== "number" ||
      !Number.isInteger(item.marks) ||
      item.marks < 0 ||
      item.marks > 100
    ) {
      const error = new Error(`Invalid subject or marks for ${subjectName}.`);
      error.statusCode = 400;
      throw error;
    }

    submittedSubjects.set(subjectName, item.marks);
  }

  // Ensure all five expected subjects are submitted
  const missingSubject = expectedSubjects.find(
    (subjectName) => !submittedSubjects.has(subjectName),
  );

  if (missingSubject) {
    const error = new Error(`Missing subject: ${missingSubject}`);
    error.statusCode = 400;
    throw error;
  }

  // Arrange subjects in the configured course order
  const studentSubjects = expectedSubjects.map((subjectName) => ({
    subjectName,
    marks: submittedSubjects.get(subjectName),
  }));

  // Calculate average marks
  const totalMarks = studentSubjects.reduce(
    (total, subject) => total + subject.marks,
    0,
  );

  const student = new Student({
    name: name.trim(),
    age,
    course,
    subjects: studentSubjects,
    marks: totalMarks / 5,
  });

  return await student.save();
};

// Update Student
const updateStudent = async (id, data) => {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    Object.keys(data).length === 0
  ) {
    const error = new Error("Invalid update data.");
    error.statusCode = 400;
    throw error;
  }

  // Only these fields can be updated through this service
  const allowedFields = ["name", "age", "course", "subjects"];

  const invalidFields = Object.keys(data).filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    const error = new Error(
      `Unsupported update fields: ${invalidFields.join(", ")}`,
    );
    error.statusCode = 400;
    throw error;
  }

  const student = await Student.findById(id);

  if (!student) {
    return null;
  }

  const originalCourse = student.course;

  // Validate and update name
  if (Object.hasOwn(data, "name")) {
    if (typeof data.name !== "string" || !data.name.trim()) {
      const error = new Error("Valid student name is required.");
      error.statusCode = 400;
      throw error;
    }

    student.name = data.name.trim();
  }

  // Validate and update age
  if (Object.hasOwn(data, "age")) {
    if (
      typeof data.age !== "number" ||
      !Number.isInteger(data.age) ||
      data.age < 18 ||
      data.age > 35
    ) {
      const error = new Error(
        "Student age must be an integer between 18 and 35.",
      );
      error.statusCode = 400;
      throw error;
    }

    student.age = data.age;
  }

  // Validate and update course
  if (Object.hasOwn(data, "course")) {
    if (typeof data.course !== "string" || !data.course.trim()) {
      const error = new Error("Valid course is required.");
      error.statusCode = 400;
      throw error;
    }

    const newCourse = data.course.trim();

    // Validate that the new course exists
    if (!Object.hasOwn(courseSubjects, newCourse)) {
      const error = new Error("Invalid course selected.");
      error.statusCode = 400;
      throw error;
    }

    student.course = newCourse;
  }

  // Reset subjects when course changes
  if (student.course !== originalCourse) {
    student.subjects = createSubjects(student.course);
  } else if (!student.subjects || student.subjects.length === 0) {
    // Initialize subjects for older records without subjects
    student.subjects = createSubjects(student.course);
  }

  // Update individual subject marks when supplied
  if (Object.hasOwn(data, "subjects")) {
    // Require all five subjects when changing the course
    if (
      student.course !== originalCourse &&
      (!Array.isArray(data.subjects) || data.subjects.length !== 5)
    ) {
      const error = new Error(
        "Exactly five subjects are required when changing the course.",
      );
      error.statusCode = 400;
      throw error;
    }
    if (!Array.isArray(data.subjects) || data.subjects.length === 0) {
      const error = new Error(
        "At least one subject is required for a subject update.",
      );
      error.statusCode = 400;
      throw error;
    }

    const updatedSubjects = new Set();

    for (const item of data.subjects) {
      if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item) ||
        typeof item.subjectName !== "string"
      ) {
        const error = new Error("Each subject must be a valid object.");
        error.statusCode = 400;
        throw error;
      }

      // Allow only approved subject properties
      const allowedSubjectFields = ["subjectName", "marks"];

      const invalidSubjectFields = Object.keys(item).filter(
        (field) => !allowedSubjectFields.includes(field),
      );

      if (invalidSubjectFields.length > 0) {
        const error = new Error("Unsupported subject properties.");
        error.statusCode = 400;
        throw error;
      }

      const { subjectName, marks } = item;

      // Check whether the subject belongs to the selected course
      const subject = student.subjects.find(
        (subject) => subject.subjectName === subjectName,
      );

      if (!subject) {
        const error = new Error(
          `Invalid subject for the selected course: ${subjectName}`,
        );
        error.statusCode = 400;
        throw error;
      }

      // Prevent duplicate subject entries
      if (updatedSubjects.has(subjectName)) {
        const error = new Error(`Duplicate subject in request: ${subjectName}`);
        error.statusCode = 400;
        throw error;
      }

      updatedSubjects.add(subjectName);

      // Validate integer marks from 0 to 100
      if (
        typeof marks !== "number" ||
        !Number.isInteger(marks) ||
        marks < 0 ||
        marks > 100
      ) {
        const error = new Error(
          `Marks for ${subjectName} must be an integer between 0 and 100.`,
        );
        error.statusCode = 400;
        throw error;
      }

      // Update only the requested subject
      subject.marks = marks;
    }
  }

  // Ensure exactly five subjects exist
  if (!student.subjects || student.subjects.length !== 5) {
    const error = new Error("A student must have exactly five subjects.");
    error.statusCode = 400;
    throw error;
  }

  // Recalculate average marks
  const totalMarks = student.subjects.reduce(
    (total, subject) => total + subject.marks,
    0,
  );

  student.marks = totalMarks / 5;

  return await student.save();
};

// Delete Student and unlink associated User accounts
const deleteStudent = async (id) => {
  const session = await mongoose.startSession();

  try {
    let deletedStudent = null;

    await session.withTransaction(async () => {
      deletedStudent = await Student.findByIdAndDelete(id).session(session);

      if (deletedStudent) {
        await User.updateMany(
          { studentId: deletedStudent._id },
          { $set: { studentId: null } },
          { session },
        );
      }
    });

    return deletedStudent;
  } finally {
    await session.endSession();
  }
};

// Get All Students
const getAllStudents = async () => {
  return await Student.find();
};

// Get Student By ID
const getStudentById = async (id) => {
  return await Student.findById(id);
};

// Get Student Report
const getMyStudentReport = async (studentId) => {
  return await Student.findById(studentId);
};

module.exports = {
  addStudent,
  updateStudent,
  deleteStudent,
  getAllStudents,
  getStudentById,
  getMyStudentReport,
};
