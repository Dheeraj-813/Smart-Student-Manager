
const { test } = require("node:test");
const assert = require("node:assert/strict");

const studentService = require("../services/studentService");
const User = require("../models/user");

const {
    addStudent,
    getStudents,
    updateStudent,
    deleteStudent,
    getStudentById,
    getMyStudentReport,
} = require("../Controller/StudentController");

const TEST_ID = "507f1f77bcf86cd799439011";

const createMockResponse = () => {
    const res = {
        statusCode: null,
        responseBody: null,

        status(code) {
            this.statusCode = code;
            return this;
        },

        json(data) {
            this.responseBody = data;
            return this;
        },
    };

    return res;
};

const createMockRequest = (body = {}, params = {}, user = {}) => ({
    body,
    params,
    user: {
        id: TEST_ID,
        role: "admin",
        ...user,
    },
});

// Test 1: Reject invalid student data
test("Add student should reject invalid data", async () => {
    const req = createMockRequest({
        name: "",
        age: 17,
        course: "MCA",
        subjects: [],
    });

    const res = createMockResponse();

    await addStudent(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.responseBody.success, false);
});

// Test 2: Successfully add student
test("Add student should return 201 when service succeeds", async (t) => {
    const student = {
        _id: TEST_ID,
        name: "Test Student",
        age: 22,
        course: "MCA",
    };

    t.mock.method(studentService, "addStudent", async () => student);

    const req = createMockRequest({
        name: "Test Student",
        age: 22,
        course: "MCA",
        subjects: [
            { subjectName: "Advanced Java", marks: 80 },
            { subjectName: "Advanced DBMS", marks: 75 },
            { subjectName: "Software Project Management", marks: 85 },
            { subjectName: "AI/ML", marks: 90 },
            { subjectName: "Information Security", marks: 70 },
        ],
    });

    const res = createMockResponse();

    await addStudent(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(res.responseBody.success, true);
    assert.equal(res.responseBody.data.name, "Test Student");
});

// Test 3: Reject invalid student ID during update
test("Update student should reject invalid ID", async () => {
    const req = createMockRequest(
        { name: "Updated Student" },
        { id: "invalid-id" }
    );

    const res = createMockResponse();

    await updateStudent(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.responseBody.message, "Invalid student ID.");
});

// Test 4: Successfully update student
test("Update student should return 200 when service succeeds", async (t) => {
    const student = {
        _id: TEST_ID,
        name: "Updated Student",
    };

    t.mock.method(studentService, "updateStudent", async () => student);

    const req = createMockRequest(
        { name: "Updated Student" },
        { id: TEST_ID }
    );

    const res = createMockResponse();

    await updateStudent(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.responseBody.success, true);
    assert.equal(res.responseBody.data.name, "Updated Student");
});

// Test 5: Return 404 when deleting a missing student
test("Delete student should return 404 when student does not exist", async (t) => {
    t.mock.method(studentService, "deleteStudent", async () => null);

    const req = createMockRequest({}, { id: TEST_ID });
    const res = createMockResponse();

    await deleteStudent(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.responseBody.message, "Student not found.");
});

// Test 6: Successfully retrieve all students
test("Get students should return 200", async (t) => {
    const students = [
        { _id: TEST_ID, name: "Test Student" },
    ];

    t.mock.method(studentService, "getAllStudents", async () => students);

    const req = createMockRequest();
    const res = createMockResponse();

    await getStudents(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.responseBody.success, true);
    assert.equal(res.responseBody.data.length, 1);
});

// Test 7: Student can retrieve their linked report
test("Student should receive their own linked report", async (t) => {
    const studentReport = {
        _id: TEST_ID,
        name: "Test Student",
        course: "MCA",
    };

    t.mock.method(User, "findById", () => ({
        select: async () => ({
            studentId: TEST_ID,
        }),
    }));

    const serviceMock = t.mock.method(
        studentService,
        "getMyStudentReport",
        async () => studentReport
    );

    const req = createMockRequest({}, {}, {
        role: "student",
    });

    const res = createMockResponse();

    await getMyStudentReport(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.responseBody.success, true);
    assert.equal(res.responseBody.data.name, "Test Student");

    assert.equal(serviceMock.mock.calls.length, 1);
    assert.equal(serviceMock.mock.calls[0].arguments[0], TEST_ID);
});

// Test 8: Reject report access when no student record is linked
test("Student without linked student record should receive 404", async (t) => {
    t.mock.method(User, "findById", () => ({
        select: async () => ({
            studentId: null,
        }),
    }));

    const req = createMockRequest({}, {}, {
        role: "student",
    });

    const res = createMockResponse();

    await getMyStudentReport(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(
        res.responseBody.message,
        "No student record is linked to this account."
    );
});

// Test 9: Non-student should not access student report
test("Non-student role should be denied student report access", async () => {
    const req = createMockRequest({}, {}, {
        role: "teacher",
    });

    const res = createMockResponse();

    await getMyStudentReport(req, res);

    assert.equal(res.statusCode, 403);
    assert.equal(res.responseBody.message, "Access denied.");
});

// Test 10: Reject invalid student ID during retrieval
test("Get student by ID should reject invalid ID", async () => {
    const req = createMockRequest({}, { id: "invalid-id" });
    const res = createMockResponse();

    await getStudentById(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.responseBody.message, "Invalid student ID.");
});

// Test 11: Successfully delete student
test("Delete student should return 200 when service succeeds", async (t) => {
    const student = {
        _id: TEST_ID,
        name: "Test Student",
    };

    t.mock.method(studentService, "deleteStudent", async () => student);

    const req = createMockRequest({}, { id: TEST_ID });
    const res = createMockResponse();

    await deleteStudent(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.responseBody.success, true);
});

// Test 12: Successfully retrieve student by ID
test("Get student by ID should return 200 when student exists", async (t) => {
    const student = {
        _id: TEST_ID,
        name: "Test Student",
        course: "MCA",
    };

    t.mock.method(studentService, "getStudentById", async () => student);

    const req = createMockRequest({}, { id: TEST_ID });
    const res = createMockResponse();

    await getStudentById(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.responseBody.success, true);
    assert.equal(res.responseBody.data.name, "Test Student");
});

// Test 13: Return 404 when retrieving a missing student
test("Get student by ID should return 404 when student does not exist", async (t) => {
    t.mock.method(studentService, "getStudentById", async () => null);

    const req = createMockRequest({}, { id: TEST_ID });
    const res = createMockResponse();

    await getStudentById(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.responseBody.message, "Student not found.");
});

// Test 14: Return 404 when updating a missing student
test("Update student should return 404 when student does not exist", async (t) => {
    t.mock.method(studentService, "updateStudent", async () => null);

    const req = createMockRequest(
        { name: "Updated Student" },
        { id: TEST_ID }
    );

    const res = createMockResponse();

    await updateStudent(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.responseBody.message, "Student not found.");
});

// Test 15: Reject invalid student ID during deletion
test("Delete student should reject invalid ID", async () => {
    const req = createMockRequest({}, { id: "invalid-id" });
    const res = createMockResponse();

    await deleteStudent(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.responseBody.message, "Invalid student ID.");
});

// Test 16: Return 404 when student account does not exist
test("Missing user account should return 404 for student report", async (t) => {
    t.mock.method(User, "findById", () => ({
        select: async () => null,
    }));

    const req = createMockRequest({}, {}, {
        role: "student",
    });

    const res = createMockResponse();

    await getMyStudentReport(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.responseBody.success, false);
});
