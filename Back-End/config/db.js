const mongoose = require("mongoose");

const connectDB = async () => {
  // STEP 1: Validate MongoDB connection string
  const mongoURI = process.env.MONGO_URI?.trim();

  if (!mongoURI) {
    throw new Error(
      "MONGO_URI is not defined in environment variables."
    );
  }

  try {
    // STEP 2: Connect to MongoDB
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB Connected Successfully");

    return mongoose.connection;

  } catch (error) {
    console.error(
      "MongoDB Connection Failed:",
      error.message
    );

    throw error;
  }
};

module.exports = connectDB;