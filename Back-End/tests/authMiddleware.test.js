const { test } = require("node:test");
const assert = require("node:assert/strict");

const authMiddleware = require("../middlewares/authMiddleware");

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

// Helper to run middleware
const runMiddleware = async (authorizationHeader) => {
  const req = {
    header: () => authorizationHeader,
  };

  const res = createMockResponse();
  let nextCalled = false;

  await authMiddleware(req, res, () => {
    nextCalled = true;
  });

  return { req, res, nextCalled };
};

const TEST_SECRET = "automated_test_secret_12345678901234567890";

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

// Test 1: Missing Authorization header
test("Missing Authorization header should return 401", async () => {
  const result = await runMiddleware(undefined);

  assert.equal(result.res.statusCode, 401);
  assert.equal(result.nextCalled, false);
});

// Test 2: Invalid Authorization scheme
test("Authorization header without Bearer should return 401", async () => {
  const result = await runMiddleware("Basic abc123");

  assert.equal(result.res.statusCode, 401);
  assert.equal(result.nextCalled, false);
});

// Test 3: Empty Bearer token
test("Empty Bearer token should return 401", async () => {
  const result = await runMiddleware("Bearer ");

  assert.equal(result.res.statusCode, 401);
  assert.equal(result.nextCalled, false);
});

// Test 4: Malformed JWT
test("Malformed JWT should return 401", async (t) => {
  setTestSecret(t);
  const originalSecret = process.env.JWT_SECRET;

  try {
    process.env.JWT_SECRET = "test_secret_123456789012345678901234";

    const result = await runMiddleware("Bearer invalid.jwt.token");

    assert.equal(result.res.statusCode, 401);
    assert.equal(result.nextCalled, false);
  } finally {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  }
});

// Test 5: JWT signed with wrong secret
test("JWT signed with wrong secret should return 401", async (t) => {
  setTestSecret(t);
  const jwt = require("jsonwebtoken");
  const originalSecret = process.env.JWT_SECRET;

  try {
    process.env.JWT_SECRET = "test_secret_123456789012345678901234";

    const token = jwt.sign(
      { id: "507f1f77bcf86cd799439011" },
      "different_secret_123456789012345678",
    );

    const result = await runMiddleware(`Bearer ${token}`);

    assert.equal(result.res.statusCode, 401);
    assert.equal(result.nextCalled, false);
  } finally {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  }
});

// Test 6: Missing JWT_SECRET
test("Missing JWT_SECRET should return 500", async () => {
  const originalSecret = process.env.JWT_SECRET;

  try {
    delete process.env.JWT_SECRET;

    const result = await runMiddleware("Bearer some.token.value");

    assert.equal(result.res.statusCode, 500);
    assert.equal(result.nextCalled, false);
  } finally {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  }
});

// Test 7: JWT_SECRET shorter than 32 bytes
test("Short JWT_SECRET should return 500", async () => {
  const originalSecret = process.env.JWT_SECRET;

  try {
    process.env.JWT_SECRET = "short_secret";

    const result = await runMiddleware("Bearer some.token.value");

    assert.equal(result.res.statusCode, 500);
    assert.equal(result.nextCalled, false);
  } finally {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  }
});
