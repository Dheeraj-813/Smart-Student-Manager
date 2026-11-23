require("dotenv").config({
  path: require("path").resolve(__dirname, ".env"),
});

const mongoose = require("mongoose");

const app = require("./app");
const connectDB = require("./config/db");

// STEP 1: Configure PORT
const portValue = process.env.PORT?.trim();
const PORT = portValue ? Number(portValue) : 5000;

let server;
let isShuttingDown = false;

// STEP 2: Start Express server
const startServer = async () => {
  try {
    // Validate port
    if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
      throw new Error("Invalid PORT configuration.");
    }

    // Connect to MongoDB before starting Express
    await connectDB();

    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    server.on("error", (error) => {
      console.error("HTTP server error:", error.message);
      shutdown("HTTP server error");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

// STEP 3: Graceful shutdown
const shutdown = (signal) => {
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
      process.exit(0);
    } catch (error) {
      console.error("Database shutdown error:", error.message);

      clearTimeout(forceExitTimer);
      process.exit(1);
    }
  };

  // If HTTP server has not started
  if (!server) {
    closeDatabase();
    return;
  }

  // Close HTTP server first
  server.close((error) => {
    if (error) {
      console.error("Error closing HTTP server:", error.message);
    }

    closeDatabase();
  });
};

// STEP 4: Handle shutdown signals
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// STEP 5: Start application
startServer();
