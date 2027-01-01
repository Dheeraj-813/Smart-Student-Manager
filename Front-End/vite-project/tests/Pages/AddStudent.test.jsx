
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import AddStudent from "../../src/Pages/AddStudent";

const { mockAddStudent, mockNavigate, mockToastSuccess, mockToastError } =
  vi.hoisted(() => ({
    mockAddStudent: vi.fn(),
    mockNavigate: vi.fn(),
    mockToastSuccess: vi.fn(),
    mockToastError: vi.fn(),
  }));

vi.mock("../../src/Services/StudentService", () => ({
  addStudent: mockAddStudent,
}));

vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock("react-toastify", () => ({
  toast: {
    success: mockToastSuccess,
    error: mockToastError,
  },
}));

describe("AddStudent Page", () => {
  const validStudent = {
    name: "Rahul Sharma",
    age: "25",
    course: "MCA",
    marks: ["85", "90", "75", "80", "95"],
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockAddStudent.mockResolvedValue({
      data: {
        name: "Rahul Sharma",
      },
    });
  });

  const fillValidForm = async (user) => {
    await user.type(screen.getByLabelText("Student Name"), validStudent.name);
    await user.type(screen.getByLabelText("Age"), validStudent.age);

    await user.selectOptions(screen.getByLabelText("Course"), "MCA");

    const marks = screen.getAllByPlaceholderText("Enter marks (0–100)");

    for (let i = 0; i < marks.length; i++) {
      await user.type(marks[i], validStudent.marks[i]);
    }
  };

  it("should render the Add Student heading", () => {
    render(<AddStudent />);

    expect(
      screen.getByRole("heading", { name: "Add Student" })
    ).toBeInTheDocument();
  });

  it("should render all initial form fields", () => {
    render(<AddStudent />);

    expect(screen.getByLabelText("Student Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Age")).toBeInTheDocument();
    expect(screen.getByLabelText("Course")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Add Student" })
    ).toBeInTheDocument();
  });

  it("should display the initial empty form values", () => {
    render(<AddStudent />);

    expect(screen.getByLabelText("Student Name")).toHaveValue("");
    expect(screen.getByLabelText("Age")).toHaveValue(null);
    expect(screen.getByLabelText("Course")).toHaveValue("");
  });

  it("should update the student name input", async () => {
    const user = userEvent.setup();

    render(<AddStudent />);

    const nameInput = screen.getByLabelText("Student Name");

    await user.type(nameInput, "Rahul Sharma");

    expect(nameInput).toHaveValue("Rahul Sharma");
  });

  it("should update the age input as a number", async () => {
    const user = userEvent.setup();

    render(<AddStudent />);

    const ageInput = screen.getByLabelText("Age");

    await user.type(ageInput, "25");

    expect(ageInput).toHaveValue(25);
  });

  it("should display five subjects when MBA is selected", async () => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await user.selectOptions(screen.getByLabelText("Course"), "MBA");

    expect(screen.getAllByPlaceholderText("Enter marks (0–100)")).toHaveLength(5);

    expect(screen.getByLabelText("Perspective Management")).toBeInTheDocument();
    expect(screen.getByLabelText("Operations Management")).toBeInTheDocument();
    expect(screen.getByLabelText("Marketing Management")).toBeInTheDocument();
    expect(screen.getByLabelText("Business Communication")).toBeInTheDocument();
    expect(screen.getByLabelText("Organizational Behaviour")).toBeInTheDocument();
  });

  it("should display five subjects when MCA is selected", async () => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await user.selectOptions(screen.getByLabelText("Course"), "MCA");

    expect(screen.getAllByPlaceholderText("Enter marks (0–100)")).toHaveLength(5);

    expect(screen.getByLabelText("Advanced Java")).toBeInTheDocument();
    expect(screen.getByLabelText("Advanced DBMS")).toBeInTheDocument();
    expect(screen.getByLabelText("Software Project Management")).toBeInTheDocument();
    expect(
      screen.getByLabelText(
        "Artificial Intelligence & Machine Learning (AI/ML)"
      )
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Information Security")).toBeInTheDocument();
  });

  it.each([
    ["MCOM", "Strategic Management"],
    ["MScIT", "Cloud Computing"],
    ["MTech", "Parallel Computing"],
  ])("should display the correct subjects for %s course", async (course, subject) => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await user.selectOptions(screen.getByLabelText("Course"), course);

    expect(screen.getAllByPlaceholderText("Enter marks (0–100)")).toHaveLength(5);
    expect(screen.getByLabelText(subject)).toBeInTheDocument();
  });

  it("should update subject marks", async () => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await user.selectOptions(screen.getByLabelText("Course"), "MCA");

    const marksInputs = screen.getAllByPlaceholderText("Enter marks (0–100)");

    await user.type(marksInputs[0], "85");

    expect(marksInputs[0]).toHaveValue(85);
  });

  it("should reset subject marks when another course is selected", async () => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await user.selectOptions(screen.getByLabelText("Course"), "MCA");

    const firstMarksInput = screen.getAllByPlaceholderText("Enter marks (0–100)")[0];

    await user.type(firstMarksInput, "85");

    expect(firstMarksInput).toHaveValue(85);

    await user.selectOptions(screen.getByLabelText("Course"), "MBA");

    const newMarksInputs = screen.getAllByPlaceholderText("Enter marks (0–100)");

    expect(newMarksInputs).toHaveLength(5);
    expect(newMarksInputs[0]).toHaveValue(null);
    expect(screen.getByLabelText("Perspective Management")).toBeInTheDocument();
  });

  it("should show validation error when student name contains only spaces", () => {
    render(<AddStudent />);

    fireEvent.change(screen.getByLabelText("Student Name"), {
      target: { value: "   " },
    });

    fireEvent.change(screen.getByLabelText("Age"), {
      target: { value: "25" },
    });

    fireEvent.submit(screen.getByRole("button", { name: "Add Student" }).closest("form"));

    expect(mockToastError).toHaveBeenCalledWith(
      "Please enter a valid student name."
    );

    expect(mockAddStudent).not.toHaveBeenCalled();
  });

  it.each(["17", "36", "25.5"])(
    "should reject invalid age %s",
    (age) => {
      render(<AddStudent />);

      fireEvent.change(screen.getByLabelText("Student Name"), {
        target: { value: "Rahul Sharma" },
      });

      fireEvent.change(screen.getByLabelText("Age"), {
        target: { value: age },
      });

      fireEvent.submit(
        screen.getByRole("button", { name: "Add Student" }).closest("form")
      );

      expect(mockToastError).toHaveBeenCalledWith(
        "Age must be a whole number between 18 and 35."
      );

      expect(mockAddStudent).not.toHaveBeenCalled();
    }
  );

  it("should reject submission when no course with five subjects is selected", () => {
    render(<AddStudent />);

    fireEvent.change(screen.getByLabelText("Student Name"), {
      target: { value: "Rahul Sharma" },
    });

    fireEvent.change(screen.getByLabelText("Age"), {
      target: { value: "25" },
    });

    fireEvent.submit(
      screen.getByRole("button", { name: "Add Student" }).closest("form")
    );

    expect(mockToastError).toHaveBeenCalledWith(
      "Please select a course with five subjects."
    );

    expect(mockAddStudent).not.toHaveBeenCalled();
  });

  it("should reject submission when subject marks are missing", async () => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await user.type(screen.getByLabelText("Student Name"), "Rahul Sharma");
    await user.type(screen.getByLabelText("Age"), "25");
    await user.selectOptions(screen.getByLabelText("Course"), "MCA");

    fireEvent.submit(
      screen.getByRole("button", { name: "Add Student" }).closest("form")
    );

    expect(mockToastError).toHaveBeenCalledWith(
      "Please enter valid marks between 0 and 100 for Advanced Java."
    );

    expect(mockAddStudent).not.toHaveBeenCalled();
  });

  it.each(["101", "-1", "85.5"])(
    "should reject invalid subject marks %s",
    async (invalidMarks) => {
      const user = userEvent.setup();

      render(<AddStudent />);

      await user.type(screen.getByLabelText("Student Name"), "Rahul Sharma");
      await user.type(screen.getByLabelText("Age"), "25");
      await user.selectOptions(screen.getByLabelText("Course"), "MCA");

      const marksInputs = screen.getAllByPlaceholderText("Enter marks (0–100)");

      for (let i = 0; i < marksInputs.length; i++) {
        await user.type(marksInputs[i], i === 0 ? invalidMarks : "80");
      }

      fireEvent.submit(
        screen.getByRole("button", { name: "Add Student" }).closest("form")
      );

      expect(mockToastError).toHaveBeenCalledWith(
        "Please enter valid marks between 0 and 100 for Advanced Java."
      );

      expect(mockAddStudent).not.toHaveBeenCalled();
    }
  );

  it("should submit the correct student data successfully", async () => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: "Add Student" }));

    await waitFor(() => {
      expect(mockAddStudent).toHaveBeenCalledWith({
        name: "Rahul Sharma",
        age: 25,
        course: "MCA",
        subjects: [
          { subjectName: "Advanced Java", marks: 85 },
          { subjectName: "Advanced DBMS", marks: 90 },
          { subjectName: "Software Project Management", marks: 75 },
          {
            subjectName:
              "Artificial Intelligence & Machine Learning (AI/ML)",
            marks: 80,
          },
          { subjectName: "Information Security", marks: 95 },
        ],
      });
    });
  });

  it("should trim student name before submitting", async () => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await user.type(screen.getByLabelText("Student Name"), "  Rahul Sharma  ");
    await user.type(screen.getByLabelText("Age"), "25");
    await user.selectOptions(screen.getByLabelText("Course"), "MCA");

    const marksInputs = screen.getAllByPlaceholderText("Enter marks (0–100)");

    for (const input of marksInputs) {
      await user.type(input, "80");
    }

    await user.click(screen.getByRole("button", { name: "Add Student" }));

    await waitFor(() => {
      expect(mockAddStudent).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Rahul Sharma",
        })
      );
    });
  });

  it("should display success toast and navigate after successful submission", async () => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: "Add Student" }));

    await waitFor(() => {
      expect(mockToastSuccess).toHaveBeenCalledWith(
        "Student Rahul Sharma added successfully!"
      );

      expect(mockNavigate).toHaveBeenCalledWith("/dashboard/Student");
    });
  });

  it("should reset the form after successful submission", async () => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: "Add Student" }));

    await waitFor(() => {
      expect(screen.getByLabelText("Student Name")).toHaveValue("");
      expect(screen.getByLabelText("Age")).toHaveValue(null);
      expect(screen.getByLabelText("Course")).toHaveValue("");
      expect(screen.queryByText("Subject Marks")).not.toBeInTheDocument();
    });
  });

  it("should display the server error message when API request fails", async () => {
    const user = userEvent.setup();

    mockAddStudent.mockRejectedValue({
      response: {
        data: {
          message: "Student already exists.",
        },
      },
    });

    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<AddStudent />);

    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: "Add Student" }));

    await waitFor(() => {
      expect(screen.getByText("Student already exists.")).toBeInTheDocument();

      expect(mockToastError).toHaveBeenCalledWith(
        "Student already exists."
      );

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    consoleError.mockRestore();
  });

  it("should display a generic error when the API provides no error message", async () => {
    const user = userEvent.setup();

    mockAddStudent.mockRejectedValue(new Error("Network Error"));

    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<AddStudent />);

    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: "Add Student" }));

    await waitFor(() => {
      expect(
        screen.getByText("An error occurred while adding the student.")
      ).toBeInTheDocument();

      expect(mockToastError).toHaveBeenCalledWith(
        "An error occurred while adding the student."
      );
    });

    consoleError.mockRestore();
  });

  it("should use userMessage when provided by the API error", async () => {
    const user = userEvent.setup();

    mockAddStudent.mockRejectedValue({
      userMessage: "You do not have permission to add students.",
      response: {
        data: {
          message: "Forbidden",
        },
      },
    });

    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<AddStudent />);

    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: "Add Student" }));

    await waitFor(() => {
      expect(
        screen.getByText("You do not have permission to add students.")
      ).toBeInTheDocument();
    });

    consoleError.mockRestore();
  });

  it("should disable the submit button while the API request is pending", async () => {
    const user = userEvent.setup();

    let resolveRequest;

    mockAddStudent.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );

    render(<AddStudent />);

    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: "Add Student" }));

    expect(
      screen.getByRole("button", { name: "Adding..." })
    ).toBeDisabled();

    resolveRequest({
      data: {
        name: "Rahul Sharma",
      },
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard/Student");
    });
  });

  it("should reject submission when student name is empty", () => {
  render(<AddStudent />);

  fireEvent.change(screen.getByLabelText("Age"), {
    target: { value: "25" },
  });

  fireEvent.submit(
    screen.getByRole("button", { name: "Add Student" }).closest("form")
  );

  expect(mockToastError).toHaveBeenCalledWith(
    "Please enter a valid student name."
  );

  expect(mockAddStudent).not.toHaveBeenCalled();
});

it("should reject submission when age is empty", () => {
  render(<AddStudent />);

  fireEvent.change(screen.getByLabelText("Student Name"), {
    target: { value: "Rahul Sharma" },
  });

  fireEvent.submit(
    screen.getByRole("button", { name: "Add Student" }).closest("form")
  );

  expect(mockToastError).toHaveBeenCalledWith(
    "Age must be a whole number between 18 and 35."
  );

  expect(mockAddStudent).not.toHaveBeenCalled();
});

it.each(["18", "35"])(
  "should accept valid boundary age %s",
  async (age) => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await user.type(screen.getByLabelText("Student Name"), "Rahul Sharma");
    await user.type(screen.getByLabelText("Age"), age);
    await user.selectOptions(screen.getByLabelText("Course"), "MCA");

    const marksInputs = screen.getAllByPlaceholderText("Enter marks (0–100)");

    for (const input of marksInputs) {
      await user.type(input, "80");
    }

    await user.click(screen.getByRole("button", { name: "Add Student" }));

    await waitFor(() => {
      expect(mockAddStudent).toHaveBeenCalledWith(
        expect.objectContaining({
          age: Number(age),
        })
      );
    });
  }
);

it.each(["0", "100"])(
  "should accept valid boundary subject marks %s",
  async (boundaryMarks) => {
    const user = userEvent.setup();

    render(<AddStudent />);

    await user.type(screen.getByLabelText("Student Name"), "Rahul Sharma");
    await user.type(screen.getByLabelText("Age"), "25");
    await user.selectOptions(screen.getByLabelText("Course"), "MCA");

    const marksInputs = screen.getAllByPlaceholderText("Enter marks (0–100)");

    for (let i = 0; i < marksInputs.length; i++) {
      await user.type(
        marksInputs[i],
        i === 0 ? boundaryMarks : "80"
      );
    }

    await user.click(screen.getByRole("button", { name: "Add Student" }));

    await waitFor(() => {
      expect(mockAddStudent).toHaveBeenCalled();
    });
  }
);

it("should clear the previous API error message when resubmitting the form", async () => {
  const user = userEvent.setup();

  mockAddStudent
    .mockRejectedValueOnce({
      response: {
        data: {
          message: "Student already exists.",
        },
      },
    })
    .mockResolvedValueOnce({
      data: {
        name: "Rahul Sharma",
      },
    });

  const consoleError = vi
    .spyOn(console, "error")
    .mockImplementation(() => {});

  render(<AddStudent />);

  await fillValidForm(user);

  // First submission - API failure
  await user.click(
    screen.getByRole("button", { name: "Add Student" })
  );

  expect(
    await screen.findByText("Student already exists.")
  ).toBeInTheDocument();

  // Second submission - API success
  await user.click(
    screen.getByRole("button", { name: "Add Student" })
  );

  await waitFor(() => {
    expect(
      screen.queryByText("Student already exists.")
    ).not.toBeInTheDocument();

    expect(mockAddStudent).toHaveBeenCalledTimes(2);
  });

  consoleError.mockRestore();
});

it("should prevent duplicate submissions while the API request is pending", async () => {
  const user = userEvent.setup();

  let resolveRequest;

  mockAddStudent.mockReturnValue(
    new Promise((resolve) => {
      resolveRequest = resolve;
    })
  );

  render(<AddStudent />);

  await fillValidForm(user);

  await user.click(
    screen.getByRole("button", { name: "Add Student" })
  );

  expect(
    screen.getByRole("button", { name: "Adding..." })
  ).toBeDisabled();

  fireEvent.submit(
    screen.getByRole("button", { name: "Adding..." }).closest("form")
  );

  expect(mockAddStudent).toHaveBeenCalledTimes(1);

  resolveRequest({
    data: {
      name: "Rahul Sharma",
    },
  });

  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith("/dashboard/Student");
  });
});

it("should reset loading state after API request fails", async () => {
  const user = userEvent.setup();

  mockAddStudent.mockRejectedValue({
    response: {
      data: {
        message: "Student already exists.",
      },
    },
  });

  const consoleError = vi
    .spyOn(console, "error")
    .mockImplementation(() => {});

  render(<AddStudent />);

  await fillValidForm(user);

  await user.click(
    screen.getByRole("button", { name: "Add Student" })
  );

  await waitFor(() => {
    expect(
      screen.getByRole("button", { name: "Add Student" })
    ).toBeEnabled();
  });

  expect(
    screen.getByText("Student already exists.")
  ).toBeInTheDocument();

  consoleError.mockRestore();
});

});
