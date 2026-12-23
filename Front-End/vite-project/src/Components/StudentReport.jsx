import { useState, useEffect } from "react";
import { useParams, Navigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { getStudentById, getMyReport } from "../Services/StudentService";

function StudentReport() {
  const { id: studentId } = useParams();
  const { user } = useAuth();

  const role = user?.role?.toLowerCase();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [studentReport, setStudentReport] = useState({
    name: "",
    age: "",
    course: "",
    marks: "",
    subjects: [],
  });

  useEffect(() => {
    let isMounted = true;

    const fetchStudentReport = async () => {
      setLoading(true);
      setError("");

      try {
        let response;

        if (role === "student") {
          // Student can access only their own report.
          response = await getMyReport();
        } else if (["admin", "teacher"].includes(role) && studentId) {
          // Admin and teacher can access a selected student's report.
          response = await getStudentById(studentId);
        } else {
          throw new Error("Student report is not available for this route.");
        }

        const data = response?.data?.data ?? response?.data ?? response;

        if (
          !data ||
          !Array.isArray(data.subjects) ||
          !data.subjects.every(
            (subject) =>
              subject &&
              typeof subject.subjectName === "string" &&
              Number.isFinite(Number(subject.marks)),
          )
        ) {
          throw new Error("Invalid student report data received.");
        }

        if (isMounted) {
          setStudentReport(data);
        }
      } catch (error) {
        console.error("Error fetching student report:", error);

        if (isMounted) {
          setError(
            error.response?.data?.message ||
              error.userMessage ||
              error.message ||
              "Failed to load student report.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (role && !(role === "student" && studentId)) {
      fetchStudentReport();
    }

    return () => {
      isMounted = false;
    };
  }, [studentId, role]);

  if (role === "student" && studentId) {
    return <Navigate to="/dashboard/StudentReport" replace />;
  }

  const getGrade = (marks) => {
    const score = Number(marks) || 0;

    if (score >= 90) return "A+";
    if (score >= 80) return "A";
    if (score >= 70) return "B+";
    if (score >= 60) return "B";
    if (score >= 50) return "C";
    if (score >= 35) return "D";

    return "F";
  };

  const getResult = (student) => {
    if (student.subjects?.length !== 5) {
      return "INCOMPLETE";
    }

    return student.subjects.every((subject) => Number(subject.marks) >= 35)
      ? "PASS"
      : "FAIL";
  };

  if (loading) {
    return (
      <p className="text-center py-10 text-[var(--color-secondary-text)]">
        Loading...
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-center py-10 text-red-600 dark:text-red-400">
        {error}
      </p>
    );
  }

  const subjects = studentReport.subjects || [];

  const isComplete = subjects.length === 5;

  const totalMarks = subjects.reduce(
    (sum, subject) => sum + (Number(subject.marks) || 0),
    0,
  );

  const averageMarks = isComplete ? totalMarks / 5 : 0;

  const percentage = isComplete ? (totalMarks / 500) * 100 : null;

  const result = getResult(studentReport);

  return (
    <div className="student-report mx-auto w-full max-w-[794px] min-h-[1123px] p-6 sm:p-10 bg-[var(--color-surface)] text-[var(--color-primary-text)] shadow-md print:bg-white print:text-gray-800 print:shadow-none print:w-full print:max-w-none print:min-h-0 print:m-0 print:p-0">
      {/* Report Header */}
      <header className="text-center border-b-2 border-[var(--color-border)] pb-5 print:border-gray-800">
        <h1 className="text-3xl font-bold tracking-wide">
          SMART STUDENT MANAGER
        </h1>

        <p className="mt-2 text-xl font-semibold">Student Performance Report</p>

        <p className="mt-1 text-sm text-[var(--color-secondary-text)] print:text-gray-500">
          Academic Performance Summary
        </p>
      </header>

      {/* Student Information */}
      <section className="mt-8">
        <h2 className="text-lg font-bold uppercase border-b border-[var(--color-border)] pb-2 print:border-gray-400">
          Student Information
        </h2>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <p className="text-sm text-[var(--color-secondary-text)] print:text-gray-500">
              Student Name
            </p>
            <p className="font-semibold">{studentReport.name}</p>
          </div>

          <div>
            <p className="text-sm text-[var(--color-secondary-text)] print:text-gray-500">
              Age
            </p>
            <p className="font-semibold">{studentReport.age}</p>
          </div>

          <div>
            <p className="text-sm text-[var(--color-secondary-text)] print:text-gray-500">
              Course
            </p>
            <p className="font-semibold">{studentReport.course}</p>
          </div>
        </div>
      </section>

      {/* Academic Performance */}
      <section className="mt-8">
        <h2 className="text-lg font-bold uppercase border-b border-[var(--color-border)] pb-2 print:border-gray-400">
          Academic Performance
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mt-5 text-center">
          <div className="border border-[var(--color-border)] rounded-lg p-4 print:border-gray-300">
            <p className="text-sm text-[var(--color-secondary-text)] print:text-gray-500">
              Total Marks
            </p>
            <p className="text-2xl font-bold">{totalMarks}</p>
            <p className="text-xs text-[var(--color-secondary-text)] print:text-gray-500">
              out of 500{" "}
            </p>
          </div>

          <div className="border border-[var(--color-border)] rounded-lg p-4 print:border-gray-300">
            <p className="text-sm text-[var(--color-secondary-text)] print:text-gray-500">
              Average
            </p>
            <p className="text-2xl font-bold">
              {percentage === null ? "Incomplete" : `${percentage.toFixed(2)}%`}
            </p>
          </div>

          <div className="border border-[var(--color-border)] rounded-lg p-4 print:border-gray-300">
            <p className="text-sm text-[var(--color-secondary-text)] print:text-gray-500">
              Grade
            </p>
            <p className="text-2xl font-bold">
              {isComplete ? getGrade(averageMarks) : "Incomplete"}
            </p>
          </div>

          <div className="border border-[var(--color-border)] rounded-lg p-4 print:border-gray-300">
            <p className="text-sm text-[var(--color-secondary-text)] print:text-gray-500">
              Result
            </p>
            <p
              className={`text-2xl font-bold ${
                result === "PASS"
                  ? "text-green-600 dark:text-green-400 print:text-green-700"
                  : result === "FAIL"
                    ? "text-red-600 dark:text-red-400 print:text-red-700"
                    : "text-yellow-600 dark:text-yellow-400 print:text-yellow-700"
              }`}
            >
              {result}
            </p>
          </div>

          <div className="border border-[var(--color-border)] rounded-lg p-4 print:border-gray-300">
            <p className="text-sm text-[var(--color-secondary-text)] print:text-gray-500">
              Subjects
            </p>
            <p className="text-2xl font-bold">{subjects.length}</p>
          </div>
        </div>
      </section>

      {/* Subject-wise Marks */}
      {subjects.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold uppercase border-b border-[var(--color-border)] pb-2 print:border-gray-400">
            Subject-wise Marks
          </h2>

          <div className="overflow-x-auto mt-4">
            <table className="w-full border-collapse border border-[var(--color-border)] print:border-gray-800">
              <thead>
                <tr className="bg-[var(--color-background)] print:bg-gray-100">
                  <th className="border border-[var(--color-border)] p-3 text-left text-[var(--color-primary-text)] print:border-gray-800 print:text-gray-800">
                    Subject
                  </th>
                  <th className="border border-[var(--color-border)] p-3 text-center text-[var(--color-primary-text)] print:border-gray-800 print:text-gray-800">
                    Marks Obtained
                  </th>
                  <th className="border border-[var(--color-border)] p-3 text-center text-[var(--color-primary-text)] print:border-gray-800 print:text-gray-800">
                    Maximum Marks
                  </th>
                  <th className="border border-[var(--color-border)] p-3 text-center text-[var(--color-primary-text)] print:border-gray-800 print:text-gray-800">
                    Percentage
                  </th>
                  <th className="border border-[var(--color-border)] p-3 text-center text-[var(--color-primary-text)] print:border-gray-800 print:text-gray-800">
                    Grade
                  </th>
                  <th className="border border-[var(--color-border)] p-3 text-center text-[var(--color-primary-text)] print:border-gray-800 print:text-gray-800">
                    Result
                  </th>
                </tr>
              </thead>

              <tbody>
                {subjects.map((subject, index) => {
                  const subjectMarks = Number(subject.marks) || 0;
                  const subjectGrade = getGrade(subjectMarks);
                  const subjectPassed = subjectMarks >= 35;

                  return (
                    <tr key={`${subject.subjectName}-${index}`}>
                      <td className="border border-[var(--color-border)] p-3 print:border-gray-800">
                        {subject.subjectName}
                      </td>

                      <td className="border border-[var(--color-border)] p-3 text-center print:border-gray-800">
                        {subjectMarks}
                      </td>

                      <td className="border border-[var(--color-border)] p-3 text-center print:border-gray-800">
                        100
                      </td>

                      <td className="border border-[var(--color-border)] p-3 text-center print:border-gray-800">
                        {subjectMarks.toFixed(2)}%
                      </td>

                      <td className="border border-[var(--color-border)] p-3 text-center print:border-gray-800">
                        {subjectGrade}
                      </td>

                      <td
                        className={`border border-[var(--color-border)] p-3 text-center font-semibold print:border-gray-800 ${
                          subjectPassed
                            ? "text-green-600 dark:text-green-400 print:text-green-700"
                            : "text-red-600 dark:text-red-400 print:text-red-700"
                        }`}
                      >
                        {subjectPassed ? "PASS" : "FAIL"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Performance Summary */}
      <section className="mt-8">
        <h2 className="text-lg font-bold uppercase border-b border-[var(--color-border)] pb-2 print:border-gray-400">
          Performance Summary
        </h2>

        <p className="mt-4 leading-7 text-[var(--color-secondary-text)] print:text-gray-600">
          {isComplete ? (
            <>
              The student has achieved an average score of{" "}
              <strong>{percentage.toFixed(2)}%</strong>, with an overall grade
              of <strong>{getGrade(averageMarks)}</strong> and a final result of{" "}
              <strong
                className={
                  result === "PASS"
                    ? "text-green-600 dark:text-green-400 print:text-green-700"
                    : "text-red-600 dark:text-red-400 print:text-red-700"
                }
              >
                {result}
              </strong>
              .
            </>
          ) : (
            <>
              The student's academic report is incomplete. All five subject
              marks are required to calculate the final percentage and result.
            </>
          )}
        </p>
      </section>

      {/* Report Footer */}
      <section className="mt-16 flex justify-between items-end">
        <div>
          <p className="text-sm text-[var(--color-secondary-text)] print:text-gray-500">
            Report Date
          </p>
          <p className="font-semibold">{new Date().toLocaleDateString()}</p>
        </div>

        <div className="text-center">
          <div className="w-40 border-b border-[var(--color-border)] mb-2 print:border-gray-800"></div>
          <p className="text-sm">Authorized Signature</p>
        </div>
      </section>
    </div>
  );
}

export default StudentReport;
