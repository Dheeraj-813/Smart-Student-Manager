const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const studentRoutes = require("./routes/StudentRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// STEP 1: Helmet Security Headers
app.use(helmet());

// STEP 2: CORS Configuration

// Validate frontend URL
const allowedOrigin = process.env.CLIENT_URL?.trim();

if (!allowedOrigin) {
  throw new Error("CLIENT_URL is not defined in environment variables.");
}

try {
  const parsedUrl = new URL(allowedOrigin);

  if (
    !["http:", "https:"].includes(parsedUrl.protocol) ||
    parsedUrl.origin !== allowedOrigin
  ) {
    throw new Error();
  }
} catch {
  throw new Error(
    "CLIENT_URL must be a valid HTTP or HTTPS origin without a trailing slash or path.",
  );
}

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin header (e.g. Postman)
      if (!origin || origin === allowedOrigin) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// STEP 3: JSON Body Parser
app.use(express.json({ limit: "10kb" }));

// STEP 4: Home Route
app.get("/", (req, res) => {
  res.send("Smart Student Manager API is running...");
});

// STEP 5: API Routes
app.use("/api/students", studentRoutes);
app.use("/api/auth", authRoutes);

// STEP 6: 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// STEP 7: Global Error Handling Middleware
app.use((err, req, res, next) => {
  // Malformed JSON
  if (
    err.type === "entity.parse.failed" ||
    (err instanceof SyntaxError && err.status === 400 && "body" in err)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body.",
    });
  }

  // Oversized request body
  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large.",
    });
  }

  // Internal server logging
  console.error("Application Error:", {
    name: err.name,
    method: req.method,
    path: req.path,
  });

  // Generic error response
  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

module.exports = app;
