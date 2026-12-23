import { Fragment, useState, useEffect } from "react";
import { getAllStudents, deleteStudent } from "../Services/StudentService";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../Context/AuthContext";
import { tableCardClasses } from "../Utils/cardStyles";

const Student = () => {
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedStudentId, setExpandedStudentId] = useState(null);
  const [deletingStudentId, setDeletingStudentId] = useState(null);

  const { user } = useAuth();
  const role = user?.role?.toLowerCase();

  const studentsPerPage = 5;

  // Handle search input
  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  // Apply search and reset pagination
  const handleSearchClick = () => {
    setSearchQuery(search);
    setCurrentPage(1);
  };

  // Filter students by name
  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Pagination calculations
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

  // Calculate a safe page without updating state inside an effect
  const safeCurrentPage = Math.min(currentPage, Math.max(totalPages, 1));

  const indexOfLastStudent = safeCurrentPage * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;

  const currentStudents = filteredStudents.slice(
    indexOfFirstStudent,
    indexOfLastStudent,
  );

  // Delete student
  const handleDelete = async (id) => {
    if (deletingStudentId !== null) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?",
    );

    if (!confirmDelete) return;

    try {
      setDeletingStudentId(id);

      await deleteStudent(id);

      setStudents((prevStudents) =>
        prevStudents.filter((student) => student._id !== id),
      );

      // Close expanded details if the deleted student was expanded
      setExpandedStudentId((prevId) => (prevId === id ? null : prevId));

      toast.success("Student deleted successfully!");
    } catch (error) {
      console.error("Failed to delete student:", error);

      toast.error(
        error.userMessage || "Failed to delete student. Please try again.",
      );
    } finally {
      setDeletingStudentId(null);
    }
  };

  // Fetch students from backend
  useEffect(() => {
    let isMounted = true;

    const fetchStudents = async () => {
      try {
        setLoading(true);

        const response = await getAllStudents();

        if (!isMounted) return;

        if (response.success && Array.isArray(response.data)) {
          setStudents(response.data);
        } else {
          setError("Unable to load students.");
        }
      } catch (error) {
        if (!isMounted) return;

        console.error("Error fetching students:", error);

        setError(error.userMessage || "Something went wrong.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchStudents();

    return () => {
      isMounted = false;
    };
  }, []);

  // Calculate student grade
  const getGrade = (average) => {
    if (average >= 90) return "A+";
    if (average >= 80) return "A";
    if (average >= 70) return "B+";
    if (average >= 60) return "B";
    if (average >= 50) return "C";
    if (average >= 35) return "D";
    return "F";
  };

  // Calculate student results
  const getStudentResults = (student) => {
    const subjects = Array.isArray(student.subjects) ? student.subjects : [];

    const totalMarks = subjects.reduce(
      (total, subject) => total + Number(subject.marks || 0),
      0,
    );

    const average = subjects.length === 5 ? totalMarks / 5 : 0;

    const passed =
      subjects.length === 5 &&
      subjects.every((subject) => Number(subject.marks) >= 35);

    return {
      totalMarks,
      average,
      grade: getGrade(average),
      result: passed ? "Pass" : "Fail",
    };
  };

  // Loading state
  if (loading) {
    return (
      <h2 className="text-center mt-10 text-[var(--color-primary-text)]">
        Loading students...
      </h2>
    );
  }

  // Error state
  if (error) {
    return (
      <h2 className="text-center mt-10 text-red-600 dark:text-red-400">
        {error}
      </h2>
    );
  }

  return (
    <div className="p-6">
      {/* Heading */}
      <h1 className="text-3xl font-bold text-[var(--color-primary-text)] mb-6">
        Student List
      </h1>

      {/* Search */}
      <div
        className={`${tableCardClasses} flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 mb-6`}
      >
        <input
          type="text"
          placeholder="Search students..."
          onChange={handleSearch}
          value={search}
          className="flex-1 h-[45px] px-3 bg-[var(--color-input)] text-[var(--color-primary-text)] border border-[var(--color-border)] rounded-md placeholder:text-[var(--color-secondary-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
          aria-label="Search students by name"
        />

        <button
          type="button"
          onClick={handleSearchClick}
          className="h-[45px] px-6 bg-[var(--color-accent)] text-white rounded-md hover:bg-[var(--color-accent-hover)] transition"
        >
          Search
        </button>
      </div>

      {/* Student Table */}
      <div className={`${tableCardClasses} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="min-w-[650px] w-full text-[var(--color-primary-text)] text-center">
            <thead className="bg-[var(--color-background)]">
              <tr>
                <th className="py-3 px-4 border-b border-[var(--color-border)] font-semibold">
                  Name
                </th>
                <th className="py-3 px-4 border-b border-[var(--color-border)] font-semibold">
                  Age
                </th>
                <th className="py-3 px-4 border-b border-[var(--color-border)] font-semibold">
                  Course
                </th>
                <th className="py-3 px-4 border-b border-[var(--color-border)] font-semibold">
                  Marks
                </th>
                <th className="py-3 px-4 border-b border-[var(--color-border)] font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-4 text-[var(--color-secondary-text)]"
                  >
                    No students found.
                  </td>
                </tr>
              ) : (
                currentStudents.map((student) => {
                  const isExpanded = expandedStudentId === student._id;
                  const results = getStudentResults(student);

                  return (
                    <Fragment key={student._id}>
                      {/* Main student row */}
                      <tr className="hover:bg-[var(--color-background)] transition">
                        <td className="py-3 px-4 border-b border-[var(--color-border)]">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedStudentId(
                                isExpanded ? null : student._id,
                              )
                            }
                            className="inline-flex items-center gap-2 font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-hover)]"
                            aria-expanded={isExpanded}
                            aria-label={`${isExpanded ? "Collapse" : "Expand"} ${student.name} subject details`}
                          >
                            <i
                              aria-hidden="true"
                              className={`fa-solid ${
                                isExpanded
                                  ? "fa-chevron-down"
                                  : "fa-chevron-right"
                              }`}
                            />
                            {student.name}
                          </button>
                        </td>

                        <td className="py-3 px-4 border-b border-[var(--color-border)]">
                          {student.age}
                        </td>

                        <td className="py-3 px-4 border-b border-[var(--color-border)]">
                          {student.course}
                        </td>

                        <td className="py-3 px-4 border-b border-[var(--color-border)]">
                          {student.marks}
                        </td>

                        <td className="py-3 px-4 border-b border-[var(--color-border)]">
                          {role === "admin" || role === "teacher" ? (
                            <>
                              {/* Admin and teacher can edit */}
                              <Link
                                to={`/dashboard/EditStudent/${student._id}`}
                                className="inline-block whitespace-nowrap px-4 py-1 bg-[var(--color-accent)] text-white rounded hover:bg-[var(--color-accent-hover)] transition mr-2 mb-1"
                              >
                                <i className="fa-solid fa-pen-to-square mr-2" />
                                Edit
                              </Link>

                              {/* Only admin can delete */}
                              {role === "admin" && (
                                <button
                                  type="button"
                                  disabled={deletingStudentId !== null}
                                  className="inline-block whitespace-nowrap px-4 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                  onClick={() => handleDelete(student._id)}
                                >
                                  <i className="fa-solid fa-trash-can mr-2" />

                                  {deletingStudentId === student._id
                                    ? "Deleting..."
                                    : "Delete"}
                                </button>
                              )}
                            </>
                          ) : (
                            <span className="text-[var(--color-secondary-text)] text-sm">
                              View only
                            </span>
                          )}
                        </td>
                      </tr>

                      {/* Expanded subject marks row */}
                      {isExpanded && (
                        <tr>
                          <td
                            colSpan={5}
                            className="p-4 border-b border-[var(--color-border)] bg-[var(--color-background)] text-left"
                          >
                            <h3 className="text-lg font-semibold mb-3">
                              {student.course} — Subject Marks
                            </h3>

                            {Array.isArray(student.subjects) &&
                            student.subjects.length === 5 ? (
                              <>
                                <div className="overflow-x-auto">
                                  <table className="w-full text-sm text-left">
                                    <thead className="bg-[var(--color-border)]">
                                      <tr>
                                        <th className="p-3">Subject</th>
                                        <th className="p-3 text-center">
                                          Marks
                                        </th>
                                        <th className="p-3 text-center">
                                          Status
                                        </th>
                                      </tr>
                                    </thead>

                                    <tbody>
                                      {student.subjects.map((subject) => (
                                        <tr key={subject.subjectName}>
                                          <td className="p-3 border-b border-[var(--color-border)]">
                                            {subject.subjectName}
                                          </td>

                                          <td className="p-3 border-b border-[var(--color-border)] text-center">
                                            {subject.marks} / 100
                                          </td>

                                          <td className="p-3 border-b border-[var(--color-border)] text-center">
                                            {Number(subject.marks) >= 35 ? (
                                              <span className="text-green-700 dark:text-green-400 font-medium">
                                                Pass
                                              </span>
                                            ) : (
                                              <span className="text-red-600 dark:text-red-400 font-medium">
                                                Fail
                                              </span>
                                            )}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                                  <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-3">
                                    <p className="text-sm text-[var(--color-secondary-text)]">
                                      Total
                                    </p>
                                    <p className="font-bold">
                                      {results.totalMarks} / 500
                                    </p>
                                  </div>

                                  <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-3">
                                    <p className="text-sm text-[var(--color-secondary-text)]">
                                      Average
                                    </p>
                                    <p className="font-bold">
                                      {results.average.toFixed(2)} / 100
                                    </p>
                                  </div>

                                  <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-3">
                                    <p className="text-sm text-[var(--color-secondary-text)]">
                                      Grade
                                    </p>
                                    <p className="font-bold">{results.grade}</p>
                                  </div>

                                  <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-3">
                                    <p className="text-sm text-[var(--color-secondary-text)]">
                                      Overall Result
                                    </p>
                                    <p
                                      className={`font-bold ${
                                        results.result === "Pass"
                                          ? "text-green-700 dark:text-green-400"
                                          : "text-red-600 dark:text-red-400"
                                      }`}
                                    >
                                      {results.result}
                                    </p>
                                  </div>
                                </div>
                              </>
                            ) : (
                              <p className="text-amber-700 dark:text-amber-400">
                                Subject marks are not available for this
                                student.
                              </p>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 p-4">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => prev - 1)}
              disabled={safeCurrentPage === 1}
              className="px-4 py-2 bg-[var(--color-border)] text-[var(--color-primary-text)] rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, index) => (
              <button
                type="button"
                key={index + 1}
                onClick={() => setCurrentPage(index + 1)}
                aria-current={
                  safeCurrentPage === index + 1 ? "page" : undefined
                }
                className={`px-4 py-2 rounded ${
                  safeCurrentPage === index + 1
                    ? "bg-[var(--color-accent)] text-white"
                    : "bg-[var(--color-border)] text-[var(--color-primary-text)]"
                }`}
              >
                {index + 1}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCurrentPage((prev) => prev + 1)}
              disabled={safeCurrentPage === totalPages}
              className="px-4 py-2 bg-[var(--color-border)] text-[var(--color-primary-text)] rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Student;
