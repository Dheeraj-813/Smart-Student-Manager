
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  EXPECTED_TEST_DB,
  getTestMongoURI,
} = require("./testDatabase");

// Save original environment variables
const originalTestURI = process.env.TEST_MONGO_URI;
const originalProductionURI = process.env.MONGO_URI;

const validTestURI =
  "mongodb://127.0.0.1:27017/smart-student-manager-test";

const restoreEnvironment = () => {
  if (originalTestURI === undefined) {
    delete process.env.TEST_MONGO_URI;
  } else {
    process.env.TEST_MONGO_URI = originalTestURI;
  }

  if (originalProductionURI === undefined) {
    delete process.env.MONGO_URI;
  } else {
    process.env.MONGO_URI = originalProductionURI;
  }
};

// TEST 1: Expected database name
test("Expected test database name should be correct", () => {
  assert.equal(
    EXPECTED_TEST_DB,
    "smart-student-manager-test"
  );
});

// TEST 2: Missing TEST_MONGO_URI
test("Should reject missing TEST_MONGO_URI", () => {
  process.env.TEST_MONGO_URI = "";

  assert.throws(
    () => getTestMongoURI(),
    /TEST_MONGO_URI is not defined/
  );
});

// TEST 3: Invalid MongoDB URI
test("Should reject invalid MongoDB URI", () => {
  process.env.TEST_MONGO_URI = "invalid-uri";

  assert.throws(
    () => getTestMongoURI(),
    /Invalid TEST_MONGO_URI/
  );
});

// TEST 4: Incorrect database name
test("Should reject incorrect database name", () => {
  process.env.TEST_MONGO_URI =
    "mongodb://127.0.0.1:27017/smart-student-manager";

  assert.throws(
    () => getTestMongoURI(),
    /must use smart-student-manager-test/
  );
});

// TEST 5: Production URI reuse
test("Should reject production URI", () => {
  process.env.MONGO_URI = validTestURI;
  process.env.TEST_MONGO_URI = validTestURI;

  assert.throws(
    () => getTestMongoURI(),
    /cannot match production MONGO_URI/
  );
});

// TEST 6: Valid test database URI
test("Should accept valid test database URI", () => {
  process.env.MONGO_URI =
    "mongodb://127.0.0.1:27017/smart-student-manager";

  process.env.TEST_MONGO_URI = validTestURI;

  assert.equal(
    getTestMongoURI(),
    validTestURI
  );
});

// TEST 7: Unsupported MongoDB URI protocol
test("Should reject unsupported MongoDB URI protocol", () => {
  process.env.TEST_MONGO_URI =
    "https://127.0.0.1:27017/smart-student-manager-test";

  assert.throws(
    () => getTestMongoURI(),
    /must use a valid MongoDB protocol/
  );
});

// Restore environment after tests
test.after(restoreEnvironment);