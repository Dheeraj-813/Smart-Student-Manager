import { useState, useEffect } from "react";
import { getAllStudents, getMyReport } from "../Services/StudentService";
import studentLogo from "../Assets/studentLogo.png";
import GLogo from "../Assets/GraphLogo.jpg";
import GreenCheck from "../Assets/GreenCheck.png";
import TopPerformerImg from "../Assets/TopPerformer.jpg";
import { Link } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { cardBaseClasses, tableCardClasses } from "../Utils/cardStyles";

const Report = () => {
  const { user } = useAuth();

  const [search, setSearch] = useState("");

  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [selectedCourse, setSelectedCourse] = useState("All");

  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const handleCourseChange = (e) => {
    setSelectedCourse(e.target.value);
  };

  const getGrade = (marks) => {
    if (marks >= 90)
      return (
        <span className="px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
          A+
        </span>
      );
    if (marks >= 80)
      return (
        <span className="px-3 py-1 rounded-full text-sm font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
          A
        </span>
      );
    if (marks >= 70)
      return (
        <span className="px-3 py-1 rounded-full text-sm font-bold bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300">
          B+
        </span>
      );
    if (marks >= 60)
      return (
        <span className="px-3 py-1 rounded-full text-sm font-bold bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300">
          B
        </span>
      );
    if (marks >= 50)
      return (
        <span className="px-3 py-1 rounded-full text-sm font-bold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
          C
        </span>
      );
    if (marks >= 35)
      return (
        <span className="px-3 py-1 rounded-full text-sm font-bold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
          D
        </span>
      );
    return (
      <span className="px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-red-700 dark:bg-gray-700 dark:text-red-300">
        F
      </span>
    );
  };

  const getResult = (marks) => {
    return marks >= 35 ? (
      <span className="px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
        ✓ Pass
      </span>
    ) : (
      <span className="px-3 py-1 rounded-full text-sm font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
        ✕ Fail
      </span>
    );
  };

  const filteredStudents = students.filter((student) => {
    const matchesSearch = String(student.name || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCourse =
      selectedCourse === "All" || student.course === selectedCourse;

    return matchesSearch && matchesCourse;
  });

  const totalStudents = filteredStudents.length;

  const averageMarks =
    filteredStudents.length > 0
      ? filteredStudents.reduce(
          (total, student) => total + Number(student.marks),
          0,
        ) / filteredStudents.length
      : 0;

  const topPerformer =
    filteredStudents.length > 0
      ? filteredStudents.reduce((top, student) =>
          Number(student.marks) > Number(top.marks) ? student : top,
        )
      : null;

  const passedStudents = filteredStudents.filter(
    (student) => Number(student.marks) >= 35,
  ).length;

  const passRate =
    filteredStudents.length > 0
      ? (passedStudents / filteredStudents.length) * 100
      : 0;

  useEffect(() => {
    let isMounted = true;
    const fetchStudents = async () => {
      try {
        setLoading(true);
        setError("");

        let response;

        if (user?.role === "student") {
          response = await getMyReport();

          if (response.success && response.data) {
            if (isMounted) {
              setStudents([response.data]);
            }
          } else {
            if (isMounted) {
              setStudents([]);
              setError("Unable to load your report.");
            }
          }
        } else if (user?.role === "admin" || user?.role === "teacher") {
          response = await getAllStudents();

          if (response.success && Array.isArray(response.data)) {
            if (isMounted) {
              setStudents(response.data);
            }
          } else {
            if (isMounted) {
              setStudents([]);
              setError("Unable to load student reports.");
            }
          }
        } else {
          if (isMounted) {
            setStudents([]);
            setError("You are not authorized to view these reports.");
          }
        }
      } catch (error) {
        console.error(error);

        if (isMounted) {
          setStudents([]);
          setError(
            error.userMessage || "Something went wrong while loading reports.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (user) {
      fetchStudents();
    }

    return () => {
      isMounted = false;
    };
  }, [user]);

  if (!user) {
    return (
      <h2 className="text-center mt-10 text-red-600">
        User information is unavailable. Please log in again.
      </h2>
    );
  }

  if (loading) {
    return (
      <h2 className="text-center mt-10 text-[var(--color-secondary-text)]">
        Loading students...
      </h2>
    );
  }

  if (error) {
    return (
      <h2 className="text-center mt-10 text-red-600 dark:text-red-400">
        {error}
      </h2>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-primary-text)]">
          Student Performance Report
        </h1>
      </div>

      <div className="flex justify-between gap-4 w-full mb-4">
        {/* Report Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border border-[var(--color-border)] rounded-xl p-4 bg-[var(--color-surface)] mb-6 w-full">
          <input
            type="text"
            placeholder="Search students..."
            onChange={handleSearch}
            value={search}
            className="w-full sm:flex-1 h-[45px] px-3 bg-[var(--color-input)] text-[var(--color-primary-text)] border border-[var(--color-border)] rounded-md placeholder:text-[var(--color-secondary-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            aria-label="Search students by name"
          />

          <select
            value={selectedCourse}
            onChange={handleCourseChange}
            className="w-full sm:flex-1 h-[45px] px-3 bg-[var(--color-input)] text-[var(--color-primary-text)] border border-[var(--color-border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            aria-label="Filter students by course"
          >
            <option value="All">All Courses</option>
            <option value="MBA">MBA</option>
            <option value="MCA">MCA</option>
            <option value="MCOM">MCOM</option>
            <option value="MScIT">MScIT</option>
            <option value="MTech">MTech</option>
          </select>
        </div>
      </div>

      {/* Cards Container */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {/* Card 1 */}
        <div className={`${cardBaseClasses} p-6 text-center`}>
          <h2 className="text-[var(--color-secondary-text)] text-lg font-semibold">
            Total Students
          </h2>
          <img
            src={studentLogo}
            alt="Student Logo"
            className="mx-auto mt-3 w-12 h-12"
          />
          <p className="text-3xl text-[var(--color-primary-text)] text-center font-bold">
            {totalStudents}
          </p>
        </div>

        {/* Card 2 */}
        <div className={`${cardBaseClasses} p-6 text-center`}>
          <h2 className="text-[var(--color-secondary-text)] text-lg font-semibold">
            Average Marks
          </h2>
          <img
            src={GLogo}
            alt="Graph Logo"
            className="mx-auto mt-3 w-12 h-12"
          />
          <p className="text-3xl text-[var(--color-primary-text)] text-center font-bold">
            {averageMarks.toFixed(2)}%
          </p>
        </div>

        {/* Card 3 */}
        <div className={`${cardBaseClasses} p-6 text-center`}>
          <h2 className="text-[var(--color-secondary-text)] text-lg font-semibold">
            Top Performer
          </h2>
          <img
            src={TopPerformerImg}
            alt="Top performer trophy"
            className="mx-auto mt-3 w-12 h-12"
          />
          <p className="text-3xl text-[var(--color-primary-text)] text-center font-bold">
            {topPerformer ? topPerformer.name : "N/A"}
          </p>

          <p className="text-sm text-[var(--color-secondary-text)] text-center mt-1">
            {topPerformer ? `${Number(topPerformer.marks).toFixed(2)}%` : ""}
          </p>
        </div>

        {/* Card 4 */}
        <div className={`${cardBaseClasses} p-6 text-center`}>
          <h2 className="text-[var(--color-secondary-text)] text-lg font-semibold">
            Pass Rate
          </h2>
          <img
            src={GreenCheck}
            alt="Green Check"
            className="mx-auto mt-3 w-12 h-12"
          />
          <p className="text-3xl text-[var(--color-primary-text)] text-center font-bold">
            {passRate.toFixed(2)}%
          </p>
        </div>
      </div>

      {/* Table */}

      <div className={`${tableCardClasses} overflow-hidden`}>
        <div className="overflow-x-auto">
        <table className="min-w-[650px] w-full text-[var(--color-primary-text)] text-center">
          <thead className="bg-[var(--color-background)]">
            <tr>
              <th
                scope="col"
                className="py-3 px-4 border-b border-[var(--color-border)] font-semibold text-[var(--color-primary-text)]"
              >
                Name
              </th>
              <th
                scope="col"
                className="py-3 px-4 border-b border-[var(--color-border)] font-semibold text-[var(--color-primary-text)]"
              >
                Age
              </th>
              <th
                scope="col"
                className="py-3 px-4 border-b border-[var(--color-border)] font-semibold text-[var(--color-primary-text)]"
              >
                Course
              </th>
              <th
                scope="col"
                className="py-3 px-4 border-b border-[var(--color-border)] font-semibold text-[var(--color-primary-text)]"
              >
                Marks
              </th>
              <th
                scope="col"
                className="py-3 px-4 border-b border-[var(--color-border)] font-semibold text-[var(--color-primary-text)]"
              >
                Grade
              </th>
              <th
                scope="col"
                className="py-3 px-4 border-b border-[var(--color-border)] font-semibold text-[var(--color-primary-text)]"
              >
                Result
              </th>
              {(user?.role === "admin" || user?.role === "teacher") && (
                <th
                  scope="col"
                  className="py-3 px-4 border-b border-[var(--color-border)] font-semibold text-[var(--color-primary-text)]"
                >
                  Action
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td
                  colSpan={user?.role === "student" ? 6 : 7}
                  className="py-3 px-4 border-b border-[var(--color-border)]"
                >
                  No students found.
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr key={student._id}>
                  <td className="py-3 px-4 border-b border-[var(--color-border)]">
                    {student.name}
                  </td>
                  <td className="py-3 px-4 border-b border-[var(--color-border)]">
                    {student.age}
                  </td>
                  <td className="py-3 px-4 border-b border-[var(--color-border)]">
                    {student.course}
                  </td>
                  <td className="py-3 px-4 border-b border-[var(--color-border)]">
                    {Number(student.marks).toFixed(2)}%
                  </td>
                  <td className="py-3 px-4 border-b border-[var(--color-border)]">
                    {getGrade(student.marks)}
                  </td>
                  <td className="py-3 px-4 border-b border-[var(--color-border)]">
                    {getResult(student.marks)}
                  </td>

                  {/* Edit button */}
                  {(user?.role === "admin" || user?.role === "teacher") && (
                    <td className="py-3 px-4 border-b border-[var(--color-border)]">
                      <Link
                        to={`/dashboard/StudentReport/${student._id}`}
                        className="inline-flex h-[45px] px-6 bg-[var(--color-accent)] text-white text-center items-center justify-center rounded-md hover:bg-[var(--color-accent-hover)] transition"
                      >
                        Get Report
                      </Link>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
};

export default Report;
