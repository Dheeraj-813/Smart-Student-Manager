require("dotenv").config({
  path: require("path").resolve(__dirname, ".env"),
});

const mongoose = require("mongoose");

let app;
const connectDB = require("./config/db");

// STEP 1: Configure PORT
const portValue = process.env.PORT?.trim();
const PORT = portValue ? Number(portValue) : 5000;

let server;
let isShuttingDown = false;
let startupPromise;

// STEP 2: Start Express server
const startServer = async () => {
  try {
    // Validate port
    if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
      throw new Error("Invalid PORT configuration.");
    }

    // Validate JWT_SECRET
    const jwtSecret = process.env.JWT_SECRET;

    if (
      typeof jwtSecret !== "string" ||
      !jwtSecret.trim() ||
      Buffer.byteLength(jwtSecret, "utf8") < 32
    ) {
      throw new Error("JWT_SECRET must be defined and at least 32 bytes long.");
    }

    app = require("./app");

    // Connect to MongoDB before starting Express
    await connectDB();

    // Prevent server startup if shutdown was requested
    if (isShuttingDown) {
      return;
    }

    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    server.on("error", (error) => {
      console.error("HTTP server error:", error.message);
      shutdown("HTTP server error", 1);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);

    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    } catch (disconnectError) {
      console.error("MongoDB cleanup failed:", disconnectError.message);
    }

    process.exit(1);
  }
};

// STEP 3: Graceful shutdown
const shutdown = (signal, exitCode = 0) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down server...`);

  // Fallback if shutdown takes too long
  const forceExitTimer = setTimeout(() => {
    console.error("Shutdown timeout. Forcing process exit.");
    process.exit(1);
  }, 10000);

  forceExitTimer.unref();

  // Close MongoDB connection
  const closeDatabase = async () => {
    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
      }

      console.log("MongoDB connection closed.");

      clearTimeout(forceExitTimer);
      process.exit(exitCode);
    } catch (error) {
      console.error("Database shutdown error:", error.message);

      clearTimeout(forceExitTimer);
      process.exit(1);
    }
  };

  // If HTTP server has not started
  if (!server) {
    if (startupPromise) {
      startupPromise.then(closeDatabase, closeDatabase);
      return;
    }

    closeDatabase();
    return;
  }

  // Close HTTP server first
  server.close((error) => {
    if (error) {
      console.error("Error closing HTTP server:", error.message);
      exitCode = 1;
    }

    closeDatabase();
  });
};

// STEP 4: Handle shutdown signals
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// STEP 5: Start application
startupPromise = startServer();
