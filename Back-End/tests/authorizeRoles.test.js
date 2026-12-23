
const { test } = require("node:test");
const assert = require("node:assert/strict");

const authorizeRoles = require("../middlewares/authorizeRoles");

// Mock Express response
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

// Helper to run authorization middleware
const runMiddleware = (user, ...allowedRoles) => {
    const req = { user };
    const res = createMockResponse();

    let nextCalled = false;

    authorizeRoles(...allowedRoles)(req, res, () => {
        nextCalled = true;
    });

    return { req, res, nextCalled };
};

// Test 1: Admin access allowed
test("Admin should be allowed", () => {
    const result = runMiddleware(
        { role: "admin" },
        "admin"
    );

    assert.equal(result.nextCalled, true);
    assert.equal(result.res.statusCode, null);
});

// Test 2: Teacher access allowed
test("Teacher should be allowed", () => {
    const result = runMiddleware(
        { role: "teacher" },
        "admin",
        "teacher"
    );

    assert.equal(result.nextCalled, true);
    assert.equal(result.res.statusCode, null);
});

// Test 3: Student access denied
test("Student should be denied admin access", () => {
    const result = runMiddleware(
        { role: "student" },
        "admin"
    );

    assert.equal(result.nextCalled, false);
    assert.equal(result.res.statusCode, 403);
    assert.equal(result.res.responseBody.success, false);
});

// Test 4: Missing user should be denied
test("Request without authenticated user should be denied", () => {
    const result = runMiddleware(undefined, "admin");

    assert.equal(result.nextCalled, false);
    assert.equal(result.res.statusCode, 403);
});

// Test 5: Empty allowed roles should be denied
test("Empty allowed roles should deny access", () => {
    const result = runMiddleware(
        { role: "admin" }
    );

    assert.equal(result.nextCalled, false);
    assert.equal(result.res.statusCode, 403);
});

// Test 6: Parent access denied
test("Parent should be denied admin access", () => {
    const result = runMiddleware(
        { role: "parent" },
        "admin"
    );

    assert.equal(result.nextCalled, false);
    assert.equal(result.res.statusCode, 403);
});

// Test 7: Student access allowed
test("Student should be allowed student access", () => {
    const result = runMiddleware(
        { role: "student" },
        "student"
    );

    assert.equal(result.nextCalled, true);
    assert.equal(result.res.statusCode, null);
});

// Test 8: Parent access allowed
test("Parent should be allowed parent access", () => {
    const result = runMiddleware(
        { role: "parent" },
        "parent"
    );

    assert.equal(result.nextCalled, true);
    assert.equal(result.res.statusCode, null);
});

// Test 9: Null user should be denied
test("Null authenticated user should be denied", () => {
    const result = runMiddleware(null, "admin");

    assert.equal(result.nextCalled, false);
    assert.equal(result.res.statusCode, 403);
});

// Test 10: User without role should be denied
test("User without role should be denied", () => {
    const result = runMiddleware(
        {},
        "admin"
    );

    assert.equal(result.nextCalled, false);
    assert.equal(result.res.statusCode, 403);
});

// Test 11: Invalid allowed role argument should be denied
test("Null allowed role should deny access", () => {
    const result = runMiddleware(
        { role: "admin" },
        null
    );

    assert.equal(result.nextCalled, false);
    assert.equal(result.res.statusCode, 403);
});

// Test 12: User role not included in allowed roles
test("User role not included in allowed roles should be denied", () => {
    const result = runMiddleware(
        { role: "teacher" },
        "student",
        "parent"
    );

    assert.equal(result.nextCalled, false);
    assert.equal(result.res.statusCode, 403);
});
