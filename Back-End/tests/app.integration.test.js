
const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

// Configure test environment before importing app.js
process.env.NODE_ENV = "test";
process.env.CLIENT_URL = "http://localhost:5173";
process.env.JWT_SECRET =
  "smart-student-manager-integration-test-secret";

const app = require("../app");

// TEST 1: Home route
test("GET / should return API running message", async () => {
  const response = await request(app).get("/");

  assert.equal(response.status, 200);
  assert.equal(
    response.text,
    "Smart Student Manager API is running..."
  );
});

// TEST 2: Unknown route
test("Unknown route should return 404", async () => {
  const response = await request(app).get("/invalid-route");

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Route not found");
});

// TEST 3: Helmet security headers
test("Response should contain Helmet security headers", async () => {
  const response = await request(app).get("/");

  assert.equal(response.headers["x-content-type-options"], "nosniff");
  assert.equal(response.headers["x-frame-options"], "SAMEORIGIN");
});

// TEST 4: Allowed frontend origin
test("CORS should allow configured frontend origin", async () => {
  const response = await request(app)
    .get("/")
    .set("Origin", "http://localhost:5173");

  assert.equal(response.status, 200);
  assert.equal(
    response.headers["access-control-allow-origin"],
    "http://localhost:5173"
  );
});

// TEST 5: Unapproved frontend origin
test("CORS should not allow an unapproved origin", async () => {
  const response = await request(app)
    .get("/")
    .set("Origin", "http://malicious-example.com");

  assert.equal(response.status, 200);
  assert.equal(
    response.headers["access-control-allow-origin"],
    undefined
  );
});

// TEST 6: Malformed JSON request
test("Malformed JSON should return 400", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .set("Content-Type", "application/json")
    .send('{"email": "test@example.com", "password": }');

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "Invalid JSON request body."
  );
});

// TEST 7: Oversized JSON request
test("Request body exceeding 10 KB should return 413", async () => {
  const largePayload = {
    data: "A".repeat(11 * 1024),
  };

  const response = await request(app)
    .post("/api/auth/login")
    .send(largePayload);

  assert.equal(response.status, 413);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "Request body is too large."
  );
});

// TEST 8: CORS preflight request
test("CORS should handle preflight OPTIONS requests", async () => {
  const response = await request(app)
    .options("/api/auth/login")
    .set("Origin", "http://localhost:5173")
    .set("Access-Control-Request-Method", "POST")
    .set("Access-Control-Request-Headers", "content-type,authorization");

  assert.equal(response.status, 204);
  assert.equal(
    response.headers["access-control-allow-origin"],
    "http://localhost:5173"
  );
  assert.ok(
    response.headers["access-control-allow-methods"].includes("POST")
  );
});

// TEST 9: Additional Helmet security headers
test("Response should contain additional Helmet security headers", async () => {
  const response = await request(app).get("/");

  assert.ok(response.headers["content-security-policy"]);
  assert.ok(response.headers["referrer-policy"]);
  assert.ok(response.headers["x-dns-prefetch-control"]);
  assert.ok(response.headers["x-download-options"]);
});