const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI?.trim();

  // Validate MongoDB URI
  if (!mongoURI) {
    throw new Error("MONGO_URI is not defined in environment variables.");
  }

  // Validate MongoDB URI protocol
  if (
    !mongoURI.startsWith("mongodb://") &&
    !mongoURI.startsWith("mongodb+srv://")
  ) {
    throw new Error("MONGO_URI must use a valid MongoDB protocol.");
  }

  try {
    await mongoose.connect(mongoURI, {
      dbName: "smart-student-manager",
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB Connected Successfully");

    return mongoose.connection;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

module.exports = connectDB;
