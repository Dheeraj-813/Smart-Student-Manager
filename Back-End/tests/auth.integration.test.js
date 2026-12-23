
const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
  connectTestDB,
  disconnectTestDB,
} = require("./testDatabase");

const User = require("../models/user");

// Configure test environment before importing app
process.env.NODE_ENV = "test";
process.env.CLIENT_URL = "http://localhost:5173";
process.env.JWT_SECRET =
  "smart-student-manager-integration-test-secret";
process.env.AUTH_LOGIN_LIMIT = "100";

const app = require("../app");

// Test user details
const TEST_EMAIL = "auth.integration.test@example.com";
const TEST_PASSWORD = "IntegrationPassword@123";
const NEW_PASSWORD = "NewIntegrationPassword@123";

let authToken;

let isTestDBReady = false;

// Connect to test database and create test user
test.before(async () => {
  await connectTestDB();

  isTestDBReady = true;

  await User.deleteOne({ email: TEST_EMAIL });

  const hashedPassword = await bcrypt.hash(TEST_PASSWORD, 12);

  await User.create({
    name: "Authentication Test User",
    email: TEST_EMAIL,
    password: hashedPassword,
    role: "admin",
    tokenVersion: 0,
  });
});

// Clean up test user and database connection
test.after(async () => {
  if (!isTestDBReady) return;

  try {
    await User.deleteOne({ email: TEST_EMAIL });
  } finally {
    await disconnectTestDB();
    isTestDBReady = false;
  }
});

// TEST 1: Successful login
test("Valid login should return JWT and user details", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: ` ${TEST_EMAIL.toUpperCase()} `,
      password: TEST_PASSWORD,
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);

  assert.ok(response.body.token);

  assert.equal(response.body.user.email, TEST_EMAIL);
  assert.equal(response.body.user.role, "admin");

  assert.equal(response.body.user.password, undefined);

  authToken = response.body.token;

  const decoded = jwt.verify(authToken, process.env.JWT_SECRET);

  assert.equal(decoded.role, "admin");
  assert.equal(decoded.tokenVersion, 0);

  assert.equal(decoded.id, response.body.user.id);
});

// TEST 2: Missing login credentials
test("Login should reject missing credentials", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({});

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "Valid email and password are required."
  );
});

// TEST 3: Invalid password
test("Login should reject incorrect password", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: TEST_EMAIL,
      password: "WrongPassword@123",
    });

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "Invalid email or password"
  );
});

// TEST 4: Unknown email
test("Login should reject unknown email", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "unknown.integration@example.com",
      password: TEST_PASSWORD,
    });

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "Invalid email or password"
  );
});

// TEST 5: Password exceeding bcrypt limit
test("Login should reject passwords exceeding 72 bytes", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: TEST_EMAIL,
      password: "A".repeat(73),
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "Invalid email or password"
  );
});


// TEST 5A: Empty email
test("Login should reject empty email", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: " ",
      password: TEST_PASSWORD,
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "Valid email and password are required."
  );
});

// TEST 5B: Empty password
test("Login should reject empty password", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: TEST_EMAIL,
      password: "",
    });

  assert.equal(response.status, 400);
});

// TEST 5C: Missing email
test("Login should reject missing email", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      password: TEST_PASSWORD,
    });

  assert.equal(response.status, 400);
});

// TEST 5D: Missing password
test("Login should reject missing password", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: TEST_EMAIL,
    });

  assert.equal(response.status, 400);
});

// TEST 5E: Invalid email data type
test("Login should reject non-string email", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: 12345,
      password: TEST_PASSWORD,
    });

  assert.equal(response.status, 400);
});

// TEST 5F: Invalid password data type
test("Login should reject non-string password", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: TEST_EMAIL,
      password: 12345,
    });

  assert.equal(response.status, 400);
});


// TEST 6: Missing authentication token
test("Change password should reject missing token", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .send({
      currentPassword: TEST_PASSWORD,
      newPassword: NEW_PASSWORD,
    });

  assert.equal(response.status, 401);
  assert.equal(
    response.body.message,
    "Access denied. Valid Bearer token required."
  );
});

// TEST 7: Malformed authentication token
test("Change password should reject malformed token", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", "Bearer invalid.token.value")
    .send({
      currentPassword: TEST_PASSWORD,
      newPassword: NEW_PASSWORD,
    });

  assert.equal(response.status, 401);
  assert.equal(
    response.body.message,
    "Invalid or expired token."
  );
});

// TEST 8: Expired authentication token
test("Change password should reject expired token", async () => {
  const expiredToken = jwt.sign(
    {
      id: "507f1f77bcf86cd799439011",
      role: "admin",
      tokenVersion: 0,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: -1,
      algorithm: "HS256",
    }
  );

  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${expiredToken}`)
    .send({
      currentPassword: TEST_PASSWORD,
      newPassword: NEW_PASSWORD,
    });

  assert.equal(response.status, 401);
  assert.equal(
    response.body.message,
    "Invalid or expired token."
  );
});

// TEST 9: Incorrect current password
test("Change password should reject incorrect current password", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${authToken}`)
    .send({
      currentPassword: "IncorrectPassword@123",
      newPassword: NEW_PASSWORD,
    });

  assert.equal(response.status, 401);
  assert.equal(
    response.body.message,
    "Current password is incorrect."
  );
});


// TEST 9A: Missing current password
test("Change password should reject missing current password", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${authToken}`)
    .send({
      newPassword: NEW_PASSWORD,
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "Current password and new password are required."
  );
});

// TEST 9B: Missing new password
test("Change password should reject missing new password", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${authToken}`)
    .send({
      currentPassword: TEST_PASSWORD,
    });

  assert.equal(response.status, 400);
});

// TEST 9C: New password shorter than 12 characters
test("Change password should reject short new password", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${authToken}`)
    .send({
      currentPassword: TEST_PASSWORD,
      newPassword: "Short123",
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "New password must contain at least 12 characters."
  );
});

// TEST 9D: New password exceeding 72 bytes
test("Change password should reject password exceeding 72 bytes", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${authToken}`)
    .send({
      currentPassword: TEST_PASSWORD,
      newPassword: "A".repeat(73),
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "New password must not exceed 72 bytes."
  );
});

// TEST 9E: Reusing current password
test("Change password should reject reused password", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${authToken}`)
    .send({
      currentPassword: TEST_PASSWORD,
      newPassword: TEST_PASSWORD,
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "New password must be different from the current password."
  );
});


// TEST 10: Successful password change
test("Change password should update password and tokenVersion", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${authToken}`)
    .send({
      currentPassword: TEST_PASSWORD,
      newPassword: NEW_PASSWORD,
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(
    response.body.message,
    "Password changed successfully."
  );

  const updatedUser = await User.findOne({
    email: TEST_EMAIL,
  }).select("+password");

  assert.equal(updatedUser.tokenVersion, 1);

  const isNewPasswordValid = await bcrypt.compare(
    NEW_PASSWORD,
    updatedUser.password
  );

  assert.equal(isNewPasswordValid, true);
});

// TEST 11: Old token invalidation
test("Old token should be rejected after password change", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${authToken}`)
    .send({
      currentPassword: NEW_PASSWORD,
      newPassword: "AnotherNewPassword@123",
    });

  assert.equal(response.status, 401);
  assert.equal(
    response.body.message,
    "Invalid or expired token."
  );
});

// TEST 12: Login with the new password
test("User should login successfully with the new password", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: TEST_EMAIL,
      password: NEW_PASSWORD,
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(response.body.token);
  assert.equal(response.body.user.email, TEST_EMAIL);
  assert.equal(response.body.user.role, "admin");

  // Store the newly generated token
  authToken = response.body.token;
});

test("Change password should reject non-string current password", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${authToken}`)
    .send({
      currentPassword: 12345,
      newPassword: NEW_PASSWORD,
    });

  assert.equal(response.status, 400);
});

test("Change password should reject non-string new password", async () => {
  const response = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${authToken}`)
    .send({
      currentPassword: TEST_PASSWORD,
      newPassword: 12345,
    });

  assert.equal(response.status, 400);
});