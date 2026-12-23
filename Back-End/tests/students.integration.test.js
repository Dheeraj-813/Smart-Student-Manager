const mongoose = require("mongoose");
const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
  connectTestDB,
  disconnectTestDB,
} = require("./testDatabase");

const Student = require("../models/Student");
const User = require("../models/user");
const courseSubjects = require("../config/courseSubjects");

process.env.CLIENT_URL ||= "http://localhost:5173";

const app = require("../app");

const TEST_PASSWORD = "StudentIntegration@123";

const TEST_EMAILS = {
  admin: "students-test-admin@example.com",
  teacher: "students-test-teacher@example.com",
  student: "students-test-student@example.com",
};

const TEST_STUDENT_NAMES = [
  "Student Integration Own Record",
  "Student Integration Other Record",
  "Student Integration CRUD",
  "Student Integration Updated",
];

let adminToken;
let teacherToken;
let studentToken;

let ownStudent;
let otherStudent;

let adminUser;
let teacherUser;
let studentUser;
let createdStudentId;

// Create valid student test data.
const createStudentData = (
  name,
  course = "MCA",
  marks = [80, 70, 90, 60, 100]
) => {
  const subjects = courseSubjects[course].map(
    (subjectName, index) => ({
      subjectName,
      marks: marks[index],
    })
  );

  const average =
    marks.reduce((total, mark) => total + mark, 0) / 5;

  return {
    name,
    age: 22,
    course,
    subjects,
    marks: average,
  };
};

// Create request data without the calculated marks field.
const createStudentRequestData = (name, course = "MCA") => {
  const { marks, ...requestData } = createStudentData(name, course);
  return requestData;
};

// Generate JWT tokens for seeded test users.
const createToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1h",
      algorithm: "HS256",
    }
  );
};

test.before(async () => {
  await connectTestDB();

  // Remove records left behind by an interrupted previous run.
  await User.deleteMany({
    email: { $in: Object.values(TEST_EMAILS) },
  });

  await Student.deleteMany({
    name: { $in: TEST_STUDENT_NAMES },
  });

  // Create two independent student records.
  ownStudent = await Student.create(
    createStudentData(TEST_STUDENT_NAMES[0])
  );

  otherStudent = await Student.create(
    createStudentData(TEST_STUDENT_NAMES[1])
  );

  const hashedPassword = await bcrypt.hash(
    TEST_PASSWORD,
    12
  );

  // Create admin account.
  adminUser = await User.create({
    name: "Student Integration Admin",
    email: TEST_EMAILS.admin,
    password: hashedPassword,
    role: "admin",
    tokenVersion: 0,
  });

  // Create teacher account.
  teacherUser = await User.create({
    name: "Student Integration Teacher",
    email: TEST_EMAILS.teacher,
    password: hashedPassword,
    role: "teacher",
    tokenVersion: 0,
  });

  // Link the student account to its own student record.
  studentUser = await User.create({
    name: "Student Integration User",
    email: TEST_EMAILS.student,
    password: hashedPassword,
    role: "student",
    studentId: ownStudent._id,
    tokenVersion: 0,
  });

  adminToken = createToken(adminUser);
  teacherToken = createToken(teacherUser);
  studentToken = createToken(studentUser);
});

test.after(async () => {
  try {
    await User.deleteMany({
      email: { $in: Object.values(TEST_EMAILS) },
    });

    await Student.deleteMany({
      name: { $in: TEST_STUDENT_NAMES },
    });
  } finally {
    await disconnectTestDB();
  }
});

// --------------------------------------------------
// AUTHENTICATION TESTS
// --------------------------------------------------

test("Student routes should reject requests without a token", async () => {
  const response = await request(app)
    .get("/api/students");

  assert.equal(response.status, 401);
});

test("Student routes should reject malformed tokens", async () => {
  const response = await request(app)
    .get("/api/students")
    .set("Authorization", "Bearer invalid-token");

  assert.equal(response.status, 401);
});

// --------------------------------------------------
// ROLE-BASED ACCESS CONTROL TESTS
// --------------------------------------------------

test("Admin should be able to view all students", async () => {
  const response = await request(app)
    .get("/api/students")
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(Array.isArray(response.body.data));
});

test("Teacher should be able to view all students", async () => {
  const response = await request(app)
    .get("/api/students")
    .set("Authorization", `Bearer ${teacherToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(Array.isArray(response.body.data));
});

test("Student should not be able to view all students", async () => {
  const response = await request(app)
    .get("/api/students")
    .set("Authorization", `Bearer ${studentToken}`);

  assert.equal(response.status, 403);
});

test("Admin should be able to view an individual student", async () => {
  const response = await request(app)
    .get(`/api/students/${ownStudent._id}`)
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(
    response.body.data._id,
    ownStudent._id.toString()
  );
});

test("Teacher should be able to view an individual student", async () => {
  const response = await request(app)
    .get(`/api/students/${ownStudent._id}`)
    .set("Authorization", `Bearer ${teacherToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});

test("Student should not be able to view an individual student", async () => {
  const response = await request(app)
    .get(`/api/students/${otherStudent._id}`)
    .set("Authorization", `Bearer ${studentToken}`);

  assert.equal(response.status, 403);
});

test("Teacher should not be able to add students", async () => {
  const response = await request(app)
    .post("/api/students/add")
    .set("Authorization", `Bearer ${teacherToken}`)
    .send(createStudentData("Unauthorized Teacher Student"));

  assert.equal(response.status, 403);
});

test("Student should not be able to add students", async () => {
  const response = await request(app)
    .post("/api/students/add")
    .set("Authorization", `Bearer ${studentToken}`)
    .send(createStudentData("Unauthorized Student Record"));

  assert.equal(response.status, 403);
});

test("Teacher should not be able to delete students", async () => {
  const response = await request(app)
    .delete(`/api/students/${otherStudent._id}`)
    .set("Authorization", `Bearer ${teacherToken}`);

  assert.equal(response.status, 403);
});

test("Student should not be able to delete students", async () => {
  const response = await request(app)
    .delete(`/api/students/${otherStudent._id}`)
    .set("Authorization", `Bearer ${studentToken}`);

  assert.equal(response.status, 403);
});

// --------------------------------------------------
// STUDENT REPORT OWNERSHIP TESTS
// --------------------------------------------------

test("Student should access their own linked report", async () => {
  const response = await request(app)
    .get("/api/students/my-report")
    .set("Authorization", `Bearer ${studentToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);

  assert.equal(
    response.body.data._id,
    ownStudent._id.toString()
  );
});

test("Student should only receive their linked report even with another student ID in query", async () => {
  const response = await request(app)
    .get(`/api/students/my-report?studentId=${otherStudent._id}`)
    .set("Authorization", `Bearer ${studentToken}`);

  assert.equal(response.status, 200);

  // The controller uses the authenticated user's studentId.
  assert.equal(
    response.body.data._id,
    ownStudent._id.toString()
  );

  assert.notEqual(
    response.body.data._id,
    otherStudent._id.toString()
  );
});

test("Admin should not access the student-only report endpoint", async () => {
  const response = await request(app)
    .get("/api/students/my-report")
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(response.status, 403);
});

test("Teacher should not access the student-only report endpoint", async () => {
  const response = await request(app)
    .get("/api/students/my-report")
    .set("Authorization", `Bearer ${teacherToken}`);

  assert.equal(response.status, 403);
});



 // --------------------------------------------------
 // STUDENT CRUD TESTS
 // --------------------------------------------------

test("Admin should successfully add a student", async () => {
  const response = await request(app)
    .post("/api/students/add")
    .set("Authorization", `Bearer ${adminToken}`)
    .send(
      createStudentRequestData("Student Integration CRUD")
    );

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);

  assert.equal(
    response.body.data.name,
    "Student Integration CRUD"
  );

  assert.equal(response.body.data.course, "MCA");
  assert.equal(response.body.data.subjects.length, 5);

  // Average should be calculated by the service.
  assert.equal(response.body.data.marks, 80);

  createdStudentId = response.body.data._id;
});

test("Admin should retrieve the newly created student", async () => {
  assert.ok(createdStudentId);

  const response = await request(app)
    .get(`/api/students/${createdStudentId}`)
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(response.status, 200);
  assert.equal(
    response.body.data._id,
    createdStudentId
  );
});

test("Teacher should successfully update a student", async () => {
  assert.ok(createdStudentId);

  const response = await request(app)
    .put(`/api/students/${createdStudentId}`)
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({
      name: "Student Integration Updated",
    });

  assert.equal(response.status, 200);
  assert.equal(
    response.body.data.name,
    "Student Integration Updated"
  );
});

test("Student should not update another student record", async () => {
  const response = await request(app)
    .put(`/api/students/${otherStudent._id}`)
    .set("Authorization", `Bearer ${studentToken}`)
    .send({
      name: "Unauthorized Update",
    });

  assert.equal(response.status, 403);

  // Verify the original database value remains unchanged.
  const unchangedStudent = await Student.findById(
    otherStudent._id
  );

  assert.equal(
    unchangedStudent.name,
    TEST_STUDENT_NAMES[1]
  );
});

test("Admin should reject an invalid student ID", async () => {
  const response = await request(app)
    .get("/api/students/invalid-student-id")
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("Admin should receive 404 for a student that does not exist", async () => {
  const nonExistingId = new mongoose.Types.ObjectId();

  const response = await request(app)
    .get(`/api/students/${nonExistingId}`)
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(response.status, 404);
});

test("Admin should receive 400 for an empty update request", async () => {
  assert.ok(createdStudentId);

  const response = await request(app)
    .put(`/api/students/${createdStudentId}`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({});

  assert.equal(response.status, 400);
});

test("Admin should successfully delete a student", async () => {
  assert.ok(createdStudentId);

  const response = await request(app)
    .delete(`/api/students/${createdStudentId}`)
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(
    response.body.message,
    "Student deleted successfully."
  );

  const deletedStudent = await Student.findById(
    createdStudentId
  );

  assert.equal(deletedStudent, null);
});
