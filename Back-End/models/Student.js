
const mongoose = require("mongoose");
const courseSubjects = require("../config/courseSubjects");

const subjectSchema = new mongoose.Schema(
  {
    subjectName: {
      type: String,
      required: true,
      trim: true,
    },
    marks: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      validate: {
        validator: Number.isInteger,
        message: "Subject marks must be an integer.",
      },
      default: 0,
    },
  },
  {
    _id: false,
    strict: "throw",
  }
);

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    age: {
      type: Number,
      required: true,
      min: 18,
      max: 35,
      validate: {
        validator: Number.isInteger,
        message: "Age must be an integer.",
      },
    },

    course: {
      type: String,
      required: true,
      enum: Object.keys(courseSubjects),
    },

    marks: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      validate: {
        validator: function (value) {
          if (!Array.isArray(this.subjects) || this.subjects.length !== 5) {
            return false;
          }

          const totalMarks = this.subjects.reduce(
            (total, subject) => total + subject.marks,
            0
          );

          const expectedAverage = totalMarks / 5;

          return (
            Number.isFinite(value) &&
            Math.abs(value - expectedAverage) < 0.000001
          );
        },
        message: "Average marks must match the five subject marks.",
      },
    },

    subjects: {
      type: [subjectSchema],
      required: true,
      validate: {
        validator: function (subjects) {
          const expectedSubjects = Object.hasOwn(courseSubjects, this.course)
            ? courseSubjects[this.course]
            : null;

          if (
            !expectedSubjects ||
            !Array.isArray(subjects) ||
            subjects.length !== 5
          ) {
            return false;
          }

          const actualNames = subjects.map(
            (subject) => subject.subjectName
          );

          if (new Set(actualNames).size !== 5) {
            return false;
          }

          return (
            expectedSubjects.length === 5 &&
            expectedSubjects.every((subjectName) =>
              actualNames.includes(subjectName)
            )
          );
        },
        message:
          "A student must have exactly five unique subjects assigned to their course.",
      },
    },
  },
  {
    timestamps: true,
    strict: "throw",
  }
);

module.exports = mongoose.model("Student", studentSchema);
