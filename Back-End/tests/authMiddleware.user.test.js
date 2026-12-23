
const { test } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const User = require("../models/user");
const authMiddleware = require("../middlewares/authMiddleware");

const TEST_SECRET =
  "automated_test_secret_12345678901234567890";

const TEST_USER_ID = "507f1f77bcf86cd799439011";

// Set test JWT secret and restore original value after each test
const setTestSecret = (t) => {
  const originalSecret = process.env.JWT_SECRET;

  process.env.JWT_SECRET = TEST_SECRET;

  t.after(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });
};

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

// Create a JWT for testing
const createTestToken = (payload) => {
  return jwt.sign(payload, TEST_SECRET, {
    expiresIn: "1h",
    algorithm: "HS256",
  });
};

// Run authentication middleware
const runMiddleware = async (token) => {
  const req = {
    header: () => `Bearer ${token}`,
  };

  const res = createMockResponse();
  let nextCalled = false;

  await authMiddleware(req, res, () => {
    nextCalled = true;
  });

  return { req, res, nextCalled };
};

// Test 1: Valid token and matching database user
test("Valid token and matching user should authenticate", async (t) => {
  setTestSecret(t);

  const databaseUser = {
    _id: TEST_USER_ID,
    role: "student",
    tokenVersion: 0,
  };

  t.mock.method(User, "findById", () => ({
    select: async () => databaseUser,
  }));

  const token = createTestToken({
    id: TEST_USER_ID,
    role: "student",
    tokenVersion: 0,
  });

  const result = await runMiddleware(token);

  assert.equal(result.nextCalled, true);
  assert.equal(result.res.statusCode, null);

  assert.deepEqual(result.req.user, {
    id: TEST_USER_ID,
    role: "student",
    tokenVersion: 0,
  });
});

// Test 2: Outdated tokenVersion
test("Outdated tokenVersion should return 401", async (t) => {
  setTestSecret(t);

  const databaseUser = {
    _id: TEST_USER_ID,
    role: "student",
    tokenVersion: 1,
  };

  t.mock.method(User, "findById", () => ({
    select: async () => databaseUser,
  }));

  const token = createTestToken({
    id: TEST_USER_ID,
    role: "student",
    tokenVersion: 0,
  });

  const result = await runMiddleware(token);

  assert.equal(result.nextCalled, false);
  assert.equal(result.res.statusCode, 401);
  assert.equal(
    result.res.responseBody.message,
    "Invalid or expired token."
  );
});

// Test 3: Token role does not match database role
test("Role mismatch should return 401", async (t) => {
  setTestSecret(t);

  const databaseUser = {
    _id: TEST_USER_ID,
    role: "teacher",
    tokenVersion: 0,
  };

  t.mock.method(User, "findById", () => ({
    select: async () => databaseUser,
  }));

  const token = createTestToken({
    id: TEST_USER_ID,
    role: "student",
    tokenVersion: 0,
  });

  const result = await runMiddleware(token);

  assert.equal(result.nextCalled, false);
  assert.equal(result.res.statusCode, 401);
});

// Test 4: User no longer exists in database
test("Deleted user should return 401", async (t) => {
  setTestSecret(t);

  t.mock.method(User, "findById", () => ({
    select: async () => null,
  }));

  const token = createTestToken({
    id: TEST_USER_ID,
    role: "student",
    tokenVersion: 0,
  });

  const result = await runMiddleware(token);

  assert.equal(result.nextCalled, false);
  assert.equal(result.res.statusCode, 401);
});

// Test 5: Invalid MongoDB user ID in JWT
test("Invalid user ID in JWT should return 401", async (t) => {
  setTestSecret(t);

  const token = createTestToken({
    id: "invalid-user-id",
    role: "student",
    tokenVersion: 0,
  });

  const result = await runMiddleware(token);

  assert.equal(result.nextCalled, false);
  assert.equal(result.res.statusCode, 401);
});

// Test 6: Invalid role in JWT
test("Invalid role in JWT should return 401", async (t) => {
  setTestSecret(t);

  const token = createTestToken({
    id: TEST_USER_ID,
    role: "superadmin",
    tokenVersion: 0,
  });

  const result = await runMiddleware(token);

  assert.equal(result.nextCalled, false);
  assert.equal(result.res.statusCode, 401);
});

// Test 7: Missing tokenVersion in JWT
test("Missing tokenVersion in JWT should return 401", async (t) => {
  setTestSecret(t);

  const token = createTestToken({
    id: TEST_USER_ID,
    role: "student",
  });

  const result = await runMiddleware(token);

  assert.equal(result.nextCalled, false);
  assert.equal(result.res.statusCode, 401);
});

// Test 8: Negative tokenVersion in JWT
test("Negative tokenVersion in JWT should return 401", async (t) => {
  setTestSecret(t);

  const token = createTestToken({
    id: TEST_USER_ID,
    role: "student",
    tokenVersion: -1,
  });

  const result = await runMiddleware(token);

  assert.equal(result.nextCalled, false);
  assert.equal(result.res.statusCode, 401);
});

// Test 9: Non-integer tokenVersion in JWT
test("Non-integer tokenVersion in JWT should return 401", async (t) => {
  setTestSecret(t);

  const token = createTestToken({
    id: TEST_USER_ID,
    role: "student",
    tokenVersion: 1.5,
  });

  const result = await runMiddleware(token);

  assert.equal(result.nextCalled, false);
  assert.equal(result.res.statusCode, 401);
});

// Test 10: Database lookup failure
test("Database lookup error should return 500", async (t) => {
  setTestSecret(t);

  t.mock.method(User, "findById", () => ({
    select: async () => {
      throw new Error("Database unavailable");
    },
  }));

  const token = createTestToken({
    id: TEST_USER_ID,
    role: "student",
    tokenVersion: 0,
  });

  const result = await runMiddleware(token);

  assert.equal(result.nextCalled, false);
  assert.equal(result.res.statusCode, 500);
});
