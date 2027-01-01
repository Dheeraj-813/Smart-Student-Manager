import { describe, it, expect, vi, beforeEach } from "vitest";

import { render, screen, waitFor, fireEvent } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import ChangePassword from "../../src/Pages/ChangePassword";

import { changePassword } from "../../src/Services/authServices";

import { toast } from "react-toastify";

import { useAuth } from "../../src/Context/AuthContext";

import { useNavigate } from "react-router-dom";

// Mock dependencies
vi.mock("../../src/Services/authServices", () => ({
  changePassword: vi.fn(),
}));

vi.mock("../../src/Context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

vi.mock("react-router-dom", () => ({
  useNavigate: vi.fn(),
}));

vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("ChangePassword Component", () => {
  const mockLogout = vi.fn();
  const mockNavigate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    useAuth.mockReturnValue({
      logout: mockLogout,
    });

    useNavigate.mockReturnValue(mockNavigate);
  });

  const renderChangePassword = () => {
    return render(<ChangePassword />);
  };

  const fillPasswordFields = async (
    user,
    currentPassword = "OldPassword123",
    newPassword = "NewPassword123",
    confirmPassword = "NewPassword123",
  ) => {
    await user.type(
      screen.getByPlaceholderText("Enter current password"),
      currentPassword,
    );

    await user.type(
      screen.getByPlaceholderText("Enter new password"),
      newPassword,
    );

    await user.type(
      screen.getByPlaceholderText("Confirm new password"),
      confirmPassword,
    );
  };

  // Test cases will be added here.

  // Rendering Tests

  it("should render the Change Password heading", () => {
    renderChangePassword();

    expect(
      screen.getByRole("heading", {
        name: "Change Password",
      }),
    ).toBeInTheDocument();
  });

  it("should render the description", () => {
    renderChangePassword();

    expect(
      screen.getByText("Update your account password"),
    ).toBeInTheDocument();
  });

  it("should render all three password input fields", () => {
    renderChangePassword();

    expect(
      screen.getByPlaceholderText("Enter current password"),
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Enter new password"),
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Confirm new password"),
    ).toBeInTheDocument();
  });

  it("should render the Update Password button", () => {
    renderChangePassword();

    expect(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    ).toBeInTheDocument();
  });

  it("should mark all password fields as required", () => {
    renderChangePassword();

    expect(
      screen.getByPlaceholderText("Enter current password"),
    ).toBeRequired();

    expect(screen.getByPlaceholderText("Enter new password")).toBeRequired();

    expect(screen.getByPlaceholderText("Confirm new password")).toBeRequired();
  });

  it("should display an error when the new password is shorter than 12 characters", async () => {
    const user = userEvent.setup();

    renderChangePassword();

    await fillPasswordFields(user, "OldPassword123", "Short123", "Short123");

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(
      screen.getByText("New password must contain at least 12 characters."),
    ).toBeInTheDocument();

    expect(changePassword).not.toHaveBeenCalled();
  });

  it("should display an error when the current password exceeds 72 bytes", async () => {
    const user = userEvent.setup();

    renderChangePassword();

    const longCurrentPassword = "A".repeat(73);

    await fillPasswordFields(
      user,
      longCurrentPassword,
      "NewPassword123",
      "NewPassword123",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(
      screen.getByText("Current password must not exceed 72 bytes."),
    ).toBeInTheDocument();

    expect(changePassword).not.toHaveBeenCalled();
  });

  it("should display an error when the new password exceeds 72 bytes", async () => {
    const user = userEvent.setup();

    renderChangePassword();

    const longNewPassword = "A".repeat(73);

    await fillPasswordFields(
      user,
      "OldPassword123",
      longNewPassword,
      longNewPassword,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(
      screen.getByText("New password must not exceed 72 bytes."),
    ).toBeInTheDocument();

    expect(changePassword).not.toHaveBeenCalled();
  });

  it("should display an error when the new password matches the current password", async () => {
    const user = userEvent.setup();

    renderChangePassword();

    const samePassword = "SamePassword123";

    await fillPasswordFields(user, samePassword, samePassword, samePassword);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(
      screen.getByText(
        "New password must be different from the current password.",
      ),
    ).toBeInTheDocument();

    expect(changePassword).not.toHaveBeenCalled();
  });

  it("should display an error when the new password and confirm password do not match", async () => {
    const user = userEvent.setup();

    renderChangePassword();

    await fillPasswordFields(
      user,
      "OldPassword123",
      "NewPassword123",
      "DifferentPassword123",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(
      screen.getByText("New password and confirm password do not match."),
    ).toBeInTheDocument();

    expect(changePassword).not.toHaveBeenCalled();
  });

  it("should accept a password containing exactly 72 UTF-8 bytes", async () => {
    const user = userEvent.setup();

    renderChangePassword();

    const password72Bytes = "A".repeat(72);

    await fillPasswordFields(
      user,
      "OldPassword123",
      password72Bytes,
      password72Bytes,
    );

    // Prevent actual API execution for this validation-only test.
    changePassword.mockResolvedValue({
      success: true,
      message: "Password changed successfully.",
    });

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    await waitFor(() => {
      expect(changePassword).toHaveBeenCalledWith(
        "OldPassword123",
        password72Bytes,
      );
    });
  });

  it("should reject a multibyte password exceeding 72 UTF-8 bytes", async () => {
    const user = userEvent.setup();

    renderChangePassword();

    // Each "é" occupies 2 UTF-8 bytes.
    const longPassword = "é".repeat(37);

    await fillPasswordFields(
      user,
      "OldPassword123",
      longPassword,
      longPassword,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(
      screen.getByText("New password must not exceed 72 bytes."),
    ).toBeInTheDocument();

    expect(changePassword).not.toHaveBeenCalled();
  });

  it("should call changePassword with the current and new passwords", async () => {
    const user = userEvent.setup();

    changePassword.mockResolvedValue({
      success: true,
      message: "Password changed successfully.",
    });

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    await waitFor(() => {
      expect(changePassword).toHaveBeenCalledWith(
        "OldPassword123",
        "NewPassword123",
      );
    });
  });

  it("should display a success toast after changing the password", async () => {
    const user = userEvent.setup();

    changePassword.mockResolvedValue({
      success: true,
      message: "Password changed successfully.",
    });

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "Password changed successfully.",
      );
    });
  });

  it("should logout the user after successfully changing the password", async () => {
    const user = userEvent.setup();

    changePassword.mockResolvedValue({
      success: true,
      message: "Password changed successfully.",
    });

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    await waitFor(() => {
      expect(mockLogout).toHaveBeenCalledTimes(1);
    });
  });

  it("should navigate to LoginForm after successfully changing the password", async () => {
    const user = userEvent.setup();

    changePassword.mockResolvedValue({
      success: true,
      message: "Password changed successfully.",
    });

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/LoginForm", {
        replace: true,
      });
    });
  });

  it("should display an error when the API returns success false", async () => {
    const user = userEvent.setup();

    changePassword.mockResolvedValue({
      success: false,
      message: "Current password is incorrect.",
    });

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(
      await screen.findByText("Current password is incorrect."),
    ).toBeInTheDocument();

    expect(toast.error).toHaveBeenCalledWith("Current password is incorrect.");

    expect(mockLogout).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("should display the default error when the API response has no message", async () => {
    const user = userEvent.setup();

    changePassword.mockResolvedValue({
      success: false,
    });

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(
      await screen.findByText("Unable to change password."),
    ).toBeInTheDocument();

    expect(toast.error).toHaveBeenCalledWith("Unable to change password.");
  });

  it("should display the server error message when the API request fails", async () => {
    const user = userEvent.setup();

    changePassword.mockRejectedValue({
      response: {
        data: {
          message: "Current password is incorrect.",
        },
      },
    });

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(
      await screen.findByText("Current password is incorrect."),
    ).toBeInTheDocument();

    expect(toast.error).toHaveBeenCalledWith("Current password is incorrect.");
  });

  it("should display the user-friendly error message when available", async () => {
    const user = userEvent.setup();

    changePassword.mockRejectedValue({
      userMessage: "Too many requests. Please try again later.",
    });

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(
      await screen.findByText("Too many requests. Please try again later."),
    ).toBeInTheDocument();
  });

  it("should display the default error when the API request fails without an error message", async () => {
    const user = userEvent.setup();

    changePassword.mockRejectedValue({});

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(
      await screen.findByText("Unable to change password. Please try again."),
    ).toBeInTheDocument();
  });

  it("should display Updating while the API request is pending", async () => {
    const user = userEvent.setup();

    let resolveRequest;

    changePassword.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    const button = screen.getByRole("button", {
      name: "Updating...",
    });

    expect(button).toBeInTheDocument();
    expect(button).toBeDisabled();

    resolveRequest({
      success: true,
      message: "Password changed successfully.",
    });

    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: "Update Password",
        }),
      ).toBeEnabled();
    });
  });

  it("should prevent duplicate password change submissions", async () => {
    const user = userEvent.setup();

    let resolveRequest;

    changePassword.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    // Attempt another submission while the first request is pending.
    fireEvent.submit(
      screen
        .getByRole("button", {
          name: "Updating...",
        })
        .closest("form"),
    );

    expect(changePassword).toHaveBeenCalledTimes(1);

    resolveRequest({
      success: true,
      message: "Password changed successfully.",
    });

    await waitFor(() => {
      expect(mockLogout).toHaveBeenCalledTimes(1);
    });
  });

  it("should reset the loading state after an API request fails", async () => {
    const user = userEvent.setup();

    changePassword.mockRejectedValue({
      response: {
        data: {
          message: "Current password is incorrect.",
        },
      },
    });

    renderChangePassword();

    await fillPasswordFields(user);

    await user.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: "Update Password",
        }),
      ).toBeEnabled();
    });
  });
});
