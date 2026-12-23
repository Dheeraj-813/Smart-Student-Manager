
const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const {
  connectTestDB,
  disconnectTestDB,
} = require("./testDatabase");

// Explicitly test the production login limit.
process.env.AUTH_LOGIN_LIMIT = "5";
process.env.CLIENT_URL ||= "http://localhost:5173";

const app = require("../app");

test.before(async () => {
  await connectTestDB();
});

test.after(async () => {
  await disconnectTestDB();
});

test("Login should allow five attempts and block the sixth attempt", async () => {
  const loginAttempts = [];

  for (let i = 1; i <= 6; i++) {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "rate-limit-test@example.com",
        password: "IncorrectPassword@123",
      });

    loginAttempts.push(response.status);
  }

  // First five attempts should reach the login controller.
  assert.deepEqual(
    loginAttempts.slice(0, 5),
    [401, 401, 401, 401, 401]
  );

  // Sixth attempt should be blocked by the rate limiter.
  assert.equal(loginAttempts[5], 429);
});
