const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

// STEP 1: Load backend .env
dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

// STEP 2: Define expected test database name
const EXPECTED_TEST_DB = "smart-student-manager-test";

let isTestDBConnected = false;

// STEP 3: Validate test database URI
const getTestMongoURI = () => {
  const testMongoURI = process.env.TEST_MONGO_URI?.trim();
  const productionMongoURI = process.env.MONGO_URI?.trim();

  // Check test URI exists
  if (!testMongoURI) {
    throw new Error("TEST_MONGO_URI is not defined in environment variables.");
  }

  // Reject identical production URI
  if (productionMongoURI && testMongoURI === productionMongoURI) {
    throw new Error("Test database URI cannot match production MONGO_URI.");
  }

  // Validate test URI format
  let parsedURI;

  try {
    parsedURI = new URL(testMongoURI);
  } catch {
    throw new Error("Invalid TEST_MONGO_URI format.");
  }

  // Validate MongoDB protocol and hostname
  // Validate MongoDB protocol
  if (!["mongodb:", "mongodb+srv:"].includes(parsedURI.protocol)) {
    throw new Error("TEST_MONGO_URI must use a valid MongoDB protocol.");
  }

  // Validate hostname
  if (!parsedURI.hostname) {
    throw new Error(
      "TEST_MONGO_URI must be a valid MongoDB connection string.",
    );
  }

  // Extract test database name
  const databaseName = parsedURI.pathname.replace(/^\/+/, "");

  // Verify exact test database name
  if (databaseName !== EXPECTED_TEST_DB) {
    throw new Error(`TEST_MONGO_URI must use ${EXPECTED_TEST_DB} database.`);
  }

  // Reject production database name
  if (databaseName === "smart-student-manager") {
    throw new Error("Integration tests cannot use the production database.");
  }

  // Compare production database name
  if (productionMongoURI) {
    let parsedProductionURI;

    try {
      parsedProductionURI = new URL(productionMongoURI);
    } catch {
      throw new Error("Invalid production MONGO_URI format.");
    }

    // Validate production URI protocol and hostname
    if (
      !["mongodb:", "mongodb+srv:"].includes(parsedProductionURI.protocol) ||
      !parsedProductionURI.hostname
    ) {
      throw new Error("Invalid production MONGO_URI format.");
    }

    const productionDatabaseName = parsedProductionURI.pathname.replace(
      /^\/+/,
      "",
    );

    if (productionDatabaseName === EXPECTED_TEST_DB) {
      throw new Error(
        "Test database cannot be the same as the production database.",
      );
    }
  }

  return testMongoURI;
};

// STEP 4: Connect to test database
const connectTestDB = async () => {
  // Prevent duplicate or unrelated active connections
  if (mongoose.connection.readyState !== 0) {
    throw new Error("Mongoose connection is already active.");
  }

  const testMongoURI = getTestMongoURI();

  try {
    await mongoose.connect(testMongoURI, {
      serverSelectionTimeoutMS: 10000,
    });

    // Verify actual connected database
    if (mongoose.connection.name !== EXPECTED_TEST_DB) {
      throw new Error(
        "Connected database does not match expected test database.",
      );
    }

    // Mark connection as owned by this module
    isTestDBConnected = true;

    console.log("Test MongoDB Connected Successfully");

    return mongoose.connection;
  } catch (error) {
    // Clean up failed test database connection
    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    } catch (cleanupError) {
      console.error("Test database cleanup failed:", cleanupError.message);
    }

    isTestDBConnected = false;

    throw error;
  }
};

// STEP 5: Disconnect test database
const disconnectTestDB = async () => {
  // Disconnect only if this module established the connection
  if (isTestDBConnected) {
    try {
      await mongoose.disconnect();

      console.log("Test MongoDB Connection Closed");
    } finally {
      isTestDBConnected = false;
    }
  }
};

// STEP 6: Export database utilities
module.exports = {
  EXPECTED_TEST_DB,
  getTestMongoURI,
  connectTestDB,
  disconnectTestDB,
};
