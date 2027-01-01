const test = require("node:test");
const assert = require("node:assert/strict");
const Student = require("../models/Student");
const studentService = require("../services/studentService");
const courseSubjects = require("../config/courseSubjects");

const validCourse = Object.keys(courseSubjects)[0];

const validStudentData = {
  name: "Test Student",
  age: 22,
  course: validCourse,
  subjects: courseSubjects[validCourse].map((subjectName) => ({
    subjectName,
    marks: 80,
  })),
};

test("addStudent should reject null data", async () => {
  await assert.rejects(studentService.addStudent(null), { statusCode: 400 });
});

test("addStudent should reject unsupported student fields", async () => {
  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      role: "admin",
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject an invalid name", async () => {
  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      name: "   ",
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject age below 18", async () => {
  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      age: 17,
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject age above 35", async () => {
  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      age: 36,
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject decimal age", async () => {
  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      age: 22.5,
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject an invalid course", async () => {
  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      course: "Invalid Course",
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject fewer than five subjects", async () => {
  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      subjects: validStudentData.subjects.slice(0, 4),
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject duplicate subjects", async () => {
  const subjects = [...validStudentData.subjects];
  subjects[1] = { ...subjects[0] };

  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      subjects,
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject marks above 100", async () => {
  const subjects = validStudentData.subjects.map((subject, index) =>
    index === 0 ? { ...subject, marks: 101 } : subject,
  );

  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      subjects,
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject negative marks", async () => {
  const subjects = validStudentData.subjects.map((subject, index) =>
    index === 0 ? { ...subject, marks: -1 } : subject,
  );

  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      subjects,
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject decimal marks", async () => {
  const subjects = validStudentData.subjects.map((subject, index) =>
    index === 0 ? { ...subject, marks: 80.5 } : subject,
  );

  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      subjects,
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject unsupported subject properties", async () => {
  const subjects = validStudentData.subjects.map((subject, index) =>
    index === 0 ? { ...subject, extraField: "not allowed" } : subject,
  );

  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      subjects,
    }),
    { statusCode: 400 },
  );
});

test("addStudent should successfully create a student", async (t) => {
  t.mock.method(Student.prototype, "save", async function () {
    return this;
  });

  const student = await studentService.addStudent({
    ...validStudentData,
  });

  assert.equal(student.name, "Test Student");
  assert.equal(student.age, 22);
  assert.equal(student.course, validCourse);
  assert.equal(student.subjects.length, 5);
  assert.equal(student.marks, 80);
});

test("addStudent should trim the student's name", async (t) => {
  t.mock.method(Student.prototype, "save", async function () {
    return this;
  });

  const student = await studentService.addStudent({
    ...validStudentData,
    name: "  Test Student  ",
  });

  assert.equal(student.name, "Test Student");
});

test("addStudent should calculate the average marks correctly", async (t) => {
  t.mock.method(Student.prototype, "save", async function () {
    return this;
  });

  const subjects = validStudentData.subjects.map((subject, index) => ({
    ...subject,
    marks: [90, 80, 70, 60, 50][index],
  }));

  const student = await studentService.addStudent({
    ...validStudentData,
    subjects,
  });

  assert.equal(student.marks, 70);
});

test("addStudent should arrange subjects in configured course order", async (t) => {
  t.mock.method(Student.prototype, "save", async function () {
    return this;
  });

  const subjects = [...validStudentData.subjects].reverse();

  const student = await studentService.addStudent({
    ...validStudentData,
    subjects,
  });

  assert.deepEqual(
    student.subjects.map((subject) => subject.subjectName),
    courseSubjects[validCourse],
  );
});

// Helper for updateStudent tests
const createExistingStudent = (overrides = {}) => ({
  _id: "test-student-id",
  name: "Existing Student",
  age: 22,
  course: validCourse,
  subjects: courseSubjects[validCourse].map((subjectName) => ({
    subjectName,
    marks: 60,
  })),
  marks: 60,
  save: async function () {
    return this;
  },
  ...overrides,
});

const mockStudentFindById = (t, student) => {
  t.mock.method(Student, "findById", async () => student);
};

// 1. Reject empty update data
test("updateStudent should reject empty update data", async () => {
  await assert.rejects(studentService.updateStudent("test-id", {}), {
    statusCode: 400,
  });
});

// 2. Reject unsupported fields
test("updateStudent should reject unsupported fields", async () => {
  await assert.rejects(
    studentService.updateStudent("test-id", {
      role: "admin",
    }),
    { statusCode: 400 },
  );
});

// 3. Return null when student does not exist
test("updateStudent should return null for missing student", async (t) => {
  mockStudentFindById(t, null);

  const result = await studentService.updateStudent("test-id", {
    name: "Updated Student",
  });

  assert.equal(result, null);
});

// 4. Successfully update student name
test("updateStudent should update student name", async (t) => {
  const student = createExistingStudent();
  mockStudentFindById(t, student);

  const result = await studentService.updateStudent("test-id", {
    name: "  Updated Student  ",
  });

  assert.equal(result.name, "Updated Student");
});

// 5. Successfully update student age
test("updateStudent should update student age", async (t) => {
  const student = createExistingStudent();
  mockStudentFindById(t, student);

  const result = await studentService.updateStudent("test-id", {
    age: 25,
  });

  assert.equal(result.age, 25);
});

// 6. Reject invalid student age
test("updateStudent should reject age outside allowed range", async (t) => {
  const student = createExistingStudent();
  mockStudentFindById(t, student);

  await assert.rejects(
    studentService.updateStudent("test-id", {
      age: 40,
    }),
    { statusCode: 400 },
  );
});

// 7. Update individual subject marks
test("updateStudent should update individual subject marks", async (t) => {
  const student = createExistingStudent();
  mockStudentFindById(t, student);

  const subjectName = courseSubjects[validCourse][0];

  const result = await studentService.updateStudent("test-id", {
    subjects: [{ subjectName, marks: 90 }],
  });

  assert.equal(
    result.subjects.find((subject) => subject.subjectName === subjectName)
      .marks,
    90,
  );
});

// 8. Recalculate average after marks update
test("updateStudent should recalculate average marks", async (t) => {
  const student = createExistingStudent();
  mockStudentFindById(t, student);

  const subjectName = courseSubjects[validCourse][0];

  const result = await studentService.updateStudent("test-id", {
    subjects: [{ subjectName, marks: 100 }],
  });

  assert.equal(result.marks, 68);
});

// 9. Reject invalid subject marks
test("updateStudent should reject marks above 100", async (t) => {
  const student = createExistingStudent();
  mockStudentFindById(t, student);

  await assert.rejects(
    studentService.updateStudent("test-id", {
      subjects: [
        {
          subjectName: courseSubjects[validCourse][0],
          marks: 105,
        },
      ],
    }),
    { statusCode: 400 },
  );
});

// 10. Reject duplicate subject updates
test("updateStudent should reject duplicate subjects", async (t) => {
  const student = createExistingStudent();
  mockStudentFindById(t, student);

  const subjectName = courseSubjects[validCourse][0];

  await assert.rejects(
    studentService.updateStudent("test-id", {
      subjects: [
        { subjectName, marks: 80 },
        { subjectName, marks: 90 },
      ],
    }),
    { statusCode: 400 },
  );
});

// 11. Reset subjects when course changes
test("updateStudent should reset subjects when course changes", async (t) => {
  const courses = Object.keys(courseSubjects);
  assert.ok(courses.length >= 2, "At least two courses are required");

  const newCourse = courses.find((course) => course !== validCourse);
  const student = createExistingStudent();

  mockStudentFindById(t, student);

  const result = await studentService.updateStudent("test-id", {
    course: newCourse,
  });

  assert.equal(result.course, newCourse);
  assert.deepEqual(
    result.subjects.map((subject) => subject.subjectName),
    courseSubjects[newCourse],
  );
  assert.ok(result.subjects.every((subject) => subject.marks === 0));
  assert.equal(result.marks, 0);
});

const User = require("../models/user");
const mongoose = require("mongoose");

test("deleteStudent should delete student and unlink associated users", async (t) => {
  const deletedStudent = { _id: "test-student-id" };

  let transactionCalled = false;
  let sessionEnded = false;
  let unlinkCalled = false;

  const session = {
    withTransaction: async (callback) => {
      transactionCalled = true;
      await callback();
    },
    endSession: async () => {
      sessionEnded = true;
    },
  };

  t.mock.method(mongoose, "startSession", async () => session);

  t.mock.method(Student, "findByIdAndDelete", () => ({
    session: async () => deletedStudent,
  }));

  t.mock.method(User, "updateMany", async (filter, update, options) => {
    unlinkCalled = true;

    assert.deepEqual(filter, {
      studentId: deletedStudent._id,
    });

    assert.deepEqual(update, {
      $set: { studentId: null },
    });

    assert.equal(options.session, session);

    return { modifiedCount: 1 };
  });

  const result = await studentService.deleteStudent("test-student-id");

  assert.deepEqual(result, deletedStudent);
  assert.equal(transactionCalled, true);
  assert.equal(unlinkCalled, true);
  assert.equal(sessionEnded, true);
});

test("deleteStudent should return null when student does not exist", async (t) => {
  let sessionEnded = false;
  let unlinkCalled = false;

  const session = {
    withTransaction: async (callback) => {
      await callback();
    },
    endSession: async () => {
      sessionEnded = true;
    },
  };

  t.mock.method(mongoose, "startSession", async () => session);

  t.mock.method(Student, "findByIdAndDelete", () => ({
    session: async () => null,
  }));

  t.mock.method(User, "updateMany", async () => {
    unlinkCalled = true;
  });

  const result = await studentService.deleteStudent("missing-id");

  assert.equal(result, null);
  assert.equal(unlinkCalled, false);
  assert.equal(sessionEnded, true);
});

test("deleteStudent should end session when transaction fails", async (t) => {
  let sessionEnded = false;

  const session = {
    withTransaction: async () => {
      throw new Error("Transaction failed");
    },
    endSession: async () => {
      sessionEnded = true;
    },
  };

  t.mock.method(mongoose, "startSession", async () => session);

  await assert.rejects(studentService.deleteStudent("test-student-id"), {
    message: "Transaction failed",
  });

  assert.equal(sessionEnded, true);
});

test("getAllStudents should return all students", async (t) => {
  const mockStudents = [
    { _id: "student-1", name: "Student One" },
    { _id: "student-2", name: "Student Two" },
  ];

  t.mock.method(Student, "find", async () => mockStudents);

  const result = await studentService.getAllStudents();

  assert.deepEqual(result, mockStudents);
  assert.equal(result.length, 2);
});

test("getStudentById should return the requested student", async (t) => {
  const mockStudent = {
    _id: "student-1",
    name: "Test Student",
  };

  t.mock.method(Student, "findById", async (id) => {
    assert.equal(id, "student-1");
    return mockStudent;
  });

  const result = await studentService.getStudentById("student-1");

  assert.deepEqual(result, mockStudent);
});

test("getMyStudentReport should return the linked student report", async (t) => {
  const mockReport = {
    _id: "student-1",
    name: "Test Student",
    course: validCourse,
    marks: 80,
  };

  t.mock.method(Student, "findById", async (studentId) => {
    assert.equal(studentId, "student-1");
    return mockReport;
  });

  const result = await studentService.getMyStudentReport("student-1");

  assert.deepEqual(result, mockReport);
});

// Additional validation and edge-case tests

test("addStudent should reject an array as student data", async () => {
  await assert.rejects(studentService.addStudent([]), { statusCode: 400 });
});

test("addStudent should reject a missing student name", async () => {
  const studentData = { ...validStudentData };
  delete studentData.name;

  await assert.rejects(studentService.addStudent(studentData), {
    statusCode: 400,
  });
});

test("addStudent should reject a subject not belonging to the selected course", async () => {
  const subjects = [...validStudentData.subjects];
  subjects[0] = {
    ...subjects[0],
    subjectName: "Invalid Subject",
  };

  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      subjects,
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject non-numeric marks", async () => {
  const subjects = validStudentData.subjects.map((subject, index) =>
    index === 0 ? { ...subject, marks: "eighty" } : subject,
  );

  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      subjects,
    }),
    { statusCode: 400 },
  );
});

test("addStudent should reject a missing required subject", async () => {
  await assert.rejects(
    studentService.addStudent({
      ...validStudentData,
      subjects: validStudentData.subjects.slice(1),
    }),
    { statusCode: 400 },
  );
});

test("updateStudent should reject an invalid subject name", async (t) => {
  const student = createExistingStudent();
  mockStudentFindById(t, student);

  await assert.rejects(
    studentService.updateStudent("test-id", {
      subjects: [{ subjectName: "Invalid Subject", marks: 80 }],
    }),
    { statusCode: 400 },
  );
});

test("updateStudent should reject negative subject marks", async (t) => {
  const student = createExistingStudent();
  mockStudentFindById(t, student);

  await assert.rejects(
    studentService.updateStudent("test-id", {
      subjects: [
        {
          subjectName: courseSubjects[validCourse][0],
          marks: -1,
        },
      ],
    }),
    { statusCode: 400 },
  );
});

test("updateStudent should reject partial subjects when the course changes", async (t) => {
  const courses = Object.keys(courseSubjects);
  const newCourse = courses.find((course) => course !== validCourse);

  assert.ok(newCourse, "A second course is required for this test");

  const student = createExistingStudent();
  mockStudentFindById(t, student);

  await assert.rejects(
    studentService.updateStudent("test-id", {
      course: newCourse,
      subjects: [
        {
          subjectName: courseSubjects[newCourse][0],
          marks: 90,
        },
      ],
    }),
    { statusCode: 400 },
  );
});

test("getMyStudentReport should return null when the linked student does not exist", async (t) => {
  t.mock.method(Student, "findById", async (studentId) => {
    assert.equal(studentId, "missing-student-id");
    return null;
  });

  const result = await studentService.getMyStudentReport("missing-student-id");

  assert.equal(result, null);
});
