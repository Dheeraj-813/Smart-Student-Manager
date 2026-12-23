import studentLogo from "../assets/studentlogo.png";
import GLogo from "../assets/GraphLogo.jpg";
import { useTheme } from "../Context/useTheme";
import { useState, useEffect } from "react";
import { getAllStudents, getMyReport } from "../Services/StudentService";
import { useAuth } from "../Context/AuthContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import StudentCharts from "../Components/StudentCharts";
import TopPerformer from "../Components/TopPerformer";
import RecentStudent from "../Components/RecentStudent";
import { Bar, Doughnut } from "react-chartjs-2";
import { cardBaseClasses } from "../Utils/cardStyles";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
);

const DashBoard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const role = user?.role?.toLowerCase();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [myReport, setMyReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const chartTextColor = theme === "dark" ? "#D1D5DB" : "#64748B";
  const chartGridColor = theme === "dark" ? "#374151" : "#E5E7EB";
  const chartRemainingColor = theme === "dark" ? "#374151" : "#E5E7EB";
  const chartAccentColor = theme === "dark" ? "#60A5FA" : "#2563EB";
  const chartSecondaryColor = theme === "dark" ? "#3B82F6" : "#8BB9FA";

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        if (role === "student") {
          // Students can access only their own report.
          const response = await getMyReport();

          if (isMounted) {
            if (response.success && response.data) {
              setMyReport(response.data);
            } else {
              throw new Error("Unable to load your student report.");
            }
          }
        } else if (["admin", "teacher"].includes(role)) {
          // Admin and teacher can access the complete student list.
          const response = await getAllStudents();

          if (isMounted) {
            if (response.success && Array.isArray(response.data)) {
              setStudents(response.data);
            } else {
              throw new Error("Unable to load students.");
            }
          }
        } else {
          throw new Error("Your role does not have dashboard access.");
        }
      } catch (err) {
        console.error("Dashboard loading error:", err);

        if (isMounted) {
          const message =
            err.response?.data?.message ||
            err.message ||
            "Something went wrong.";

          setError(message);
          toast.error(message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (user) {
      fetchDashboardData();
    }

    return () => {
      isMounted = false;
    };
  }, [user, role]);

  if (!user) {
    return (
      <h2 className="text-center mt-10 text-red-600 dark:text-red-400">
        User information is unavailable. Please log in again.
      </h2>
    );
  }

  if (loading) {
    return (
      <h2 className="text-center mt-10 text-[var(--color-primary-text)]">
        Loading dashboard...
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

  // Student Dashboard
  if (role === "student") {
    if (!myReport) {
      return (
        <h2 className="text-center mt-10 text-[var(--color-primary-text)]">
          No student report is linked to your account.
        </h2>
      );
    }

    const subjects = Array.isArray(myReport.subjects) ? myReport.subjects : [];

    const marks = Number(myReport.marks) || 0;

    const percentage = Math.min(100, Math.max(0, marks));

    const passedSubjects = subjects.filter(
      (subject) => Number(subject.marks) >= 35,
    ).length;

    const totalSubjects = subjects.length;

    const passed =
      totalSubjects > 0 ? passedSubjects === totalSubjects : marks >= 35;

    const getGrade = (marks) => {
      if (marks >= 90) return "A+";
      if (marks >= 80) return "A";
      if (marks >= 70) return "B+";
      if (marks >= 60) return "B";
      if (marks >= 50) return "C";
      if (marks >= 35) return "D";
      return "F";
    };

    const overallGrade = getGrade(marks);

    // Subject-wise Bar Chart Data
    const subjectChartData = {
      labels: subjects.map((subject) => subject.subjectName),

      datasets: [
        {
          label: "Marks Obtained",
          data: subjects.map((subject) => Number(subject.marks)),
          backgroundColor: chartAccentColor,
          borderRadius: 5,
          barPercentage: 0.65,
        },
        {
          label: "Maximum Marks",
          data: subjects.map(() => 100),
          backgroundColor: chartSecondaryColor,
          borderRadius: 5,
          barPercentage: 0.65,
        },
      ],
    };

    const subjectChartOptions = {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          position: "bottom",
          labels: {
            usePointStyle: true,
            padding: 20,
            color: chartTextColor,
          },
        },

        tooltip: {
          enabled: true,
          backgroundColor: theme === "dark" ? "#1F2937" : "#FFFFFF",
          titleColor: theme === "dark" ? "#F9FAFB" : "#1F2937",
          bodyColor: theme === "dark" ? "#D1D5DB" : "#64748B",
          borderColor: chartGridColor,
          borderWidth: 1,
        },
      },

      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            stepSize: 20,
            color: chartTextColor,
          },
          grid: {
            color: chartGridColor,
          },
          title: {
            display: true,
            text: "Marks",
            color: chartTextColor,
          },
        },

        x: {
          ticks: {
            color: chartTextColor,
          },
          grid: {
            display: false,
          },
        },
      },
    };

    // Overall Grade Doughnut Chart Data
    const gradeChartData = {
      labels: ["Achieved", "Remaining"],

      datasets: [
        {
          data: [percentage, 100 - percentage],

          backgroundColor: [chartAccentColor, chartRemainingColor],

          borderWidth: 0,
          hoverOffset: 6,
        },
      ],
    };

    const gradeChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",

      plugins: {
        legend: {
          display: false,
        },

        tooltip: {
          callbacks: {
            label: (context) => {
              return `${context.label}: ${context.raw.toFixed(2)}%`;
            },
          },
        },
      },
    };

    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6 text-[var(--color-primary-text)]">
          Welcome, {myReport.name}
        </h1>

        {/* Student Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {/* Total Subjects */}
          <div className={`${cardBaseClasses} p-6`}>
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300 rounded-full w-12 h-12 flex items-center justify-center text-2xl">
                📚
              </div>

              <div>
                <h2 className="text-[var(--color-secondary-text)] font-semibold">
                  Total Subjects
                </h2>
                <p className="text-3xl font-bold text-[var(--color-primary-text)] mt-1">
                  {totalSubjects}
                </p>
                <p className="text-sm text-[var(--color-secondary-text)] mt-1">
                  Subjects enrolled
                </p>
              </div>
            </div>
          </div>

          {/* Average Marks */}
          <div className={`${cardBaseClasses} p-6`}>
            <div className="flex items-center gap-4">
              <div className="bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300 rounded-full w-12 h-12 flex items-center justify-center text-2xl">
                📊
              </div>

              <div>
                <h2 className="text-[var(--color-secondary-text)] font-semibold">
                  Average Marks
                </h2>
                <p className="text-3xl font-bold text-[var(--color-primary-text)] mt-1">
                  {marks.toFixed(2)}%
                </p>
                <p className="text-sm text-[var(--color-secondary-text)] mt-1">
                  Across all subjects
                </p>
              </div>
            </div>
          </div>

          {/* Overall Grade */}
          <div className={`${cardBaseClasses} p-6`}>
            <div className="flex items-center gap-4">
              <div className="bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-300 rounded-full w-12 h-12 flex items-center justify-center text-2xl">
                🏆
              </div>

              <div>
                <h2 className="text-[var(--color-secondary-text)] font-semibold">
                  Overall Grade
                </h2>
                <p className="text-3xl font-bold text-[var(--color-primary-text)] mt-1">
                  {overallGrade}
                </p>
                <p className="text-sm text-[var(--color-secondary-text)] mt-1">
                  Academic performance
                </p>
              </div>
            </div>
          </div>

          {/* Result Status */}
          <div className={`${cardBaseClasses} p-6`}>
            <div className="flex items-center gap-4">
              <div className="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300 rounded-full w-12 h-12 flex items-center justify-center text-2xl">
                ✓
              </div>

              <div>
                <h2 className="text-[var(--color-secondary-text)] font-semibold">
                  Result Status
                </h2>
                <p
                  className={`text-3xl font-bold mt-1 ${
                    passed
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {passed ? "PASS" : "FAIL"}
                </p>
                <p className="text-sm text-[var(--color-secondary-text)] mt-1">
                  {passed ? "You have passed" : "You have not passed"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Charts */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">
          {/* Subject-wise Performance Chart */}
          <div className="xl:col-span-2 bg-[var(--color-surface)] border border-[var(--color-border)] shadow-sm rounded-xl p-6">
            {/* Chart Heading */}
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[var(--color-primary-text)]">
                Subject-wise Performance
              </h2>

              <p className="text-sm text-[var(--color-secondary-text)] mt-1 mb-6">
                Marks obtained in each subject
              </p>
            </div>

            {/* Bar Chart */}
            {totalSubjects > 0 ? (
              <div className="relative w-full h-[350px]">
                <Bar data={subjectChartData} options={subjectChartOptions} />
              </div>
            ) : (
              <p className="text-center text-[var(--color-secondary-text)] py-10">
                No subject marks available for visualization.
              </p>
            )}
          </div>

          {/* Overall Grade Doughnut Chart */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] shadow-sm rounded-xl p-6">
            <h2 className="text-xl font-bold text-[var(--color-primary-text)]">
              Overall Grade
            </h2>

            <p className="text-sm text-[var(--color-secondary-text)] mt-1 mb-6">
              Your overall academic performance
            </p>

            <div className="flex flex-col items-center">
              {/* Doughnut Chart */}
              <div className="relative w-full max-w-[220px] h-[220px]">
                <Doughnut data={gradeChartData} options={gradeChartOptions} />

                {/* Center Grade and Percentage */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-4xl font-bold text-[var(--color-primary-text)]">
                    {overallGrade}
                  </span>

                  <span className="text-sm font-semibold text-[var(--color-secondary-text)] mt-1">
                    {marks.toFixed(2)}%
                  </span>
                </div>
              </div>

              {/* Custom Legend */}
              <div className="flex flex-wrap justify-center gap-x-5 gap-y-3 mt-6">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--color-accent)]"></span>
                  <span className="text-sm text-[var(--color-secondary-text)]">
                    Achieved ({percentage.toFixed(2)}%)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--color-border)]"></span>
                  <span className="text-sm text-[var(--color-secondary-text)]">
                    Remaining ({(100 - percentage).toFixed(2)}%)
                  </span>
                </div>
              </div>

              {/* View Full Report */}
              <button
                type="button"
                onClick={() => navigate("/dashboard/StudentReport")}
                className="w-full mt-7 border border-[var(--color-accent)] text-[var(--color-accent)] font-semibold rounded-lg py-3 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition"
              >
                View Full Report →
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-[var(--color-surface)] border border-[var(--color-border)] shadow rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4 text-[var(--color-primary-text)]">
            My Subject Marks
          </h2>

          {totalSubjects > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[var(--color-primary-text)]">
                <thead>
                  <tr className="bg-[var(--color-background)]">
                    <th
                      scope="col"
                      className="border border-[var(--color-border)] p-3 text-left"
                    >
                      Subject
                    </th>
                    <th
                      scope="col"
                      className="border border-[var(--color-border)] p-3 text-center"
                    >
                      Marks Obtained
                    </th>
                    <th
                      scope="col"
                      className="border border-[var(--color-border)] p-3 text-center"
                    >
                      Maximum Marks
                    </th>
                    <th
                      scope="col"
                      className="border border-[var(--color-border)] p-3 text-center"
                    >
                      Percentage
                    </th>
                    <th
                      scope="col"
                      className="border border-[var(--color-border)] p-3 text-center"
                    >
                      Grade
                    </th>
                    <th
                      scope="col"
                      className="border border-[var(--color-border)] p-3 text-center"
                    >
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
                        <td className="border border-[var(--color-border)] p-3">
                          {subject.subjectName}
                        </td>
                        <td className="border border-[var(--color-border)] p-3 text-center">
                          {subjectMarks}
                        </td>
                        <td className="border border-[var(--color-border)] p-3 text-center">
                          100
                        </td>
                        <td className="border border-[var(--color-border)] p-3 text-center">
                          {subjectMarks.toFixed(2)}%
                        </td>
                        <td className="border border-[var(--color-border)] p-3 text-center">
                          {subjectGrade}
                        </td>
                        <td
                          className={`border border-[var(--color-border)] p-3 text-center font-semibold ${
                            subjectPassed
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-600 dark:text-red-400"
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
          ) : (
            <p className="text-[var(--color-secondary-text)]">
              No subject marks are available yet.
            </p>
          )}
        </div>
      </div>
    );
  }

  // Admin and Teacher Dashboard
  const totalStudents = students.length;

  const averageMarks =
    totalStudents > 0
      ? students.reduce(
          (sum, student) => sum + (Number(student.marks) || 0),
          0,
        ) / totalStudents
      : 0;

  return (
    <div className="p-6">
      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`${cardBaseClasses} p-6`}>
          <h2 className="text-[var(--color-secondary-text)] text-center text-lg font-semibold">
            Total Students
          </h2>
          <p className="text-[var(--color-primary-text)] text-3xl text-center font-bold">
            {totalStudents}
          </p>
          <img
            src={studentLogo}
            alt="Student Logo"
            className="mx-auto mt-3 w-12 h-12"
          />
        </div>

        <div className={`${cardBaseClasses} p-6`}>
          <h2 className="text-[var(--color-secondary-text)] text-center text-lg font-semibold">
            Average Marks
          </h2>
          <p className="text-[var(--color-primary-text)] text-3xl text-center font-bold">
            {averageMarks.toFixed(2)}%
          </p>
          <img
            src={GLogo}
            alt="Graph Logo"
            className="mx-auto mt-3 w-12 h-12"
          />
        </div>
      </div>

      <div className="mt-10">
        <StudentCharts students={students} />
      </div>

      <div className="mt-10">
        <TopPerformer students={students} />
      </div>

      <div className="mt-10">
        <RecentStudent students={students} />
      </div>
    </div>
  );
};

export default DashBoard;
