
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";

import LoginForm from "../../src/Components/LoginForm";
import { login } from "../../src/Services/authServices";
import { toast } from "react-toastify";

// Mock authentication context
const { mockAuthLogin } = vi.hoisted(() => ({
  mockAuthLogin: vi.fn(),
}));

vi.mock("../../src/Context/AuthContext", () => ({
  useAuth: () => ({
    login: mockAuthLogin,
  }),
}));

// Mock authentication service
vi.mock("../../src/Services/authServices", () => ({
  login: vi.fn(),
}));

// Mock toast notifications
vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock ThemeToggle to isolate LoginForm tests
vi.mock("../../src/Components/ThemeToggle", () => ({
  default: () => <button type="button">Theme Toggle</button>,
}));

// Helper function to render LoginForm with routing
function renderLoginForm() {
  return render(
    <MemoryRouter initialEntries={["/LoginForm"]}>
      <Routes>
        <Route path="/LoginForm" element={<LoginForm />} />
        <Route
          path="/dashboard"
          element={<h1>Dashboard Page</h1>}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("LoginForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("renders login form with all required elements", () => {
    renderLoginForm();

    expect(
      screen.getByRole("heading", { name: "Welcome Back" })
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Email")).toBeInTheDocument();

    expect(screen.getByLabelText("Password")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Sign In" })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Forgot Password?")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("checkbox", { name: "Remember me" })
    ).toBeInTheDocument();

    expect(
      screen.getByAltText("Smart Student Manager logo")
    ).toBeInTheDocument();

    expect(
      screen.getByAltText("Student management illustration")
    ).toBeInTheDocument();
  });

  test("shows validation error for a short password", async () => {
    const user = userEvent.setup();

    const { container } = renderLoginForm();

    await user.type(
      screen.getByLabelText("Email"),
      "student@example.com"
    );

    await user.type(
      screen.getByLabelText("Password"),
      "short"
    );

    await user.click(
      screen.getByRole("button", { name: "Sign In" })
    );

    expect(
      container.querySelector("p.text-red-500")
    ).toBeInTheDocument();

    expect(login).not.toHaveBeenCalled();

    expect(mockAuthLogin).not.toHaveBeenCalled();
  });

  test("allows the user to select and deselect Remember Me", async () => {
    const user = userEvent.setup();

    renderLoginForm();

    const rememberCheckbox = screen.getByRole("checkbox", {
      name: "Remember me",
    });

    expect(rememberCheckbox).not.toBeChecked();

    await user.click(rememberCheckbox);

    expect(rememberCheckbox).toBeChecked();

    await user.click(rememberCheckbox);

    expect(rememberCheckbox).not.toBeChecked();
  });

  test("logs in successfully and navigates to dashboard", async () => {
    const user = userEvent.setup();

    const mockUser = {
      name: "Rahul",
      email: "rahul@example.com",
      role: "student",
    };

    login.mockResolvedValue({
      success: true,
      token: "test-token",
      user: mockUser,
    });

    renderLoginForm();

    await user.type(
      screen.getByLabelText("Email"),
      "rahul@example.com"
    );

    await user.type(
      screen.getByLabelText("Password"),
      "password123"
    );

    await user.click(
      screen.getByRole("button", { name: "Sign In" })
    );

    expect(login).toHaveBeenCalledWith(
      "rahul@example.com",
      "password123"
    );

    await waitFor(() => {
      expect(mockAuthLogin).toHaveBeenCalledWith(
        "test-token",
        mockUser,
        false
      );
    });

    expect(
      await screen.findByRole("heading", {
        name: "Dashboard Page",
      })
    ).toBeInTheDocument();

    expect(toast.success).toHaveBeenCalledWith("Welcome, Rahul!");
  });

  test("passes Remember Me preference during successful login", async () => {
    const user = userEvent.setup();

    const mockUser = {
      name: "Admin",
      email: "admin@example.com",
      role: "admin",
    };

    login.mockResolvedValue({
      success: true,
      token: "admin-token",
      user: mockUser,
    });

    renderLoginForm();

    await user.type(
      screen.getByLabelText("Email"),
      "admin@example.com"
    );

    await user.type(
      screen.getByLabelText("Password"),
      "password123"
    );

    await user.click(
      screen.getByRole("checkbox", {
        name: "Remember me",
      })
    );

    await user.click(
      screen.getByRole("button", { name: "Sign In" })
    );

    await waitFor(() => {
      expect(mockAuthLogin).toHaveBeenCalledWith(
        "admin-token",
        mockUser,
        true
      );
    });
  });

  test("displays loading state while login request is pending", async () => {
    const user = userEvent.setup();

    let resolveLogin;

    login.mockReturnValue(
      new Promise((resolve) => {
        resolveLogin = resolve;
      })
    );

    renderLoginForm();

    await user.type(
      screen.getByLabelText("Email"),
      "student@example.com"
    );

    await user.type(
      screen.getByLabelText("Password"),
      "password123"
    );

    await user.click(
      screen.getByRole("button", { name: "Sign In" })
    );

    const submitButton = screen.getByRole("button", {
      name: "Signing In...",
    });

    expect(submitButton).toBeDisabled();

    resolveLogin({
      success: true,
      token: "test-token",
      user: {
        name: "Student",
        email: "student@example.com",
        role: "student",
      },
    });

    await screen.findByRole("heading", {
      name: "Dashboard Page",
    });

    await waitFor(() => {
      expect(mockAuthLogin).toHaveBeenCalled();
    });
  });

  test("displays error message when login is rate limited", async () => {
    const user = userEvent.setup();

    vi.spyOn(console, "error").mockImplementation(() => {});

    login.mockRejectedValue({
      response: {
        status: 429,
      },
    });

    renderLoginForm();

    await user.type(
      screen.getByLabelText("Email"),
      "student@example.com"
    );

    await user.type(
      screen.getByLabelText("Password"),
      "password123"
    );

    await user.click(
      screen.getByRole("button", { name: "Sign In" })
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Too many login attempts. Please try again later."
      );
    });

    expect(mockAuthLogin).not.toHaveBeenCalled();
  });

  test("displays server error message when login fails", async () => {
    const user = userEvent.setup();

    vi.spyOn(console, "error").mockImplementation(() => {});

    login.mockRejectedValue({
      response: {
        status: 401,
        data: {
          message: "Invalid email or password.",
        },
      },
    });

    renderLoginForm();

    await user.type(
      screen.getByLabelText("Email"),
      "student@example.com"
    );

    await user.type(
      screen.getByLabelText("Password"),
      "password123"
    );

    await user.click(
      screen.getByRole("button", { name: "Sign In" })
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Invalid email or password."
      );
    });

    expect(mockAuthLogin).not.toHaveBeenCalled();
  });

  test("rejects an invalid login response from the server", async () => {
    const user = userEvent.setup();

    vi.spyOn(console, "error").mockImplementation(() => {});

    login.mockResolvedValue({
      success: false,
      token: null,
      user: null,
    });

    renderLoginForm();

    await user.type(
      screen.getByLabelText("Email"),
      "student@example.com"
    );

    await user.type(
      screen.getByLabelText("Password"),
      "password123"
    );

    await user.click(
      screen.getByRole("button", { name: "Sign In" })
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Invalid login response received from server."
      );
    });

    expect(mockAuthLogin).not.toHaveBeenCalled();
  });
});
