import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Student from "../../src/Pages/Student";
import {
  getAllStudents,
  deleteStudent,
} from "../../src/Services/StudentService";
import { toast } from "react-toastify";

const { useAuthMock } = vi.hoisted(() => ({
  useAuthMock: vi.fn(),
}));

vi.mock("../../src/Services/StudentService", () => ({
  getAllStudents: vi.fn(),
  deleteStudent: vi.fn(),
}));

vi.mock("../../src/Context/AuthContext", () => ({
  useAuth: useAuthMock,
}));

vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const subjects = [
  "Perspective Management",
  "Operations Management",
  "Marketing Management",
  "Business Communication",
  "Organizational Behaviour",
];

const createStudent = (overrides = {}) => ({
  _id: "student-1",
  name: "Rahul Sharma",
  age: 24,
  course: "MBA",
  marks: 350,
  subjects: subjects.map((subjectName, index) => ({
    subjectName,
    marks: [80, 90, 70, 60, 50][index],
  })),
  ...overrides,
});

const defaultStudents = [
  createStudent(),
  createStudent({
    _id: "student-2",
    name: "Priya Patel",
    age: 23,
    course: "MCA",
    marks: 400,
  }),
  createStudent({
    _id: "student-3",
    name: "Amit Sharma",
    age: 25,
    course: "MCOM",
    marks: 300,
  }),
];

const renderStudent = (role = "admin") => {
  useAuthMock.mockReturnValue({
    user: { role },
  });

  return render(
    <MemoryRouter>
      <Student />
    </MemoryRouter>,
  );
};

const loadStudents = async (students = defaultStudents, role = "admin") => {
  getAllStudents.mockResolvedValue({
    success: true,
    data: students,
  });

  renderStudent(role);

  await screen.findByRole("heading", { name: "Student List" });
};

const expandStudent = async (name = "Rahul Sharma") => {
  const expandButton = await screen.findByRole("button", {
    name: `Expand ${name} subject details`,
  });

  fireEvent.click(expandButton);
};

describe("Student Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    getAllStudents.mockResolvedValue({
      success: true,
      data: defaultStudents,
    });

    deleteStudent.mockResolvedValue({
      success: true,
    });

    useAuthMock.mockReturnValue({
      user: { role: "admin" },
    });
  });

  // Student fetching and loading

  it("should display loading message while fetching students", () => {
    getAllStudents.mockReturnValue(new Promise(() => {}));

    renderStudent();

    expect(screen.getByText("Loading students...")).toBeInTheDocument();
  });

  it("should fetch all students from the service", async () => {
    await loadStudents();

    expect(getAllStudents).toHaveBeenCalledTimes(1);
  });

  it("should display the student list heading", async () => {
    await loadStudents();

    expect(
      screen.getByRole("heading", { name: "Student List" }),
    ).toBeInTheDocument();
  });

  it("should display student information in the table", async () => {
    await loadStudents();

    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    expect(screen.getByText("Priya Patel")).toBeInTheDocument();
    expect(screen.getByText("Amit Sharma")).toBeInTheDocument();

    expect(screen.getByText("24")).toBeInTheDocument();
    expect(screen.getByText("MBA")).toBeInTheDocument();
    expect(screen.getByText("350")).toBeInTheDocument();
  });

  it("should display no students found when the list is empty", async () => {
    await loadStudents([]);

    expect(screen.getByText("No students found.")).toBeInTheDocument();
  });

  it("should display an error when the response is unsuccessful", async () => {
    getAllStudents.mockResolvedValue({
      success: false,
      data: [],
    });

    renderStudent();

    expect(
      await screen.findByText("Unable to load students."),
    ).toBeInTheDocument();
  });

  it("should display an error when the response data is not an array", async () => {
    getAllStudents.mockResolvedValue({
      success: true,
      data: null,
    });

    renderStudent();

    expect(
      await screen.findByText("Unable to load students."),
    ).toBeInTheDocument();
  });

  it("should display a user-friendly error when fetching fails", async () => {
    getAllStudents.mockRejectedValue({
      userMessage: "Unable to connect to the server.",
    });

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    renderStudent();

    expect(
      await screen.findByText("Unable to connect to the server."),
    ).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it("should display a generic error when fetching fails without a user message", async () => {
    getAllStudents.mockRejectedValue(new Error("Network error"));

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    renderStudent();

    expect(
      await screen.findByText("Something went wrong."),
    ).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  // Role-based permissions

  it("should allow admin to edit and delete students", async () => {
    await loadStudents(defaultStudents, "admin");

    expect(screen.getAllByRole("link", { name: /Edit/ })).toHaveLength(3);

    expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(3);
  });

  it("should allow teacher to edit students but not delete them", async () => {
    await loadStudents(defaultStudents, "teacher");

    expect(screen.getAllByRole("link", { name: /Edit/ })).toHaveLength(3);

    expect(
      screen.queryByRole("button", { name: "Delete" }),
    ).not.toBeInTheDocument();
  });

  it("should give students view-only access", async () => {
    await loadStudents(defaultStudents, "student");

    expect(
      screen.queryByRole("link", { name: /Edit/ }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: "Delete" }),
    ).not.toBeInTheDocument();

    expect(screen.getAllByText("View only")).toHaveLength(3);
  });

  it("should handle uppercase role names", async () => {
    await loadStudents(defaultStudents, "ADMIN");

    expect(screen.getAllByRole("link", { name: /Edit/ })).toHaveLength(3);

    expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(3);
  });

  it("should generate the correct edit link for each student", async () => {
    await loadStudents();

    const editLinks = screen.getAllByRole("link", { name: /Edit/ });

    expect(editLinks).toHaveLength(3);

    expect(editLinks[0]).toHaveAttribute(
      "href",
      "/dashboard/EditStudent/student-1",
    );

    expect(editLinks[1]).toHaveAttribute(
      "href",
      "/dashboard/EditStudent/student-2",
    );

    expect(editLinks[2]).toHaveAttribute(
      "href",
      "/dashboard/EditStudent/student-3",
    );
  });

  // Search functionality

  it("should display the student search input", async () => {
    await loadStudents();

    expect(
      screen.getByRole("textbox", {
        name: "Search students by name",
      }),
    ).toBeInTheDocument();
  });

  it("should update the search input value", async () => {
    await loadStudents();

    const searchInput = screen.getByRole("textbox", {
      name: "Search students by name",
    });

    fireEvent.change(searchInput, {
      target: { value: "Rahul" },
    });

    expect(searchInput).toHaveValue("Rahul");
  });

  it("should filter students by name after clicking Search", async () => {
    await loadStudents();

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Search students by name",
      }),
      {
        target: { value: "Rahul" },
      },
    );

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    expect(screen.queryByText("Priya Patel")).not.toBeInTheDocument();
    expect(screen.queryByText("Amit Sharma")).not.toBeInTheDocument();
  });

  it("should search names without case sensitivity", async () => {
    await loadStudents();

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Search students by name",
      }),
      {
        target: { value: "rahul" },
      },
    );

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
  });

  it("should display no students found for an unmatched search", async () => {
    await loadStudents();

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Search students by name",
      }),
      {
        target: { value: "Unknown Student" },
      },
    );

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("No students found.")).toBeInTheDocument();
  });

  it("should not apply the search until Search is clicked", async () => {
    await loadStudents();

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Search students by name",
      }),
      {
        target: { value: "Rahul" },
      },
    );

    expect(screen.getByText("Priya Patel")).toBeInTheDocument();
  });

  it("should show all students again when the search is cleared", async () => {
    await loadStudents();

    const searchInput = screen.getByRole("textbox", {
      name: "Search students by name",
    });

    fireEvent.change(searchInput, {
      target: { value: "Rahul" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    fireEvent.change(searchInput, {
      target: { value: "" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    expect(screen.getByText("Priya Patel")).toBeInTheDocument();
    expect(screen.getByText("Amit Sharma")).toBeInTheDocument();
  });

  // Pagination

  it("should display five students per page", async () => {
    const students = Array.from({ length: 12 }, (_, index) =>
      createStudent({
        _id: `student-${index + 1}`,
        name: `Student ${index + 1}`,
      }),
    );

    await loadStudents(students);

    expect(screen.getAllByRole("button", { name: /Expand/ })).toHaveLength(5);
  });

  it("should display pagination when more than five students exist", async () => {
    const students = Array.from({ length: 6 }, (_, index) =>
      createStudent({
        _id: `student-${index + 1}`,
        name: `Student ${index + 1}`,
      }),
    );

    await loadStudents(students);

    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2" })).toBeInTheDocument();
  });

  it("should navigate to the next page", async () => {
    const students = Array.from({ length: 8 }, (_, index) =>
      createStudent({
        _id: `student-${index + 1}`,
        name: `Student ${index + 1}`,
      }),
    );

    await loadStudents(students);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByText("Student 6")).toBeInTheDocument();
    expect(screen.getByText("Student 8")).toBeInTheDocument();
    expect(screen.queryByText("Student 1")).not.toBeInTheDocument();
  });

  it("should navigate to the previous page", async () => {
    const students = Array.from({ length: 8 }, (_, index) =>
      createStudent({
        _id: `student-${index + 1}`,
        name: `Student ${index + 1}`,
      }),
    );

    await loadStudents(students);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous" }));

    expect(screen.getByText("Student 1")).toBeInTheDocument();
    expect(screen.queryByText("Student 6")).not.toBeInTheDocument();
  });

  it("should disable Next on the last page", async () => {
    const students = Array.from({ length: 6 }, (_, index) =>
      createStudent({
        _id: `student-${index + 1}`,
        name: `Student ${index + 1}`,
      }),
    );

    await loadStudents(students);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Previous" })).toBeEnabled();
  });

  it("should navigate directly to a selected page", async () => {
    const students = Array.from({ length: 12 }, (_, index) =>
      createStudent({
        _id: `student-${index + 1}`,
        name: `Student ${index + 1}`,
      }),
    );

    await loadStudents(students);

    fireEvent.click(screen.getByRole("button", { name: "3" }));

    expect(screen.getByText("Student 11")).toBeInTheDocument();
    expect(screen.getByText("Student 12")).toBeInTheDocument();
  });

  it("should reset pagination to the first page after searching", async () => {
    const students = Array.from({ length: 12 }, (_, index) =>
      createStudent({
        _id: `student-${index + 1}`,
        name: `Student ${index + 1}`,
      }),
    );

    await loadStudents(students);

    fireEvent.click(screen.getByRole("button", { name: "3" }));

    const searchInput = screen.getByRole("textbox", {
      name: "Search students by name",
    });

    fireEvent.change(searchInput, {
      target: { value: "Student 1" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("Student 1")).toBeInTheDocument();
  });

  it("should display valid results when searching from a later page", async () => {
    const students = Array.from({ length: 12 }, (_, index) =>
      createStudent({
        _id: `student-${index + 1}`,
        name: `Student ${index + 1}`,
      }),
    );

    await loadStudents(students);

    // Navigate to page 3.
    fireEvent.click(screen.getByRole("button", { name: "3" }));

    // Search for a student that exists on page 1.
    const searchInput = screen.getByRole("textbox", {
      name: "Search students by name",
    });

    fireEvent.change(searchInput, {
      target: { value: "Student 1" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    // The matching student should remain visible.
    expect(screen.getByText("Student 1")).toBeInTheDocument();

    // Pagination should disappear because only one result remains.
    expect(
      screen.queryByRole("button", { name: "Previous" }),
    ).not.toBeInTheDocument();
  });

  // Expandable subject details

  it("should expand student subject details", async () => {
    await loadStudents();

    await expandStudent();

    expect(
      screen.getByRole("heading", {
        name: "MBA — Subject Marks",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText(subjects[0])).toBeInTheDocument();
  });

  it("should collapse student subject details", async () => {
    await loadStudents();

    await expandStudent();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Collapse Rahul Sharma subject details",
      }),
    );

    expect(
      screen.queryByRole("heading", {
        name: "MBA — Subject Marks",
      }),
    ).not.toBeInTheDocument();
  });

  it("should display subject marks and pass/fail status", async () => {
    await loadStudents();

    await expandStudent();

    expect(screen.getByText("80 / 100")).toBeInTheDocument();
    expect(screen.getByText("90 / 100")).toBeInTheDocument();

    const passStatus = screen.getAllByText("Pass");

    expect(passStatus.length).toBeGreaterThan(0);
  });

  it("should display total marks, average, grade and overall result", async () => {
    await loadStudents();

    await expandStudent();

    expect(screen.getByText("350 / 500")).toBeInTheDocument();
    expect(screen.getByText("70.00 / 100")).toBeInTheDocument();

    const gradeCard = screen.getByText("Grade").parentElement;
    expect(within(gradeCard).getByText("B+")).toBeInTheDocument();

    const resultCard = screen.getByText("Overall Result").parentElement;
    expect(within(resultCard).getByText("Pass")).toBeInTheDocument();
  });

  it.each([
    [95, "A+"],
    [85, "A"],
    [75, "B+"],
    [65, "B"],
    [55, "C"],
    [40, "D"],
    [30, "F"],
  ])("should calculate grade %s correctly", async (marks, expectedGrade) => {
    const student = createStudent({
      subjects: subjects.map((subjectName) => ({
        subjectName,
        marks,
      })),
    });

    await loadStudents([student]);

    await expandStudent();

    const gradeCard = screen.getByText("Grade").parentElement;

    expect(within(gradeCard).getByText(expectedGrade)).toBeInTheDocument();
  });

  it("should display Fail when a subject mark is below 35", async () => {
    const student = createStudent({
      subjects: subjects.map((subjectName, index) => ({
        subjectName,
        marks: [80, 90, 70, 60, 20][index],
      })),
    });

    await loadStudents([student]);

    await expandStudent();

    const resultCard = screen.getByText("Overall Result").parentElement;

    expect(within(resultCard).getByText("Fail")).toBeInTheDocument();
  });

  it("should display unavailable message when subject data is incomplete", async () => {
    const student = createStudent({
      subjects: [
        {
          subjectName: "Perspective Management",
          marks: 80,
        },
      ],
    });

    await loadStudents([student]);

    await expandStudent();

    expect(
      screen.getByText("Subject marks are not available for this student."),
    ).toBeInTheDocument();
  });

  // Student deletion

  it("should ask for confirmation before deleting a student", async () => {
    await loadStudents();

    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);

    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);

    expect(confirmSpy).toHaveBeenCalledWith(
      "Are you sure you want to delete this student?",
    );

    expect(deleteStudent).not.toHaveBeenCalled();

    confirmSpy.mockRestore();
  });

  it("should cancel deletion when confirmation is rejected", async () => {
    await loadStudents();

    vi.spyOn(window, "confirm").mockReturnValue(false);

    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);

    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    expect(deleteStudent).not.toHaveBeenCalled();

    vi.restoreAllMocks();
  });

  it("should delete a student after confirmation", async () => {
    await loadStudents();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);

    await waitFor(() => {
      expect(deleteStudent).toHaveBeenCalledWith("student-1");
    });

    await waitFor(() => {
      expect(screen.queryByText("Rahul Sharma")).not.toBeInTheDocument();
    });

    expect(toast.success).toHaveBeenCalledWith("Student deleted successfully!");

    vi.restoreAllMocks();
  });

  it("should display deleting state while deletion is in progress", async () => {
    await loadStudents();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    deleteStudent.mockReturnValue(new Promise(() => {}));

    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);

    expect(
      await screen.findByRole("button", { name: "Deleting..." }),
    ).toBeDisabled();

    vi.restoreAllMocks();
  });

  it("should display an error when deletion fails", async () => {
    await loadStudents();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    deleteStudent.mockRejectedValue({
      userMessage: "Unable to delete this student.",
    });

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Unable to delete this student.",
      );
    });

    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();

    consoleSpy.mockRestore();
    vi.restoreAllMocks();
  });

  it("should display a generic error when deletion fails without a user message", async () => {
    await loadStudents();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    deleteStudent.mockRejectedValue(new Error("Request failed"));

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Failed to delete student. Please try again.",
      );
    });

    consoleSpy.mockRestore();
    vi.restoreAllMocks();
  });

  it("should close expanded details when the expanded student is deleted", async () => {
    await loadStudents();

    await expandStudent();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);

    await waitFor(() => {
      expect(screen.queryByText("Rahul Sharma")).not.toBeInTheDocument();
    });

    expect(
      screen.queryByRole("heading", {
        name: "MBA — Subject Marks",
      }),
    ).not.toBeInTheDocument();

    vi.restoreAllMocks();
  });

  it("should prevent multiple simultaneous delete requests", async () => {
    await loadStudents();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    deleteStudent.mockReturnValue(new Promise(() => {}));

    const deleteButtons = screen.getAllByRole("button", {
      name: "Delete",
    });

    // Start deleting the first student.
    fireEvent.click(deleteButtons[0]);

    // All delete buttons should become disabled.
    expect(deleteButtons[0]).toBeDisabled();
    expect(deleteButtons[1]).toBeDisabled();

    // Attempt to delete another student.
    fireEvent.click(deleteButtons[1]);

    // Only the first delete request should be triggered.
    expect(deleteStudent).toHaveBeenCalledTimes(1);
    expect(deleteStudent).toHaveBeenCalledWith("student-1");

    vi.restoreAllMocks();
  });
});
