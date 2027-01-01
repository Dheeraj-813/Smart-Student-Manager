import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import EditStudent from "../../src/Pages/EditStudent";
import {
  getStudentById,
  updateStudent,
} from "../../src/Services/StudentService";
import { toast } from "react-toastify";

const { navigateMock } = vi.hoisted(() => ({
  navigateMock: vi.fn(),
}));

vi.mock("../../src/Services/StudentService", () => ({
  getStudentById: vi.fn(),
  updateStudent: vi.fn(),
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mbaSubjects = [
  "Perspective Management",
  "Operations Management",
  "Marketing Management",
  "Business Communication",
  "Organizational Behaviour",
];

const mcaSubjects = [
  "Advanced Java",
  "Advanced DBMS",
  "Software Project Management",
  "Artificial Intelligence & Machine Learning (AI/ML)",
  "Information Security",
];

const defaultStudent = {
  _id: "student-123",
  name: "Rahul Sharma",
  age: 24,
  course: "MBA",
  subjects: mbaSubjects.map((subjectName, index) => ({
    subjectName,
    marks: [80, 90, 70, 60, 50][index],
  })),
};

const renderEditStudent = (studentId = "student-123") => {
  return render(
    <MemoryRouter initialEntries={[studentId ? `/edit/${studentId}` : "/edit"]}>
      <Routes>
        <Route path="/edit/:id" element={<EditStudent />} />
        <Route path="/edit" element={<EditStudent />} />
      </Routes>
    </MemoryRouter>,
  );
};

const loadStudent = async (student = defaultStudent) => {
  getStudentById.mockResolvedValue({
    success: true,
    data: student,
  });

  renderEditStudent();

  await screen.findByRole("heading", { name: "Edit Student" });
};

const changeField = (label, value) => {
  fireEvent.change(screen.getByLabelText(label), {
    target: { value },
  });
};

const changeSubjectMarks = (index, value) => {
  fireEvent.change(screen.getByLabelText(mbaSubjects[index]), {
    target: { value },
  });
};

describe("EditStudent Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getStudentById.mockResolvedValue({
      success: true,
      data: defaultStudent,
    });
    updateStudent.mockResolvedValue({
      success: true,
      data: defaultStudent,
    });
  });

  // Initial loading and fetching

  it("should display loading message while fetching student details", () => {
    getStudentById.mockReturnValue(new Promise(() => {}));

    renderEditStudent();

    expect(screen.getByText("Loading student details...")).toBeInTheDocument();
  });

  it("should fetch student details using the student ID", async () => {
    await loadStudent();

    expect(getStudentById).toHaveBeenCalledWith("student-123");
  });

  it("should display the existing student information", async () => {
    await loadStudent();

    expect(screen.getByLabelText("Student Name")).toHaveValue("Rahul Sharma");
    expect(screen.getByLabelText("Student Age")).toHaveValue(24);
    expect(screen.getByLabelText("Course")).toHaveValue("MBA");
  });

  it("should preserve existing subject marks when subjects match the course", async () => {
    await loadStudent();

    expect(screen.getByLabelText(mbaSubjects[0])).toHaveValue(80);
    expect(screen.getByLabelText(mbaSubjects[1])).toHaveValue(90);
    expect(screen.getByLabelText(mbaSubjects[2])).toHaveValue(70);
    expect(screen.getByLabelText(mbaSubjects[3])).toHaveValue(60);
    expect(screen.getByLabelText(mbaSubjects[4])).toHaveValue(50);
  });

  it("should initialize blank marks when existing subjects do not match the course", async () => {
    await loadStudent({
      ...defaultStudent,
      subjects: [
        {
          subjectName: "Old Subject",
          marks: 90,
        },
      ],
    });

    mbaSubjects.forEach((subject) => {
      expect(screen.getByLabelText(subject)).toHaveValue(null);
    });
  });

  it("should initialize blank marks when subjects are missing", async () => {
    await loadStudent({
      ...defaultStudent,
      subjects: undefined,
    });

    mbaSubjects.forEach((subject) => {
      expect(screen.getByLabelText(subject)).toHaveValue(null);
    });
  });

  it("should display an error when student details are not found", async () => {
    getStudentById.mockResolvedValue({
      success: false,
      data: null,
    });

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    renderEditStudent();

    expect(
      await screen.findByText("Student details not found."),
    ).toBeInTheDocument();

    expect(toast.error).toHaveBeenCalledWith("Unable to load student details.");

    consoleSpy.mockRestore();
  });

  it("should display the fetch error returned by the server", async () => {
    getStudentById.mockRejectedValue({
      response: {
        data: {
          message: "Unable to find this student.",
        },
      },
    });

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    renderEditStudent();

    expect(
      await screen.findByText("Unable to find this student."),
    ).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it("should display the default message when the fetch error has no message", async () => {
    getStudentById.mockRejectedValue(new Error(""));

    renderEditStudent();

    expect(
      await screen.findByText("Failed to load student details."),
    ).toBeInTheDocument();

    expect(toast.error).toHaveBeenCalledWith("Unable to load student details.");
  });

  it("should display the missing student ID message", () => {
    renderEditStudent(null);

    expect(screen.getByText("Student ID is missing.")).toBeInTheDocument();
    expect(getStudentById).not.toHaveBeenCalled();
  });

  // Form interactions

  it("should update the student name", async () => {
    await loadStudent();

    changeField("Student Name", "Amit Sharma");

    expect(screen.getByLabelText("Student Name")).toHaveValue("Amit Sharma");
  });

  it("should update the student age as a number", async () => {
    await loadStudent();

    changeField("Student Age", "25");

    expect(screen.getByLabelText("Student Age")).toHaveValue(25);
  });

  it("should update the student age to an empty value", async () => {
    await loadStudent();

    changeField("Student Age", "");

    expect(screen.getByLabelText("Student Age")).toHaveValue(null);
  });

  it("should reset subject marks when a different course is selected", async () => {
    await loadStudent();

    fireEvent.change(screen.getByLabelText("Course"), {
      target: { value: "MCA" },
    });

    expect(screen.getByLabelText("Course")).toHaveValue("MCA");

    mcaSubjects.forEach((subject) => {
      expect(screen.getByLabelText(subject)).toHaveValue(null);
    });
  });

  it("should preserve existing marks when the same course is selected", async () => {
    await loadStudent();

    fireEvent.change(screen.getByLabelText("Course"), {
      target: { value: "MBA" },
    });

    expect(screen.getByLabelText(mbaSubjects[0])).toHaveValue(80);
    expect(screen.getByLabelText(mbaSubjects[1])).toHaveValue(90);
  });

  it("should clear subjects when an empty course is selected", async () => {
    await loadStudent();

    fireEvent.change(screen.getByLabelText("Course"), {
      target: { value: "" },
    });

    expect(screen.queryByText("Subject Marks")).not.toBeInTheDocument();
  });

  it("should update subject marks as numbers", async () => {
    await loadStudent();

    changeSubjectMarks(0, "95");

    expect(screen.getByLabelText(mbaSubjects[0])).toHaveValue(95);
  });

  it("should allow a subject mark to be cleared", async () => {
    await loadStudent();

    changeSubjectMarks(0, "");

    expect(screen.getByLabelText(mbaSubjects[0])).toHaveValue(null);
  });

  // Total and percentage calculations

  it("should calculate and display total marks", async () => {
    await loadStudent();

    expect(screen.getByText("Total Marks: 350 / 500")).toBeInTheDocument();
  });

  it("should calculate and display percentage when all marks are valid", async () => {
    await loadStudent();

    expect(screen.getByText("Percentage: 70.00%")).toBeInTheDocument();
  });

  it("should display an incomplete message when a subject mark is missing", async () => {
    await loadStudent();

    changeSubjectMarks(0, "");

    expect(
      screen.getByText("Percentage: Complete all subject marks"),
    ).toBeInTheDocument();
  });

  it("should update total marks when a subject mark changes", async () => {
    await loadStudent();

    changeSubjectMarks(0, "100");

    expect(screen.getByText("Total Marks: 370 / 500")).toBeInTheDocument();
    expect(screen.getByText("Percentage: 74.00%")).toBeInTheDocument();
  });

  // Form validation

  it("should reject an empty student name", async () => {
    await loadStudent();

    changeField("Student Name", "   ");

    fireEvent.submit(
      screen
        .getByRole("button", {
          name: "Update Student",
        })
        .closest("form"),
    );

    expect(toast.error).toHaveBeenCalledWith(
      "Please enter a valid student name.",
    );
    expect(updateStudent).not.toHaveBeenCalled();
  });

  it.each(["17", "36", "24.5", ""])(
    "should reject invalid age: %s",
    async (age) => {
      await loadStudent();

      changeField("Student Age", age);

      fireEvent.submit(
        screen
          .getByRole("button", {
            name: "Update Student",
          })
          .closest("form"),
      );

      expect(toast.error).toHaveBeenCalledWith(
        "Age must be a whole number between 18 and 35.",
      );
      expect(updateStudent).not.toHaveBeenCalled();
    },
  );

  it.each(["18", "35"])("should accept valid age: %s", async (age) => {
    await loadStudent();

    changeField("Student Age", age);

    fireEvent.submit(
      screen
        .getByRole("button", {
          name: "Update Student",
        })
        .closest("form"),
    );

    await waitFor(() => {
      expect(updateStudent).toHaveBeenCalledWith(
        "student-123",
        expect.objectContaining({
          age: Number(age),
        }),
      );
    });
  });

  it("should reject a missing subject mark", async () => {
    await loadStudent();

    changeSubjectMarks(0, "");

    fireEvent.submit(
      screen
        .getByRole("button", {
          name: "Update Student",
        })
        .closest("form"),
    );

    expect(toast.error).toHaveBeenCalledWith(
      `Please enter valid marks between 0 and 100 for ${mbaSubjects[0]}.`,
    );
    expect(updateStudent).not.toHaveBeenCalled();
  });

  it.each(["-1", "101", "50.5"])(
    "should reject invalid subject marks: %s",
    async (marks) => {
      await loadStudent();

      changeSubjectMarks(0, marks);

      fireEvent.submit(
        screen
          .getByRole("button", {
            name: "Update Student",
          })
          .closest("form"),
      );

      expect(toast.error).toHaveBeenCalledWith(
        `Please enter valid marks between 0 and 100 for ${mbaSubjects[0]}.`,
      );
      expect(updateStudent).not.toHaveBeenCalled();
    },
  );

  it.each(["0", "100"])(
    "should accept valid subject marks: %s",
    async (marks) => {
      await loadStudent();

      changeSubjectMarks(0, marks);

      fireEvent.submit(
        screen
          .getByRole("button", {
            name: "Update Student",
          })
          .closest("form"),
      );

      await waitFor(() => {
        expect(updateStudent).toHaveBeenCalledWith(
          "student-123",
          expect.objectContaining({
            subjects: expect.arrayContaining([
              {
                subjectName: mbaSubjects[0],
                marks: Number(marks),
              },
            ]),
          }),
        );
      });
    },
  );

  // Successful update

  it("should update student details with the correct ID and data", async () => {
    await loadStudent();

    changeField("Student Name", "  Amit Sharma  ");
    changeField("Student Age", "25");
    changeSubjectMarks(0, "95");

    fireEvent.submit(
      screen
        .getByRole("button", {
          name: "Update Student",
        })
        .closest("form"),
    );

    await waitFor(() => {
      expect(updateStudent).toHaveBeenCalledWith(
        "student-123",
        expect.objectContaining({
          name: "Amit Sharma",
          age: 25,
          course: "MBA",
        }),
      );
    });

    expect(toast.success).toHaveBeenCalledWith("Student updated successfully!");
    expect(navigateMock).toHaveBeenCalledWith("/dashboard/Student");
  });

  it("should submit all updated subject marks", async () => {
    await loadStudent();

    changeSubjectMarks(0, "95");
    changeSubjectMarks(1, "85");

    fireEvent.submit(
      screen
        .getByRole("button", {
          name: "Update Student",
        })
        .closest("form"),
    );

    await waitFor(() => {
      expect(updateStudent).toHaveBeenCalledWith(
        "student-123",
        expect.objectContaining({
          subjects: expect.arrayContaining([
            {
              subjectName: mbaSubjects[0],
              marks: 95,
            },
            {
              subjectName: mbaSubjects[1],
              marks: 85,
            },
          ]),
        }),
      );
    });
  });

  it("should display the updating state while submitting", async () => {
    await loadStudent();

    updateStudent.mockReturnValue(new Promise(() => {}));

    fireEvent.submit(
      screen
        .getByRole("button", {
          name: "Update Student",
        })
        .closest("form"),
    );

    expect(
      await screen.findByRole("button", {
        name: "Updating...",
      }),
    ).toBeDisabled();
  });

  it("should prevent duplicate submissions while updating", async () => {
    await loadStudent();

    updateStudent.mockReturnValue(new Promise(() => {}));

    const form = screen
      .getByRole("button", {
        name: "Update Student",
      })
      .closest("form");

    fireEvent.submit(form);

    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: "Updating...",
        }),
      ).toBeDisabled();
    });

    fireEvent.submit(form);

    expect(updateStudent).toHaveBeenCalledTimes(1);
  });

  // Update failure

  it("should display an update error returned by the server", async () => {
    await loadStudent();

    updateStudent.mockRejectedValue({
      response: {
        data: {
          message: "Unable to update student.",
        },
      },
    });

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    fireEvent.submit(
      screen
        .getByRole("button", {
          name: "Update Student",
        })
        .closest("form"),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to update student.",
    );

    expect(toast.error).toHaveBeenCalledWith("Unable to update student.");

    consoleSpy.mockRestore();
  });

  it("should use the user-friendly error message when available", async () => {
    await loadStudent();

    updateStudent.mockRejectedValue({
      userMessage: "Please try again later.",
      message: "Request failed.",
    });

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    fireEvent.submit(
      screen
        .getByRole("button", {
          name: "Update Student",
        })
        .closest("form"),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Please try again later.",
    );

    consoleSpy.mockRestore();
  });

  it("should display the default message when the update error has no message", async () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    await loadStudent();

    updateStudent.mockRejectedValue(new Error(""));

    fireEvent.submit(
      screen
        .getByRole("button", {
          name: "Update Student",
        })
        .closest("form"),
    );

    expect(
      await screen.findByText("An error occurred while updating the student."),
    ).toBeInTheDocument();

    expect(toast.error).toHaveBeenCalledWith(
      "An error occurred while updating the student.",
    );

    consoleErrorSpy.mockRestore();
  });

  it("should re-enable the update button after an update failure", async () => {
    await loadStudent();

    updateStudent.mockRejectedValue(new Error("Update failed."));

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    fireEvent.submit(
      screen
        .getByRole("button", {
          name: "Update Student",
        })
        .closest("form"),
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: "Update Student",
        }),
      ).toBeEnabled();
    });

    consoleSpy.mockRestore();
  });
});
