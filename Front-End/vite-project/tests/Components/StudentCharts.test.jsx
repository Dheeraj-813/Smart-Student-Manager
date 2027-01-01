
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

import StudentCharts from "../../src/Components/StudentCharts";

// Mock theme context
const { mockUseTheme } = vi.hoisted(() => ({
  mockUseTheme: vi.fn(),
}));

vi.mock("../../src/Context/useTheme", () => ({
  useTheme: mockUseTheme,
}));

// Mock Chart.js React components
vi.mock("react-chartjs-2", () => ({
  Bar: ({ data, options }) => (
    <div
      data-testid="bar-chart"
      data-chart={JSON.stringify(data)}
      data-options={JSON.stringify(options)}
    />
  ),
  Pie: ({ data, options }) => (
    <div
      data-testid="pie-chart"
      data-chart={JSON.stringify(data)}
      data-options={JSON.stringify(options)}
    />
  ),
}));

describe("StudentCharts", () => {
  const students = [
    { _id: "1", name: "Rahul", course: "MBA", marks: 40 },
    { _id: "2", name: "Priya", course: "MCA", marks: 41 },
    { _id: "3", name: "Amit", course: "MBA", marks: 60 },
    { _id: "4", name: "Sneha", course: "BSCIT", marks: 61 },
    { _id: "5", name: "Karan", course: "MBA", marks: 80 },
    { _id: "6", name: "Neha", course: "MCA", marks: 81 },
    { _id: "7", name: "Rohan", course: "BSCIT", marks: 100 },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseTheme.mockReturnValue({ theme: "light" });
  });

  test("displays empty message when students array is empty", () => {
    render(<StudentCharts students={[]} />);

    expect(
      screen.getByText("No student data available.")
    ).toBeInTheDocument();

    expect(screen.queryByTestId("bar-chart")).not.toBeInTheDocument();
    expect(screen.queryByTestId("pie-chart")).not.toBeInTheDocument();
  });

  test("displays empty message when students prop is undefined", () => {
    render(<StudentCharts />);

    expect(
      screen.getByText("No student data available.")
    ).toBeInTheDocument();
  });

  test("displays empty message when students prop is not an array", () => {
    render(<StudentCharts students="invalid data" />);

    expect(
      screen.getByText("No student data available.")
    ).toBeInTheDocument();
  });

  test("renders both chart headings and chart components", () => {
    render(<StudentCharts students={students} />);

    expect(
      screen.getByRole("heading", { name: "Students by Course" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Marks Distribution" })
    ).toBeInTheDocument();

    expect(screen.getByTestId("bar-chart")).toBeInTheDocument();
    expect(screen.getByTestId("pie-chart")).toBeInTheDocument();
  });

  test("calculates the correct number of students in each course", () => {
    render(<StudentCharts students={students} />);

    const barChart = screen.getByTestId("bar-chart");

    const chartData = JSON.parse(barChart.dataset.chart);

    expect(chartData.labels).toEqual(["MBA", "MCA", "BSCIT"]);

    expect(chartData.datasets[0].label).toBe("Students");

    expect(chartData.datasets[0].data).toEqual([3, 2, 2]);
  });

  test("calculates the correct marks distribution", () => {
    render(<StudentCharts students={students} />);

    const pieChart = screen.getByTestId("pie-chart");

    const chartData = JSON.parse(pieChart.dataset.chart);

    expect(chartData.labels).toEqual([
      "0-40",
      "41-60",
      "61-80",
      "81-100",
    ]);

    expect(chartData.datasets[0].data).toEqual([1, 2, 2, 2]);
  });

  test("ignores invalid course names when calculating course counts", () => {
    const testStudents = [
      { course: "MBA", marks: 75 },
      { course: "   ", marks: 80 },
      { course: "", marks: 90 },
      { course: null, marks: 65 },
      { course: 123, marks: 50 },
      { course: "MCA", marks: 85 },
    ];

    render(<StudentCharts students={testStudents} />);

    const chartData = JSON.parse(
      screen.getByTestId("bar-chart").dataset.chart
    );

    expect(chartData.labels).toEqual(["MBA", "MCA"]);
    expect(chartData.datasets[0].data).toEqual([1, 1]);
  });

  test("ignores invalid marks when calculating marks distribution", () => {
    const testStudents = [
      { course: "MBA", marks: 0 },
      { course: "MCA", marks: 40 },
      { course: "MBA", marks: 41 },
      { course: "MCA", marks: 60 },
      { course: "MBA", marks: 61 },
      { course: "MCA", marks: 80 },
      { course: "MBA", marks: 81 },
      { course: "MCA", marks: 100 },
      { course: "MBA", marks: 40.5 },
      { course: "MCA", marks: -1 },
      { course: "MBA", marks: 101 },
      { course: "MCA", marks: "invalid" },
    ];

    render(<StudentCharts students={testStudents} />);

    const chartData = JSON.parse(
      screen.getByTestId("pie-chart").dataset.chart
    );

    expect(chartData.datasets[0].data).toEqual([2, 2, 2, 2]);
  });

  test("uses correct light theme chart colors", () => {
    mockUseTheme.mockReturnValue({ theme: "light" });

    render(<StudentCharts students={students} />);

    const barChart = screen.getByTestId("bar-chart");
    const pieChart = screen.getByTestId("pie-chart");

    const barData = JSON.parse(barChart.dataset.chart);
    const barOptions = JSON.parse(barChart.dataset.options);
    const pieOptions = JSON.parse(pieChart.dataset.options);

    expect(barData.datasets[0].backgroundColor).toBe("#3B82F6");
    expect(barData.datasets[0].borderColor).toBe("#2563EB");

    expect(barOptions.scales.x.ticks.color).toBe("#64748B");
    expect(barOptions.scales.x.grid.color).toBe("#E5E7EB");

    expect(pieOptions.plugins.legend.labels.color).toBe("#64748B");
  });

  test("uses correct dark theme chart colors", () => {
    mockUseTheme.mockReturnValue({ theme: "dark" });

    render(<StudentCharts students={students} />);

    const barChart = screen.getByTestId("bar-chart");
    const pieChart = screen.getByTestId("pie-chart");

    const barData = JSON.parse(barChart.dataset.chart);
    const barOptions = JSON.parse(barChart.dataset.options);
    const pieOptions = JSON.parse(pieChart.dataset.options);

    expect(barData.datasets[0].backgroundColor).toBe("#60A5FA");
    expect(barData.datasets[0].borderColor).toBe("#3B82F6");

    expect(barOptions.scales.x.ticks.color).toBe("#D1D5DB");
    expect(barOptions.scales.x.grid.color).toBe("#374151");

    expect(pieOptions.plugins.legend.labels.color).toBe("#D1D5DB");
  });

  test("uses the expected pie chart background colors", () => {
    render(<StudentCharts students={students} />);

    const pieData = JSON.parse(
      screen.getByTestId("pie-chart").dataset.chart
    );

    expect(pieData.datasets[0].backgroundColor).toEqual([
      "#EF4444",
      "#F59E0B",
      "#3B82F6",
      "#10B981",
    ]);
  });
});
