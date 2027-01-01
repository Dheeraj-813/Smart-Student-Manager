import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DashBoard from "../../src/Pages/DashBoard";
import { getAllStudents, getMyReport } from "../../src/Services/StudentService";
import { toast } from "react-toastify";

// Mock functions
const { useAuthMock, useThemeMock, navigateMock, BarMock, DoughnutMock } =
  vi.hoisted(() => ({
    useAuthMock: vi.fn(),
    useThemeMock: vi.fn(),
    navigateMock: vi.fn(),
    BarMock: vi.fn(() => <div data-testid="bar-chart">Bar Chart</div>),
    DoughnutMock: vi.fn(() => (
      <div data-testid="doughnut-chart">Doughnut Chart</div>
    )),
  }));

// Mock Student Service
vi.mock("../../src/Services/StudentService", () => ({
  getAllStudents: vi.fn(),
  getMyReport: vi.fn(),
}));

// Mock Auth Context
vi.mock("../../src/Context/AuthContext", () => ({
  useAuth: useAuthMock,
}));

// Mock Theme Context
vi.mock("../../src/Context/useTheme", () => ({
  useTheme: useThemeMock,
}));

// Mock React Router
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

// Mock Toast
vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock Charts
vi.mock("react-chartjs-2", () => ({
  Bar: BarMock,
  Doughnut: DoughnutMock,
}));

// Mock child components
vi.mock("../../src/Components/StudentCharts", () => ({
  default: ({ students }) => (
    <div data-testid="student-charts">Student Charts: {students.length}</div>
  ),
}));

vi.mock("../../src/Components/TopPerformer", () => ({
  default: ({ students }) => (
    <div data-testid="top-performer">Top Performer: {students.length}</div>
  ),
}));

vi.mock("../../src/Components/RecentStudent", () => ({
  default: ({ students }) => (
    <div data-testid="recent-student">Recent Students: {students.length}</div>
  ),
}));

// Test data
const subjects = [
  "Perspective Management",
  "Operations Management",
  "Marketing Management",
  "Business Communication",
  "Organizational Behaviour",
];

const createReport = (overrides = {}) => ({
  name: "Rahul Sharma",
  marks: 70,
  subjects: subjects.map((subjectName, index) => ({
    subjectName,
    marks: [80, 90, 70, 60, 50][index],
  })),
  ...overrides,
});

const defaultStudents = [
  {
    _id: "student-1",
    name: "Rahul Sharma",
    marks: 350,
  },
  {
    _id: "student-2",
    name: "Priya Patel",
    marks: 400,
  },
  {
    _id: "student-3",
    name: "Amit Sharma",
    marks: 300,
  },
];

// Render helper
// The third parameter allows tests to explicitly provide a null user.
const renderDashboard = (role = "admin", theme = "light", user = { role }) => {
  useAuthMock.mockReturnValue({
    user,
  });

  useThemeMock.mockReturnValue({
    theme,
  });

  return render(
    <MemoryRouter>
      <DashBoard />
    </MemoryRouter>,
  );
};

// Admin/Teacher loading helper
const loadDashboard = async (
  students = defaultStudents,
  role = "admin",
  theme = "light",
) => {
  getAllStudents.mockResolvedValue({
    success: true,
    data: students,
  });

  renderDashboard(role, theme);

  await screen.findByText("Total Students");
};

// Student loading helper
const loadStudentDashboard = async (
  report = createReport(),
  theme = "light",
) => {
  getMyReport.mockResolvedValue({
    success: true,
    data: report,
  });

  renderDashboard("student", theme);

  await screen.findByRole("heading", {
    name: `Welcome, ${report.name}`,
  });
};

describe("DashBoard Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    getAllStudents.mockResolvedValue({
      success: true,
      data: defaultStudents,
    });

    getMyReport.mockResolvedValue({
      success: true,
      data: createReport(),
    });

    useAuthMock.mockReturnValue({
      user: { role: "admin" },
    });

    useThemeMock.mockReturnValue({
      theme: "light",
    });
  });

  // Authentication and loading

  it("should display a message when user information is unavailable", async () => {
    renderDashboard("admin", "light", null);

    expect(
      await screen.findByText(
        "User information is unavailable. Please log in again.",
      ),
    ).toBeInTheDocument();

    expect(getAllStudents).not.toHaveBeenCalled();
    expect(getMyReport).not.toHaveBeenCalled();
  });

  it("should display loading message while fetching dashboard data", () => {
    getAllStudents.mockReturnValue(new Promise(() => {}));

    renderDashboard("admin");

    expect(screen.getByText("Loading dashboard...")).toBeInTheDocument();
  });

  it("should display loading message for student dashboard", () => {
    getMyReport.mockReturnValue(new Promise(() => {}));

    renderDashboard("student");

    expect(screen.getByText("Loading dashboard...")).toBeInTheDocument();
  });

  // Admin and Teacher dashboard

  it("should fetch all students for admin", async () => {
    await loadDashboard(defaultStudents, "admin");

    expect(getAllStudents).toHaveBeenCalledTimes(1);
    expect(getMyReport).not.toHaveBeenCalled();
  });

  it("should fetch all students for teacher", async () => {
    await loadDashboard(defaultStudents, "teacher");

    expect(getAllStudents).toHaveBeenCalledTimes(1);
    expect(getMyReport).not.toHaveBeenCalled();
  });

  it("should display total student count", async () => {
    await loadDashboard();

    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("should calculate and display average marks", async () => {
    await loadDashboard();

    expect(screen.getByText("350.00%")).toBeInTheDocument();
  });

  it("should display student and graph logos", async () => {
    await loadDashboard();

    expect(screen.getByAltText("Student Logo")).toBeInTheDocument();
    expect(screen.getByAltText("Graph Logo")).toBeInTheDocument();
  });

  it("should render StudentCharts with student data", async () => {
    await loadDashboard();

    expect(screen.getByTestId("student-charts")).toHaveTextContent(
      "Student Charts: 3",
    );
  });

  it("should render TopPerformer with student data", async () => {
    await loadDashboard();

    expect(screen.getByTestId("top-performer")).toHaveTextContent(
      "Top Performer: 3",
    );
  });

  it("should render RecentStudent with student data", async () => {
    await loadDashboard();

    expect(screen.getByTestId("recent-student")).toHaveTextContent(
      "Recent Students: 3",
    );
  });

  it("should display zero students when the list is empty", async () => {
    await loadDashboard([]);

    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.getByText("0.00%")).toBeInTheDocument();

    expect(screen.getByTestId("student-charts")).toHaveTextContent(
      "Student Charts: 0",
    );
  });

  it("should calculate average marks when some marks are missing", async () => {
    const students = [
      { _id: "1", name: "Rahul", marks: 350 },
      { _id: "2", name: "Priya" },
      { _id: "3", name: "Amit", marks: null },
    ];

    await loadDashboard(students);

    expect(screen.getByText("116.67%")).toBeInTheDocument();
  });

  // API errors

  it("should display an error when student response is unsuccessful", async () => {
    getAllStudents.mockResolvedValue({
      success: false,
      data: [],
    });

    renderDashboard("admin");

    expect(
      await screen.findByText("Unable to load students."),
    ).toBeInTheDocument();

    expect(toast.error).toHaveBeenCalledWith("Unable to load students.");
  });

  it("should display an error when student response data is not an array", async () => {
    getAllStudents.mockResolvedValue({
      success: true,
      data: null,
    });

    renderDashboard("admin");

    expect(
      await screen.findByText("Unable to load students."),
    ).toBeInTheDocument();
  });

  it("should display a user-friendly error when student fetching fails", async () => {
    getAllStudents.mockRejectedValue({
      response: {
        data: {
          message: "Unable to connect to the server.",
        },
      },
    });

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    renderDashboard("admin");

    expect(
      await screen.findByText("Unable to connect to the server."),
    ).toBeInTheDocument();

    expect(toast.error).toHaveBeenCalledWith(
      "Unable to connect to the server.",
    );

    consoleSpy.mockRestore();
  });

  it("should display a generic error when student fetching fails without a message", async () => {
    getAllStudents.mockRejectedValue(new Error(""));

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    renderDashboard("admin");

    expect(
      await screen.findByText("Something went wrong."),
    ).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  // Role validation

  it("should display an error for unsupported user roles", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    renderDashboard("parent");

    expect(
      await screen.findByText("Your role does not have dashboard access."),
    ).toBeInTheDocument();

    expect(getAllStudents).not.toHaveBeenCalled();
    expect(getMyReport).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it("should handle uppercase admin role names", async () => {
    await loadDashboard(defaultStudents, "ADMIN");

    expect(getAllStudents).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Total Students")).toBeInTheDocument();
  });

  // Student dashboard

  it("should fetch the student's personal report", async () => {
    await loadStudentDashboard();

    expect(getMyReport).toHaveBeenCalledTimes(1);
    expect(getAllStudents).not.toHaveBeenCalled();
  });

  it("should display the student's welcome message", async () => {
    await loadStudentDashboard();

    expect(
      screen.getByRole("heading", {
        name: "Welcome, Rahul Sharma",
      }),
    ).toBeInTheDocument();
  });

  it("should display total subjects", async () => {
    await loadStudentDashboard();

    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("Total Subjects")).toBeInTheDocument();
  });

  it("should display average marks", async () => {
    await loadStudentDashboard();

    const averageCard = screen.getByText("Average Marks").parentElement;

    expect(within(averageCard).getByText("70.00%")).toBeInTheDocument();
  });

  it.each([
    [95, "A+"],
    [85, "A"],
    [75, "B+"],
    [65, "B"],
    [55, "C"],
    [40, "D"],
    [30, "F"],
  ])("should calculate overall grade for %s marks", async (marks, grade) => {
    const report = createReport({ marks });

    await loadStudentDashboard(report);

    expect(screen.getAllByText(grade).length).toBeGreaterThan(0);
  });

  it("should display PASS when all subjects have at least 35 marks", async () => {
    await loadStudentDashboard();

    const resultCard = screen.getByText("Result Status").parentElement;

    expect(within(resultCard).getByText("PASS")).toBeInTheDocument();

    expect(screen.getByText("You have passed")).toBeInTheDocument();
  });

  it("should display FAIL when a subject has less than 35 marks", async () => {
    const report = createReport({
      subjects: subjects.map((subjectName, index) => ({
        subjectName,
        marks: [80, 90, 70, 60, 20][index],
      })),
    });

    await loadStudentDashboard(report);

    const resultCard = screen.getByText("Result Status").parentElement;

    expect(within(resultCard).getByText("FAIL")).toBeInTheDocument();

    expect(screen.getByText("You have not passed")).toBeInTheDocument();
  });

  it("should use overall marks to determine PASS when there are no subjects", async () => {
    const report = createReport({
      marks: 40,
      subjects: [],
    });

    await loadStudentDashboard(report);

    const resultCard = screen.getByText("Result Status").parentElement;

    expect(within(resultCard).getByText("PASS")).toBeInTheDocument();
  });

  it("should use overall marks to determine FAIL when there are no subjects", async () => {
    const report = createReport({
      marks: 30,
      subjects: [],
    });

    await loadStudentDashboard(report);

    const resultCard = screen.getByText("Result Status").parentElement;

    expect(within(resultCard).getByText("FAIL")).toBeInTheDocument();
  });

  it("should display a message when no subject marks are available", async () => {
    const report = createReport({
      subjects: [],
    });

    await loadStudentDashboard(report);

    expect(
      screen.getByText("No subject marks are available yet."),
    ).toBeInTheDocument();

    expect(
      screen.getByText("No subject marks available for visualization."),
    ).toBeInTheDocument();
  });

  it("should render the subject-wise bar chart", async () => {
    await loadStudentDashboard();

    expect(screen.getByTestId("bar-chart")).toBeInTheDocument();
  });

  it("should render the overall grade doughnut chart", async () => {
    await loadStudentDashboard();

    expect(screen.getByTestId("doughnut-chart")).toBeInTheDocument();
  });

  it("should display all subjects in the marks table", async () => {
    await loadStudentDashboard();

    subjects.forEach((subject) => {
      expect(screen.getByText(subject)).toBeInTheDocument();
    });
  });

  it("should display subject marks and percentages", async () => {
    await loadStudentDashboard();

    expect(screen.getByText("80")).toBeInTheDocument();
    expect(screen.getByText("80.00%")).toBeInTheDocument();
    expect(screen.getByText("90.00%")).toBeInTheDocument();
  });

  it("should display PASS and FAIL for individual subjects", async () => {
    const report = createReport({
      subjects: subjects.map((subjectName, index) => ({
        subjectName,
        marks: [80, 90, 70, 60, 20][index],
      })),
    });

    await loadStudentDashboard(report);

    expect(screen.getAllByText("PASS")).toHaveLength(4);
    expect(screen.getAllByText("FAIL")).toHaveLength(2);
  });

  it("should display the remaining percentage correctly", async () => {
    await loadStudentDashboard();

    expect(screen.getByText("Achieved (70.00%)")).toBeInTheDocument();
    expect(screen.getByText("Remaining (30.00%)")).toBeInTheDocument();
  });

  it("should navigate to the full student report", async () => {
    await loadStudentDashboard();

    fireEvent.click(
      screen.getByRole("button", {
        name: /View Full Report/,
      }),
    );

    expect(navigateMock).toHaveBeenCalledWith("/dashboard/StudentReport");
  });

  it("should display a message when no student report is linked", async () => {
    getMyReport.mockResolvedValue({
      success: true,
      data: null,
    });

    renderDashboard("student");

    expect(
      await screen.findByText("No student report is linked to your account."),
    ).toBeInTheDocument();

    expect(toast.error).not.toHaveBeenCalled();
  });

  it("should display an error when the student report response is unsuccessful", async () => {
    getMyReport.mockResolvedValue({
      success: false,
      data: null,
    });

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    renderDashboard("student");

    expect(
      await screen.findByText("Unable to load your student report."),
    ).toBeInTheDocument();

    expect(toast.error).toHaveBeenCalledWith(
      "Unable to load your student report.",
    );

    consoleSpy.mockRestore();
  });

  it("should display a user-friendly error when student report fetching fails", async () => {
    getMyReport.mockRejectedValue({
      response: {
        data: {
          message: "Student report unavailable.",
        },
      },
    });

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    renderDashboard("student");

    expect(
      await screen.findByText("Student report unavailable."),
    ).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it("should use dark theme when rendering student dashboard", async () => {
    await loadStudentDashboard(createReport(), "dark");

    expect(screen.getByTestId("bar-chart")).toBeInTheDocument();
    expect(screen.getByTestId("doughnut-chart")).toBeInTheDocument();

    expect(BarMock).toHaveBeenCalled();
    expect(DoughnutMock).toHaveBeenCalled();
  });

  // Component cleanup

  it("should not update state after unmounting while fetching students", async () => {
    let resolveStudents;

    getAllStudents.mockReturnValue(
      new Promise((resolve) => {
        resolveStudents = resolve;
      }),
    );

    const { unmount } = renderDashboard("admin");

    unmount();

    resolveStudents({
      success: true,
      data: defaultStudents,
    });

    await waitFor(() => {
      expect(getAllStudents).toHaveBeenCalledTimes(1);
    });
  });

  it("should not update state after unmounting while fetching student report", async () => {
    let resolveReport;

    getMyReport.mockReturnValue(
      new Promise((resolve) => {
        resolveReport = resolve;
      }),
    );

    const { unmount } = renderDashboard("student");

    unmount();

    resolveReport({
      success: true,
      data: createReport(),
    });

    await waitFor(() => {
      expect(getMyReport).toHaveBeenCalledTimes(1);
    });
  });

  it.each([
    [34, "F"],
    [35, "D"],
    [49, "D"],
    [50, "C"],
    [59, "C"],
    [60, "B"],
    [69, "B"],
    [70, "B+"],
    [79, "B+"],
    [80, "A"],
    [89, "A"],
    [90, "A+"],
  ])(
    "should correctly calculate grade at boundary marks %s",
    async (marks, grade) => {
      const report = createReport({ marks });

      await loadStudentDashboard(report);

      const overallGradeCard =
        screen.getAllByText("Overall Grade")[0].parentElement;

      expect(within(overallGradeCard).getByText(grade)).toBeInTheDocument();
    },
  );

  it("should display PASS when a subject has exactly 35 marks", async () => {
    const report = createReport({
      subjects: subjects.map((subjectName, index) => ({
        subjectName,
        marks: [80, 90, 70, 60, 35][index],
      })),
    });

    await loadStudentDashboard(report);

    const resultCard = screen.getByText("Result Status").parentElement;

    expect(within(resultCard).getByText("PASS")).toBeInTheDocument();
  });

  it("should display FAIL when a subject has 34 marks", async () => {
    const report = createReport({
      subjects: subjects.map((subjectName, index) => ({
        subjectName,
        marks: [80, 90, 70, 60, 34][index],
      })),
    });

    await loadStudentDashboard(report);

    const resultCard = screen.getByText("Result Status").parentElement;

    expect(within(resultCard).getByText("FAIL")).toBeInTheDocument();
  });

  it.each([
    ["light", "#2563EB", "#8BB9FA", "#64748B", "#E5E7EB"],
    ["dark", "#60A5FA", "#3B82F6", "#D1D5DB", "#374151"],
  ])(
    "should pass correct chart colors for %s theme",
    async (theme, accent, secondary, textColor, gridColor) => {
      await loadStudentDashboard(createReport(), theme);

      const barProps = BarMock.mock.calls[0][0];
      const doughnutProps = DoughnutMock.mock.calls[0][0];

      // Verify Bar chart dataset colors
      expect(barProps.data.datasets[0].backgroundColor).toBe(accent);
      expect(barProps.data.datasets[1].backgroundColor).toBe(secondary);

      // Verify Bar chart text and grid colors
      expect(barProps.options.plugins.legend.labels.color).toBe(textColor);
      expect(barProps.options.scales.y.grid.color).toBe(gridColor);

      // Verify Doughnut chart colors
      expect(doughnutProps.data.datasets[0].backgroundColor).toEqual([
        accent,
        gridColor,
      ]);
    },
  );

  it("should display a generic error when student report fetching fails without a message", async () => {
    getMyReport.mockRejectedValue(new Error(""));

    renderDashboard("student");

    expect(
      await screen.findByText("Something went wrong."),
    ).toBeInTheDocument();

    expect(toast.error).toHaveBeenCalledWith("Something went wrong.");
  });
});
