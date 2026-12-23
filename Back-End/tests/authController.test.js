const { test } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const User = require("../models/user");
const bcrypt = require("bcryptjs");

const { loginUser, changePassword } = require("../Controller/authController");

const TEST_SECRET = "automated_test_secret_12345678901234567890";

const TEST_USER_ID = "507f1f77bcf86cd799439011";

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

const createMockRequest = (body = {}) => ({
  body,
  user: {
    id: TEST_USER_ID,
    role: "student",
  },
});

const createTestUser = () => ({
  _id: TEST_USER_ID,
  name: "Test Student",
  email: "test@example.com",
  role: "student",
  tokenVersion: 0,
  password: "hashedPassword",
});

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

// Test 1: Missing login fields
test("Login should reject missing email or password", async (t) => {
  setTestSecret(t);

  const req = createMockRequest({});
  const res = createMockResponse();

  await loginUser(req, res);

  assert.equal(res.statusCode, 400);
  assert.equal(res.responseBody.success, false);
});

// Test 2: Unknown email
test("Login should reject unknown email", async (t) => {
  setTestSecret(t);

  t.mock.method(User, "findOne", () => ({
    select: async () => null,
  }));

  const req = createMockRequest({
    email: "unknown@example.com",
    password: "Password123456",
  });

  const res = createMockResponse();

  await loginUser(req, res);

  assert.equal(res.statusCode, 401);
  assert.equal(res.responseBody.message, "Invalid email or password");
});

// Test 3: Incorrect password
test("Login should reject incorrect password", async (t) => {
  setTestSecret(t);

  const user = createTestUser();

  t.mock.method(User, "findOne", () => ({
    select: async () => user,
  }));

  t.mock.method(bcrypt, "compare", async () => false);

  const req = createMockRequest({
    email: "test@example.com",
    password: "WrongPassword123",
  });

  const res = createMockResponse();

  await loginUser(req, res);

  assert.equal(res.statusCode, 401);
  assert.equal(res.responseBody.message, "Invalid email or password");
});

// Test 4: Successful login
test("Login should return JWT and safe user data", async (t) => {
  setTestSecret(t);

  const user = createTestUser();

  t.mock.method(User, "findOne", () => ({
    select: async () => user,
  }));

  t.mock.method(bcrypt, "compare", async () => true);

  const req = createMockRequest({
    email: " TEST@EXAMPLE.COM ",
    password: "Password123456",
  });

  const res = createMockResponse();

  await loginUser(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.responseBody.success, true);

  assert.ok(res.responseBody.token);

  const decoded = jwt.verify(res.responseBody.token, TEST_SECRET, {
    algorithms: ["HS256"],
  });

  assert.equal(decoded.id, TEST_USER_ID);
  assert.equal(decoded.role, "student");
  assert.equal(decoded.tokenVersion, 0);

  assert.deepEqual(res.responseBody.user, {
    id: TEST_USER_ID,
    name: "Test Student",
    email: "test@example.com",
    role: "student",
  });

  assert.equal(Object.hasOwn(res.responseBody.user, "password"), false);
});

// Test 5: Incorrect current password
test("Password change should reject incorrect current password", async (t) => {
  const user = createTestUser();

  t.mock.method(User, "findById", () => ({
    select: async () => user,
  }));

  t.mock.method(bcrypt, "compare", async () => false);

  const req = createMockRequest({
    currentPassword: "WrongPassword123",
    newPassword: "NewPassword1234",
  });

  const res = createMockResponse();

  await changePassword(req, res);

  assert.equal(res.statusCode, 401);
  assert.equal(res.responseBody.message, "Current password is incorrect.");
});

// Test 6: Successful password change
test("Password change should hash password and increment tokenVersion", async (t) => {
  const user = createTestUser();

  let saveCallCount = 0;

  user.save = async () => {
    saveCallCount++;
  };

  t.mock.method(User, "findById", () => ({
    select: async () => user,
  }));

  t.mock.method(bcrypt, "compare", async (password) => {
    return password === "CurrentPassword123";
  });

  let hashCalled = false;

  t.mock.method(bcrypt, "hash", async (password, saltRounds) => {
    hashCalled = true;

    assert.equal(password, "NewPassword1234");
    assert.equal(saltRounds, 12);

    return "hashedNewPassword";
  });

  const req = createMockRequest({
    currentPassword: "CurrentPassword123",
    newPassword: "NewPassword1234",
  });

  const res = createMockResponse();

  await changePassword(req, res);

  assert.equal(hashCalled, true);

  assert.equal(res.statusCode, 200);
  assert.equal(res.responseBody.success, true);

  assert.equal(user.password, "hashedNewPassword");
  assert.equal(user.tokenVersion, 1);
  assert.equal(saveCallCount, 1);
});