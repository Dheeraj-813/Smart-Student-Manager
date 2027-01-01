
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import ForgotPassword from "../../src/Pages/ForgotPassword";
import { forgotPassword } from "../../src/Services/authServices";
import { toast } from "react-toastify";

// Mock auth service
vi.mock("../../src/Services/authServices", () => ({
  forgotPassword: vi.fn(),
}));

// Mock toast notifications
vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock ThemeToggle
vi.mock("../../src/Components/ThemeToggle", () => ({
  default: () => <div data-testid="theme-toggle" />,
}));

describe("ForgotPassword Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderForgotPassword = () => {
    return render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>
    );
  };

  const fillEmailField = (email = "student@example.com") => {
    fireEvent.change(screen.getByLabelText(/Registered Email/i), {
      target: { value: email },
    });
  };

  const submitForm = () => {
    fireEvent.submit(
      screen.getByRole("button", {
        name: /Send Reset Link/i,
      }).closest("form")
    );
  };

  // 1. Rendering tests

  it("should render the Forgot Password heading and description", () => {
    renderForgotPassword();

    expect(
      screen.getByRole("heading", {
        name: "Forgot Password?",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Enter your registered email address/i)
    ).toBeInTheDocument();
  });

  it("should display the registered email field", () => {
    renderForgotPassword();

    expect(
      screen.getByLabelText(/Registered Email/i)
    ).toBeInTheDocument();
  });

  it("should render the theme toggle", () => {
    renderForgotPassword();

    expect(screen.getByTestId("theme-toggle")).toBeInTheDocument();
  });

  it("should display the Send Reset Link button", () => {
    renderForgotPassword();

    expect(
      screen.getByRole("button", {
        name: "Send Reset Link",
      })
    ).toBeInTheDocument();
  });

  it("should display the Smart Student Manager home link", () => {
    renderForgotPassword();

    expect(
      screen.getByRole("link", {
        name: "Smart Student Manager",
      })
    ).toHaveAttribute("href", "/");
  });

  it("should display the Back to Login link", () => {
    renderForgotPassword();

    expect(
      screen.getByRole("link", {
        name: "Back to Login",
      })
    ).toHaveAttribute("href", "/LoginForm");
  });

  // 2. Input tests

  it("should update the email field value", () => {
    renderForgotPassword();

    const emailInput = screen.getByLabelText(/Registered Email/i);

    fillEmailField("student@example.com");

    expect(emailInput).toHaveValue("student@example.com");
  });

  // 3. Validation tests

  it("should reject empty email submission", () => {
    renderForgotPassword();

    const form = screen
      .getByRole("button", { name: /Send Reset Link/i })
      .closest("form");

    fireEvent.submit(form);

    expect(toast.error).toHaveBeenCalledWith(
      "Please enter your registered email address."
    );

    expect(forgotPassword).not.toHaveBeenCalled();
  });

  it("should trim whitespace before submitting email", async () => {
    forgotPassword.mockResolvedValue({
      message: "Reset link sent.",
    });

    renderForgotPassword();

    fillEmailField("  student@example.com  ");

    submitForm();

    await waitFor(() => {
      expect(forgotPassword).toHaveBeenCalledWith(
        "student@example.com"
      );
    });
  });

  // 4. API success tests

  it("should call forgotPassword with the correct email", async () => {
    forgotPassword.mockResolvedValue({
      message: "Reset link sent.",
    });

    renderForgotPassword();

    fillEmailField();

    submitForm();

    await waitFor(() => {
      expect(forgotPassword).toHaveBeenCalledTimes(1);
      expect(forgotPassword).toHaveBeenCalledWith(
        "student@example.com"
      );
    });
  });

  it("should display the success message from API", async () => {
    forgotPassword.mockResolvedValue({
      message: "Reset link sent successfully.",
    });

    renderForgotPassword();

    fillEmailField();

    submitForm();

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "Reset link sent successfully."
      );
    });
  });

  it("should display the default success message when API response has no message", async () => {
    forgotPassword.mockResolvedValue({});

    renderForgotPassword();

    fillEmailField();

    submitForm();

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "If an account exists with this email, a password reset link will be sent."
      );
    });
  });

  // 5. API error tests

  it("should display a rate limit error for HTTP 429", async () => {
    forgotPassword.mockRejectedValue({
      response: {
        status: 429,
      },
    });

    renderForgotPassword();

    fillEmailField();

    submitForm();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Too many requests. Please try again later."
      );
    });
  });

  it("should display the server error message", async () => {
    forgotPassword.mockRejectedValue({
      response: {
        status: 400,
        data: {
          message: "Invalid email address.",
        },
      },
    });

    renderForgotPassword();

    fillEmailField();

    submitForm();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Invalid email address."
      );
    });
  });

  it("should display the default error when no server message exists", async () => {
    forgotPassword.mockRejectedValue({});

    renderForgotPassword();

    fillEmailField();

    submitForm();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Unable to process your request. Please try again."
      );
    });
  });

  // 6. Loading and duplicate submission tests

  it("should display the loading state while sending the reset link", async () => {
    let resolveRequest;

    forgotPassword.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );

    renderForgotPassword();

    fillEmailField();

    submitForm();

    expect(
      await screen.findByRole("button", {
        name: "Sending...",
      })
    ).toBeDisabled();

    resolveRequest({
      message: "Reset link sent.",
    });

    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: "Send Reset Link",
        })
      ).toBeEnabled();
    });
  });

  it("should prevent duplicate submissions while loading", async () => {
    let resolveRequest;

    forgotPassword.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );

    renderForgotPassword();

    fillEmailField();

    const form = screen
      .getByRole("button", {
        name: "Send Reset Link",
      })
      .closest("form");

    fireEvent.submit(form);

    await screen.findByRole("button", {
      name: "Sending...",
    });

    fireEvent.submit(form);

    expect(forgotPassword).toHaveBeenCalledTimes(1);

    resolveRequest({
      message: "Reset link sent.",
    });

    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: "Send Reset Link",
        })
      ).toBeEnabled();
    });
  });
});
