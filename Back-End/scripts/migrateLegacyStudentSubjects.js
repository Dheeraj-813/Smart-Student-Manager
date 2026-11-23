require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const Student = require("../models/Student");
const courseSubjects = require("../config/courseSubjects");

const connectDB = require("../config/db");

const legacyFilter = {
  $or: [
    { subjects: { $exists: false } },
    { subjects: null },
    { subjects: { $size: 0 } },
  ],
};

const migrateLegacyStudentSubjects = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not configured.");
    }

    await connectDB();

    console.log("MongoDB Connected Successfully");

    // Find legacy student records
    const students = await Student.find(legacyFilter).select(
      "_id name course marks subjects",
    );

    console.log(`\nLegacy records found: ${students.length}`);

    // Safety check: expected number of records
    if (students.length !== 11) {
      throw new Error(
        `Expected 11 legacy records, but found ${students.length}. Migration stopped.`,
      );
    }

    const operations = [];

    for (const student of students) {
      const expectedSubjects = courseSubjects[student.course];

      if (!expectedSubjects || expectedSubjects.length !== 5) {
        throw new Error(`Invalid course configuration for ${student.name}.`);
      }

      const newSubjects = expectedSubjects.map((subjectName) => ({
        subjectName,
        marks: 0,
      }));

      console.log(
        `${student.name} | ${student.course} | Old marks: ${student.marks} | New marks: 0`,
      );

      operations.push({
        updateOne: {
          filter: {
            _id: student._id,
            $or: [
              { subjects: { $exists: false } },
              { subjects: null },
              { subjects: { $size: 0 } },
            ],
          },
          update: {
            $set: {
              subjects: newSubjects,
              marks: 0,
            },
          },
        },
      });
    }

    // Default mode is DRY RUN
    if (process.env.RUN_MIGRATION !== "true") {
      console.log("\nDRY RUN COMPLETED.");
      console.log("No MongoDB records were modified.");
      console.log("Set RUN_MIGRATION=true only when ready to execute.");
      return;
    }

    // Execute migration
    const result = await Student.bulkWrite(operations, {
      ordered: true,
    });

    console.log("\nMIGRATION COMPLETED.");
    console.log(`Matched records: ${result.matchedCount}`);
    console.log(`Modified records: ${result.modifiedCount}`);

    if (result.matchedCount !== 11 || result.modifiedCount !== 11) {
      throw new Error("Migration count mismatch. Verify the affected records.");
    }
  } catch (error) {
    console.error("\nMigration Error:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      try {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
      } catch (error) {
        console.error("MongoDB disconnection failed:", error.message);
        process.exitCode = 1;
      }
    }
  }
};

migrateLegacyStudentSubjects();
