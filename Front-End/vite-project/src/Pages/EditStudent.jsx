import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { updateStudent, getStudentById } from "../Services/StudentService";
import { toast } from "react-toastify";

// Course and subject configuration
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

const EditStudent = () => {
  const { id: studentId } = useParams();

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [fetchLoading, setFetchLoading] = useState(true);

  const [error, setError] = useState("");

  const [fetchError, setFetchError] = useState("");

  const [updatedStudent, setUpdatedStudent] = useState({
    name: "",
    age: "",
    course: "",
    subjects: [],
  });

  // Fetch existing student details
  useEffect(() => {
    let isMounted = true;

    const fetchStudent = async () => {
      try {
        const response = await getStudentById(studentId);

        if (!isMounted) return;

        if (!response?.success || !response?.data) {
          throw new Error("Student details not found.");
        }

        const studentData = response.data;

        const expectedSubjects = courseSubjects[studentData.course] || [];

        const existingSubjects = Array.isArray(studentData.subjects)
          ? studentData.subjects
          : [];

        // Check whether existing subjects match the selected course
        const subjectsMatch =
          expectedSubjects.length === existingSubjects.length &&
          expectedSubjects.every(
            (subjectName, index) =>
              subjectName === existingSubjects[index]?.subjectName,
          );

        // Preserve existing marks when subjects match.
        // Otherwise initialize the course subjects with blank marks.
        const subjects = expectedSubjects.map((subjectName, index) => ({
          subjectName,
          marks: subjectsMatch ? existingSubjects[index].marks : "",
        }));

        setUpdatedStudent({
          name: studentData.name || "",
          age: studentData.age ?? "",
          course: studentData.course || "",
          subjects,
        });
      } catch (error) {
        console.error("Error fetching student:", error);

        if (isMounted) {
          const errorMessage =
            error.userMessage ||
            error.response?.data?.message ||
            error.message ||
            "Failed to load student details.";

          setFetchError(errorMessage);

          toast.error("Unable to load student details.");
        }
      } finally {
        if (isMounted) {
          setFetchLoading(false);
        }
      }
    };

    if (studentId) {
      fetchStudent();
    }

    return () => {
      isMounted = false;
    };
  }, [studentId]);

  // Handle name, age and other input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setUpdatedStudent((prev) => ({
      ...prev,
      [name]: name === "age" ? (value === "" ? "" : Number(value)) : value,
    }));
  };

  // Handle course selection
  const handleCourseChange = (e) => {
    const selectedCourse = e.target.value;

    setUpdatedStudent((prevStudent) => {
      if (prevStudent.course === selectedCourse) {
        return prevStudent;
      }

      return {
        ...prevStudent,

        course: selectedCourse,

        subjects: selectedCourse
          ? (courseSubjects[selectedCourse] || []).map((subjectName) => ({
              subjectName,
              marks: "",
            }))
          : [],
      };
    });
  };

  // Handle subject marks changes
  const handleSubjectMarksChange = (index, value) => {
    setUpdatedStudent((prevStudent) => ({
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

  // Calculate total and percentage for display
  const totalMarks = updatedStudent.subjects.reduce(
    (total, subject) =>
      total + (Number.isFinite(subject.marks) ? subject.marks : 0),
    0,
  );

  const allMarksEntered =
    updatedStudent.subjects.length === 5 &&
    updatedStudent.subjects.every(
      (subject) =>
        subject.marks !== "" &&
        Number.isInteger(subject.marks) &&
        subject.marks >= 0 &&
        subject.marks <= 100,
    );

  const percentage = allMarksEntered ? totalMarks / 5 : 0;

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (!updatedStudent.name.trim()) {
      toast.error("Please enter a valid student name.");
      return;
    }

    if (
      updatedStudent.age === "" ||
      !Number.isInteger(updatedStudent.age) ||
      updatedStudent.age < 18 ||
      updatedStudent.age > 35
    ) {
      toast.error("Age must be a whole number between 18 and 35.");
      return;
    }

    if (updatedStudent.subjects.length !== 5) {
      toast.error("Please select a course with five subjects.");
      return;
    }

    const invalidSubject = updatedStudent.subjects.find(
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
        ...updatedStudent,
        name: updatedStudent.name.trim(),
      };

      // Backend calculates overall marks from subjects
      await updateStudent(studentId, studentData);

      toast.success("Student updated successfully!");

      navigate("/dashboard/Student");
    } catch (error) {
      const errorMessage =
        error.userMessage ||
        error.response?.data?.message ||
        error.message ||
        "An error occurred while updating the student.";

      setError(errorMessage);

      console.error("Error editing student:", error);

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Handle missing student ID
  if (!studentId) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-600 dark:text-red-400">Student ID is missing.</p>
      </div>
    );
  }

  // Show loading while fetching student details
  if (fetchLoading) {
    return (
      <div className="p-6">
        <p className="text-[var(--color-secondary-text)]">
          Loading student details...
        </p>
      </div>
    );
  }

  // Show error if fetching student details failed
  if (fetchError) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-600 dark:text-red-400">{fetchError}</p>
      </div>
    );
  }

  return (
    <div className="min-h-full p-6 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-6 text-[var(--color-primary-text)] text-center">
        Edit Student
      </h1>

      <div className="w-full max-w-lg bg-[var(--color-surface)] border border-[var(--color-border)] p-6 rounded-xl shadow-md transition-all duration-300 hover:shadow-xl hover:border-[var(--color-accent)]">
        <form className="mb-4" onSubmit={handleSubmit}>
          {/* Student Name */}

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
            value={updatedStudent.name}
            required
          />

          {/* Student Age */}

          <label
            htmlFor="age"
            className="block mb-1 font-medium text-[var(--color-primary-text)]"
          >
            Student Age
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
            value={updatedStudent.age}
            required
          />

          {/* Course Dropdown */}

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
            value={updatedStudent.course}
            onChange={handleCourseChange}
            required
          >
            <option value="">Select Course</option>
            <option value="MBA">MBA</option>
            <option value="MCA">MCA</option>
            <option value="MCOM">MCOM</option>
            <option value="MScIT">MScIT</option>
            <option value="MTech">MTech</option>
          </select>

          {/* Subject Marks */}
          {updatedStudent.subjects.length > 0 && (
            <div className="mb-4">
              <h2 className="text-lg font-semibold mb-3 text-[var(--color-primary-text)]">
                Subject Marks
              </h2>

              {updatedStudent.subjects.map((subject, index) => (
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

              {/* Total and Percentage */}
              <div className="bg-[var(--color-background)] border border-[var(--color-border)] p-3 rounded-lg mb-4">
                <p className="font-semibold text-[var(--color-primary-text)]">
                  Total Marks: {totalMarks} / 500
                </p>

                <p className="font-semibold text-[var(--color-primary-text)]">
                  Percentage:{" "}
                  {allMarksEntered
                    ? `${percentage.toFixed(2)}%`
                    : "Complete all subject marks"}
                </p>
              </div>
            </div>
          )}

          {/* Update Error Message */}
          {error && (
            <p className="text-red-600 dark:text-red-400 mb-4" role="alert">
              {error}
            </p>
          )}

          {/* Update Button */}
          <div className="flex justify-center mt-4">
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-2 rounded-md text-white transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)]"
              }`}
            >
              {loading ? "Updating..." : "Update Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditStudent;
