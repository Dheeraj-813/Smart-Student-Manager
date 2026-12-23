// import React from 'react'
import { useState } from "react";
import { addStudent } from "../Services/StudentService";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const courseSubjects = {
  MBA: [
    "Perspective Management",
    "Operations Management",
    "Marketing Management",
    "Business Communication",
    "Organizational Behaviour",
  ],

  MCA: [
    "Advanced Java",
    "Advanced DBMS",
    "Software Project Management",
    "Artificial Intelligence & Machine Learning (AI/ML)",
    "Information Security",
  ],

  MCOM: [
    "Strategic Management",
    "Corporate Finance",
    "Macro Economics",
    "Research Methodology for Business",
    "E-Commerce",
  ],

  MScIT: [
    "Soft Computing Technique",
    "Cloud Computing",
    "Data Center Technology",
    "Image Processing",
    "Research Methodology",
  ],

  MTech: [
    "Advanced Operating Systems",
    "Advanced Algorithms and Complexity",
    "Parallel Computing",
    "Network Design and Management",
    "Adaptive Business Intelligence",
  ],
};

const AddStudent = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [student, setStudent] = useState({
    name: "",
    age: "",
    course: "",
    subjects: [],
  });

  const handleChange = (e) => {
    setStudent((prevStudent) => ({
      ...prevStudent,
      [e.target.name]:
        e.target.name === "age"
          ? e.target.value === ""
            ? ""
            : Number(e.target.value)
          : e.target.value,
    }));
  };

  const handleSubjectMarksChange = (index, value) => {
    setStudent((prevStudent) => ({
      ...prevStudent,
      subjects: prevStudent.subjects.map((subject, subjectIndex) =>
        subjectIndex === index
          ? {
              ...subject,
              marks: value === "" ? "" : Number(value),
            }
          : subject,
      ),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError(""); // Clear previous error messages

    if (!student.name.trim()) {
      toast.error("Please enter a valid student name.");
      return;
    }

    if (
      student.age === "" ||
      !Number.isInteger(student.age) ||
      student.age < 18 ||
      student.age > 35
    ) {
      toast.error("Age must be a whole number between 18 and 35.");
      return;
    }

    if (student.subjects.length !== 5) {
      toast.error("Please select a course with five subjects.");
      return;
    }

    const invalidSubject = student.subjects.find(
      (subject) =>
        subject.marks === "" ||
        !Number.isInteger(subject.marks) ||
        subject.marks < 0 ||
        subject.marks > 100,
    );

    if (invalidSubject) {
      toast.error(
        `Please enter valid marks between 0 and 100 for ${invalidSubject.subjectName}.`,
      );
      return;
    }

    setLoading(true);

    try {
      const studentData = {
        ...student,
        name: student.name.trim(),
      };

      const response = await addStudent(studentData);

      setStudent({
        name: "",
        age: "",
        course: "",
        subjects: [],
      });

      toast.success(`Student ${response.data.name} added successfully!`);

      navigate("/dashboard/Student");
    } catch (error) {
      const errorMessage =
        error.userMessage ||
        error.response?.data?.message ||
        "An error occurred while adding the student.";

      setError(errorMessage);

      console.error("Error adding student:", error);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full p-6 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-6 text-[var(--color-primary-text)] text-center">
        Add Student
      </h1>

      <div className="w-full max-w-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-6 rounded-xl shadow-md transition-all duration-300 hover:shadow-xl hover:border-[var(--color-accent)]">
        <form className="mb-4" onSubmit={handleSubmit}>
          <label
            htmlFor="name"
            className="block mb-1 font-medium text-[var(--color-primary-text)]"
          >
            Student Name
          </label>

          <input
            id="name"
            type="text"
            placeholder="Student Name"
            name="name"
            className="w-full mb-4 p-2 bg-[var(--color-input)] text-[var(--color-primary-text)] border border-[var(--color-border)] rounded-md placeholder:text-[var(--color-secondary-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            onChange={handleChange}
            value={student.name}
            required
          />

          <label
            htmlFor="age"
            className="block mb-1 font-medium text-[var(--color-primary-text)]"
          >
            Age
          </label>

          <input
            id="age"
            type="number"
            placeholder="Age"
            name="age"
            min="18"
            max="35"
            step="1"
            className="w-full mb-4 p-2 bg-[var(--color-input)] text-[var(--color-primary-text)] border border-[var(--color-border)] rounded-md placeholder:text-[var(--color-secondary-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            onChange={handleChange}
            value={student.age}
            required
          />

          <label
            htmlFor="course"
            className="block mb-1 font-medium text-[var(--color-primary-text)]"
          >
            Course
          </label>

          <select
            id="course"
            name="course"
            className="w-full mb-4 p-2 bg-[var(--color-input)] text-[var(--color-primary-text)] border border-[var(--color-border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            value={student.course}
            onChange={(e) => {
              const selectedCourse = e.target.value;

              setStudent((prevStudent) => ({
                ...prevStudent,
                course: selectedCourse,
                subjects: (courseSubjects[selectedCourse] || []).map(
                  (subjectName) => ({
                    subjectName,
                    marks: "",
                  }),
                ),
              }));
            }}
            required
          >
            <option value="">Select Course</option>
            <option value="MBA">MBA</option>
            <option value="MCA">MCA</option>
            <option value="MCOM">MCOM</option>
            <option value="MScIT">MScIT</option>
            <option value="MTech">MTech</option>
          </select>

          {student.subjects.length > 0 && (
            <div className="mb-4">
              <h2 className="text-lg font-semibold mb-3 text-[var(--color-primary-text)]">
                Subject Marks
              </h2>

              {student.subjects.map((subject, index) => (
                <div key={subject.subjectName} className="mb-4">
                  <label
                    htmlFor={`subject-${index}`}
                    className="block mb-1 font-medium text-[var(--color-primary-text)]"
                  >
                    {subject.subjectName}
                  </label>

                  <input
                    id={`subject-${index}`}
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    placeholder="Enter marks (0–100)"
                    className="w-full p-2 bg-[var(--color-input)] text-[var(--color-primary-text)] border border-[var(--color-border)] rounded-md placeholder:text-[var(--color-secondary-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                    value={subject.marks}
                    onChange={(e) =>
                      handleSubjectMarksChange(index, e.target.value)
                    }
                    required
                  />
                </div>
              ))}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          )}

          <div className="flex justify-center mt-4">
            <button
              type="submit"
              className={`px-6 py-2 rounded-md text-white transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)]"
              }`}
              disabled={loading}
            >
              {loading ? "Adding..." : "Add Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStudent;
