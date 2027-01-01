import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";

import ResetPassword from "../../src/Pages/ResetPassword";
import { resetPassword } from "../../src/Services/authServices";
import { toast } from "react-toastify";

vi.mock("../../src/Services/authServices", () => ({
  resetPassword: vi.fn(),
}));

vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("../../src/Components/ThemeToggle", () => ({
  default: () => <div data-testid="theme-toggle" />,
}));

function LocationDisplay() {
  const location = useLocation();

  return <div data-testid="current-location">{location.pathname}</div>;
}

function renderResetPassword(token = "a".repeat(64)) {
  const initialPath = token ? `/ResetPassword/${token}` : "/ResetPassword";

  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/ResetPassword/:token?" element={<ResetPassword />} />
        <Route path="/LoginForm" element={<h1>Login Page</h1>} />
        <Route path="/" element={<h1>Home Page</h1>} />
      </Routes>

      <LocationDisplay />
    </MemoryRouter>,
  );
}

function fillPasswordFields(
  newPassword = "NewPassword123",
  confirmPassword = "NewPassword123",
) {
  fireEvent.change(screen.getByLabelText("New Password"), {
    target: { value: newPassword },
  });

  fireEvent.change(screen.getByLabelText("Confirm Password"), {
    target: { value: confirmPassword },
  });
}

function submitForm() {
  fireEvent.submit(
    screen
      .getByRole("button", {
        name: /Update Password/i,
      })
      .closest("form"),
  );
}

describe("ResetPassword Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // Initial rendering
  it("should render the reset password heading and description", () => {
    renderResetPassword();

    expect(
      screen.getByRole("heading", { name: "Reset Password" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Enter your new password and confirm it/i),
    ).toBeInTheDocument();
  });

  it("should display both password fields", () => {
    renderResetPassword();

    expect(screen.getByLabelText("New Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm Password")).toBeInTheDocument();
  });

  it("should render the theme toggle", () => {
    renderResetPassword();

    expect(screen.getByTestId("theme-toggle")).toBeInTheDocument();
  });

  it("should display the Update Password button", () => {
    renderResetPassword();

    expect(
      screen.getByRole("button", { name: "Update Password" }),
    ).toBeInTheDocument();
  });

  it("should display links to Home and Login", () => {
    renderResetPassword();

    expect(
      screen.getByRole("link", { name: "Smart Student Manager" }),
    ).toHaveAttribute("href", "/");

    expect(screen.getByRole("link", { name: "Back to Login" })).toHaveAttribute(
      "href",
      "/LoginForm",
    );
  });

  it("should update password field values", () => {
    renderResetPassword();

    fillPasswordFields();

    expect(screen.getByLabelText("New Password")).toHaveValue("NewPassword123");

    expect(screen.getByLabelText("Confirm Password")).toHaveValue(
      "NewPassword123",
    );
  });

  // Token validation
  it("should reject a missing reset token", () => {
    renderResetPassword(null);

    fillPasswordFields();
    submitForm();

    expect(toast.error).toHaveBeenCalledWith(
      "Invalid or expired password reset link.",
    );

    expect(resetPassword).not.toHaveBeenCalled();
  });

  it("should reject an invalid reset token", () => {
    renderResetPassword("invalid-token");

    fillPasswordFields();
    submitForm();

    expect(toast.error).toHaveBeenCalledWith(
      "Invalid or expired password reset link.",
    );

    expect(resetPassword).not.toHaveBeenCalled();
  });

  // Password validation
  it("should reject a password shorter than 12 characters", () => {
    renderResetPassword();

    fillPasswordFields("Short123", "Short123");
    submitForm();

    expect(toast.error).toHaveBeenCalledWith(
      "New password must contain at least 12 characters.",
    );

    expect(resetPassword).not.toHaveBeenCalled();
  });

  it("should reject a password exceeding 72 UTF-8 bytes", () => {
    renderResetPassword();

    const longPassword = "😀".repeat(19);

    fillPasswordFields(longPassword, longPassword);
    submitForm();

    expect(toast.error).toHaveBeenCalledWith(
      "New password must not exceed 72 bytes.",
    );

    expect(resetPassword).not.toHaveBeenCalled();
  });

  it("should reject passwords that do not match", () => {
    renderResetPassword();

    fillPasswordFields("NewPassword123", "DifferentPassword123");
    submitForm();

    expect(toast.error).toHaveBeenCalledWith(
      "New password and confirm password do not match.",
    );

    expect(resetPassword).not.toHaveBeenCalled();
  });

  // Successful password reset
  it("should call resetPassword with the correct arguments", async () => {
    resetPassword.mockResolvedValue({
      success: true,
      message: "Password reset successfully.",
    });

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    await waitFor(() => {
      expect(resetPassword).toHaveBeenCalledWith(
        "a".repeat(64),
        "NewPassword123",
        "NewPassword123",
      );
    });
  });

  it("should display a success message after password reset", async () => {
    resetPassword.mockResolvedValue({
      success: true,
      message: "Password reset successfully.",
    });

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "Password reset successfully.",
      );
    });
  });

  it("should display the default success message when response has no message", async () => {
    resetPassword.mockResolvedValue({
      success: true,
    });

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "Password reset successfully. Please log in.",
      );
    });
  });

  it("should clear both password fields after successful reset", async () => {
    resetPassword.mockResolvedValue({
      success: true,
    });

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    await waitFor(() => {
      expect(screen.getByLabelText("New Password")).toHaveValue("");
      expect(screen.getByLabelText("Confirm Password")).toHaveValue("");
    });
  });

  it("should navigate to Login after 1500 milliseconds", async () => {
    resetPassword.mockResolvedValue({
      success: true,
    });

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    await waitFor(() => {
      expect(resetPassword).toHaveBeenCalled();
    });

    expect(toast.success).toHaveBeenCalled();

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      /^\/ResetPassword\//,
    );

    await waitFor(
      () => {
        expect(
          screen.getByRole("heading", { name: "Login Page" }),
        ).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });
  // API error handling
  it("should display an error when the API response is unsuccessful", async () => {
    resetPassword.mockResolvedValue({
      success: false,
      message: "Invalid or expired reset token.",
    });

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Invalid or expired reset token.",
      );
    });
  });

  it("should display the default error when unsuccessful response has no message", async () => {
    resetPassword.mockResolvedValue({
      success: false,
    });

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Password reset failed.");
    });
  });

  it("should display a rate limit error for HTTP 429", async () => {
    resetPassword.mockRejectedValue({
      response: {
        status: 429,
      },
    });

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Too many reset attempts. Please try again later.",
      );
    });
  });

  it("should display the server error message", async () => {
    resetPassword.mockRejectedValue({
      response: {
        status: 400,
        data: {
          message: "Reset token has expired.",
        },
      },
    });

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Reset token has expired.");
    });
  });

  it("should display the generic error when no server message is available", async () => {
    resetPassword.mockRejectedValue({});

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Unable to reset password. Please try again.",
      );
    });
  });

  it("should display the error message from a rejected API request", async () => {
    resetPassword.mockRejectedValue(new Error("Network connection failed."));

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Network connection failed.");
    });
  });

  // Loading state
  it("should display the loading state while resetting the password", async () => {
    let resolveRequest;

    resetPassword.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    renderResetPassword();

    fillPasswordFields();
    submitForm();

    expect(
      await screen.findByRole("button", {
        name: "Updating Password...",
      }),
    ).toBeDisabled();

    await act(async () => {
      resolveRequest({ success: true });
    });

    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: "Update Password",
        }),
      ).toBeEnabled();
    });
  });

  it("should prevent duplicate submissions while loading", async () => {
    let resolveRequest;

    resetPassword.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    renderResetPassword();

fillPasswordFields();

const form = screen
  .getByRole("button", { name: /Update Password/i })
  .closest("form");

// First submission
fireEvent.submit(form);

// Wait until the loading state appears
await screen.findByRole("button", {
  name: "Updating Password...",
});

// Second submission while loading
fireEvent.submit(form);

// API should still be called only once
expect(resetPassword).toHaveBeenCalledTimes(1);

await act(async () => {
  resolveRequest({ success: true });
})
});
});