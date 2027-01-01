import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import StudentReport from "../../src/Components/StudentReport";

const { mockUseAuth, mockGetStudentById, mockGetMyReport } = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
  mockGetStudentById: vi.fn(),
  mockGetMyReport: vi.fn(),
}));

vi.mock("../../src/Context/AuthContext", () => ({
  useAuth: mockUseAuth,
}));

vi.mock("../../src/Services/StudentService", () => ({
  getStudentById: mockGetStudentById,
  getMyReport: mockGetMyReport,
}));

const studentData = {
  name: "Dheeraj Parab",
  age: 30,
  course: "MCA",
  subjects: [
    { subjectName: "JavaScript", marks: 90 },
    { subjectName: "ReactJS", marks: 80 },
    { subjectName: "NodeJS", marks: 70 },
    { subjectName: "MongoDB", marks: 60 },
    { subjectName: "ExpressJS", marks: 50 },
  ],
};

function renderStudentReport(
  user = { role: "student" },
  route = "/dashboard/StudentReport",
) {
  mockUseAuth.mockReturnValue({ user });

  return render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route
          path="/dashboard/StudentReport/:id?"
          element={<StudentReport />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("StudentReport Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should display the loading message while fetching the report", () => {
    mockGetMyReport.mockReturnValue(new Promise(() => {}));

    renderStudentReport();

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("should fetch the logged-in student's own report", async () => {
    mockGetMyReport.mockResolvedValue({
      data: studentData,
    });

    renderStudentReport({ role: "student" });

    await waitFor(() => {
      expect(mockGetMyReport).toHaveBeenCalledTimes(1);
    });

    expect(mockGetStudentById).not.toHaveBeenCalled();
    expect(await screen.findByText("Dheeraj Parab")).toBeInTheDocument();
  });

  it("should fetch a selected student's report for an admin", async () => {
    mockGetStudentById.mockResolvedValue({
      data: studentData,
    });

    renderStudentReport({ role: "admin" }, "/dashboard/StudentReport/123");

    await waitFor(() => {
      expect(mockGetStudentById).toHaveBeenCalledWith("123");
    });

    expect(mockGetMyReport).not.toHaveBeenCalled();
    expect(await screen.findByText("Dheeraj Parab")).toBeInTheDocument();
  });

  it("should fetch a selected student's report for a teacher", async () => {
    mockGetStudentById.mockResolvedValue({
      data: studentData,
    });

    renderStudentReport({ role: "teacher" }, "/dashboard/StudentReport/123");

    await waitFor(() => {
      expect(mockGetStudentById).toHaveBeenCalledWith("123");
    });

    expect(mockGetMyReport).not.toHaveBeenCalled();
  });

  it("should redirect a student from a selected student report URL to their own report", async () => {
    mockGetMyReport.mockResolvedValue({
      data: studentData,
    });

    renderStudentReport({ role: "student" }, "/dashboard/StudentReport/123");

    await waitFor(() => {
      expect(mockGetMyReport).toHaveBeenCalledTimes(1);
    });

    expect(mockGetStudentById).not.toHaveBeenCalled();
    expect(await screen.findByText("Dheeraj Parab")).toBeInTheDocument();
  });

  it("should display an error when an admin has no student ID", async () => {
    renderStudentReport({ role: "admin" });

    expect(
      await screen.findByText(
        "Student report is not available for this route.",
      ),
    ).toBeInTheDocument();

    expect(mockGetStudentById).not.toHaveBeenCalled();
  });

  it("should display an error when the report API request fails", async () => {
    mockGetMyReport.mockRejectedValue(new Error("Failed to load report"));

    renderStudentReport();

    expect(
      await screen.findByText("Failed to load report"),
    ).toBeInTheDocument();
  });

  it("should display the server error message when available", async () => {
    mockGetMyReport.mockRejectedValue({
      response: {
        data: {
          message: "Student report not found",
        },
      },
    });

    renderStudentReport();

    expect(
      await screen.findByText("Student report not found"),
    ).toBeInTheDocument();
  });

  it("should display an error when the report data is invalid", async () => {
    mockGetMyReport.mockResolvedValue({
      data: {
        name: "Dheeraj Parab",
        subjects: "Invalid subjects",
      },
    });

    renderStudentReport();

    expect(
      await screen.findByText("Invalid student report data received."),
    ).toBeInTheDocument();
  });

  it("should display the student information", async () => {
    mockGetMyReport.mockResolvedValue({
      data: studentData,
    });

    renderStudentReport();

    expect(await screen.findByText("Dheeraj Parab")).toBeInTheDocument();

    expect(screen.getByText("30")).toBeInTheDocument();
    expect(screen.getByText("MCA")).toBeInTheDocument();
    expect(screen.getByText("Student Performance Report")).toBeInTheDocument();
  });

  it("should display the subject-wise marks table", async () => {
    mockGetMyReport.mockResolvedValue({
      data: studentData,
    });

    renderStudentReport();

    expect(
      await screen.findByRole("heading", {
        name: "Subject-wise Marks",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("JavaScript")).toBeInTheDocument();
    expect(screen.getByText("ReactJS")).toBeInTheDocument();
    expect(screen.getByText("NodeJS")).toBeInTheDocument();
    expect(screen.getByText("MongoDB")).toBeInTheDocument();
    expect(screen.getByText("ExpressJS")).toBeInTheDocument();

    expect(screen.getByText("Maximum Marks")).toBeInTheDocument();
    expect(screen.getByText("Percentage")).toBeInTheDocument();
  });

  it("should calculate total marks, percentage, average grade and result correctly", async () => {
    mockGetMyReport.mockResolvedValue({
      data: studentData,
    });

    renderStudentReport();

    expect(await screen.findByText("350")).toBeInTheDocument();
    const percentageElements = screen.getAllByText("70.00%");
    expect(percentageElements.length).toBeGreaterThan(0);
    const gradeElements = screen.getAllByText("B+");
    expect(gradeElements.length).toBeGreaterThan(0);

    expect(screen.getAllByText("PASS").length).toBeGreaterThan(0);
  });

  it("should display the correct subject grades", async () => {
    mockGetMyReport.mockResolvedValue({
      data: studentData,
    });

    renderStudentReport();

    await screen.findByText("Dheeraj Parab");

    const rows = screen.getAllByRole("row");

    expect(rows[1]).toHaveTextContent("JavaScript");
    expect(rows[1]).toHaveTextContent("A+");

    expect(rows[2]).toHaveTextContent("ReactJS");
    expect(rows[2]).toHaveTextContent("A");

    expect(rows[3]).toHaveTextContent("NodeJS");
    expect(rows[3]).toHaveTextContent("B+");

    expect(rows[4]).toHaveTextContent("MongoDB");
    expect(rows[4]).toHaveTextContent("B");

    expect(rows[5]).toHaveTextContent("ExpressJS");
    expect(rows[5]).toHaveTextContent("C");
  });

  it("should display FAIL when a subject has marks below 35", async () => {
    const failedReport = {
      ...studentData,
      subjects: [
        { subjectName: "Subject 1", marks: 90 },
        { subjectName: "Subject 2", marks: 80 },
        { subjectName: "Subject 3", marks: 70 },
        { subjectName: "Subject 4", marks: 60 },
        { subjectName: "Subject 5", marks: 34 },
      ],
    };

    mockGetMyReport.mockResolvedValue({
      data: failedReport,
    });

    renderStudentReport();

    const failElements = await screen.findAllByText("FAIL");
    expect(failElements.length).toBeGreaterThan(0);
  });

  it("should display grade D and PASS when all subjects have at least 35 marks", async () => {
    const passedReport = {
      ...studentData,
      subjects: [
        { subjectName: "Subject 1", marks: 35 },
        { subjectName: "Subject 2", marks: 40 },
        { subjectName: "Subject 3", marks: 45 },
        { subjectName: "Subject 4", marks: 50 },
        { subjectName: "Subject 5", marks: 55 },
      ],
    };

    mockGetMyReport.mockResolvedValue({
      data: passedReport,
    });

    renderStudentReport();

    const rows = await screen.findAllByRole("row");

    expect(rows[1]).toHaveTextContent("D");
    const passElements = await screen.findAllByText("PASS");

    expect(passElements.length).toBeGreaterThan(0);
  });

  it("should display an incomplete report when fewer than five subjects are available", async () => {
    const incompleteReport = {
      ...studentData,
      subjects: [
        { subjectName: "JavaScript", marks: 80 },
        { subjectName: "ReactJS", marks: 70 },
      ],
    };

    mockGetMyReport.mockResolvedValue({
      data: incompleteReport,
    });

    renderStudentReport();

    const incompleteElements = await screen.findAllByText("Incomplete");

    expect(incompleteElements).toHaveLength(2);

    expect(screen.getByText("INCOMPLETE")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();

    expect(
      screen.getByText(/academic report is incomplete/i),
    ).toBeInTheDocument();
  });

  it("should display the report date and authorized signature", async () => {
    mockGetMyReport.mockResolvedValue({
      data: studentData,
    });

    renderStudentReport();

    await screen.findByText("Dheeraj Parab");

    expect(screen.getByText("Report Date")).toBeInTheDocument();

    expect(
      screen.getByText(new Date().toLocaleDateString()),
    ).toBeInTheDocument();

    expect(screen.getByText("Authorized Signature")).toBeInTheDocument();
  });

  it("should display all five subjects in the report summary", async () => {
    mockGetMyReport.mockResolvedValue({
      data: studentData,
    });

    renderStudentReport();

    await screen.findByText("Dheeraj Parab");

    expect(screen.getByText("Subjects")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();

    expect(screen.getByText("Performance Summary")).toBeInTheDocument();
  });
});
