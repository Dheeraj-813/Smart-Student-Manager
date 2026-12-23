import { useTheme } from "../Context/useTheme";
import { chartCardClasses } from "../Utils/cardStyles";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Pie } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
);

const StudentCharts = ({ students }) => {
  const { theme } = useTheme();

  const chartTextColor = theme === "dark" ? "#D1D5DB" : "#64748B";
  const chartGridColor = theme === "dark" ? "#374151" : "#E5E7EB";
  const chartSurfaceColor = theme === "dark" ? "#1F2937" : "#FFFFFF";
  const chartBorderColor = theme === "dark" ? "#374151" : "#E5E7EB";

  const courseCounts = Object.create(null);

  if (!Array.isArray(students) || students.length === 0) {
    return (
      <p className="text-center text-[var(--color-secondary-text)] py-10">
        No student data available.
      </p>
    );
  }

  students.forEach((student) => {
    const course = student.course;

    if (typeof course !== "string" || !course.trim()) return;

    courseCounts[course] = (courseCounts[course] || 0) + 1;
  });

  const barData = {
    labels: Object.keys(courseCounts),
    datasets: [
      {
        label: "Students",
        data: Object.values(courseCounts),
        backgroundColor: theme === "dark" ? "#60A5FA" : "#3B82F6",
        borderColor: theme === "dark" ? "#3B82F6" : "#2563EB",
        borderWidth: 1,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        display: false,
      },
      tooltip: {
        backgroundColor: chartSurfaceColor,
        titleColor: theme === "dark" ? "#F9FAFB" : "#1F2937",
        bodyColor: chartTextColor,
        borderColor: chartBorderColor,
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        ticks: {
          color: chartTextColor,
        },
        grid: {
          color: chartGridColor,
        },
      },
      y: {
        ticks: {
          color: chartTextColor,
          precision: 0,
        },
        grid: {
          color: chartGridColor,
        },
      },
    },
  };

  const marksRange = {
    "0-40": 0,
    "41-60": 0,
    "61-80": 0,
    "81-100": 0,
  };

  students.forEach((student) => {
    const marks = Number(student.marks);

    if (!Number.isInteger(marks) || marks < 0 || marks > 100) return;

    if (marks <= 40) {
      marksRange["0-40"]++;
    } else if (marks <= 60) {
      marksRange["41-60"]++;
    } else if (marks <= 80) {
      marksRange["61-80"]++;
    } else {
      marksRange["81-100"]++;
    }
  });

  const pieData = {
    labels: Object.keys(marksRange),
    datasets: [
      {
        data: Object.values(marksRange),
        backgroundColor: ["#EF4444", "#F59E0B", "#3B82F6", "#10B981"],
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right",
        labels: {
          color: chartTextColor,
        },
      },
      tooltip: {
        backgroundColor: chartSurfaceColor,
        titleColor: theme === "dark" ? "#F9FAFB" : "#1F2937",
        bodyColor: chartTextColor,
        borderColor: chartBorderColor,
        borderWidth: 1,
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      {/* Bar Chart Card */}
      <div className={`${chartCardClasses} p-6`}>
        <h2 className="text-[var(--color-primary-text)] text-xl font-semibold mb-4 text-center">
          Students by Course
        </h2>

        <div className="h-96">
          <Bar data={barData} options={barOptions} />
        </div>
      </div>

      {/* Pie Chart Card */}
      <div className={`${chartCardClasses} p-6`}>
        <h2 className="text-[var(--color-primary-text)] text-xl font-semibold mb-4 text-center">
          Marks Distribution
        </h2>

        <div className="h-96">
          <Pie data={pieData} options={pieOptions} />
        </div>
      </div>
    </div>
  );
};

export default StudentCharts;
