import { render, screen, fireEvent } from "@testing-library/react";
import { AuthProvider, useAuth } from "../../src/Context/AuthContext";

// Test component to access AuthContext values.
const AuthConsumer = () => {
  const { token, user, login, logout } = useAuth();

  return (
    <div>
      <p data-testid="token">{token || "No Token"}</p>
      <p data-testid="user">{user ? user.name : "No User"}</p>
      <p data-testid="role">{user ? user.role : "No Role"}</p>

      <button
        onClick={() =>
          login("test-token", { name: "Test Admin", role: "admin" }, true)
        }
      >
        Login Remember Me
      </button>

      <button
        onClick={() =>
          login("session-token", {
            name: "Test Student",
            role: "student",
          })
        }
      >
        Login Without Remember Me
      </button>

      <button onClick={logout}>Logout</button>

      <button
        onClick={() => {
          try {
            login("", { name: "Test User", role: "student" });
          } catch (error) {
            // Capture the validation error for testing.
            window.loginError = error.message;
          }
        }}
      >
        Invalid Login
      </button>
    </div>
  );
};

const renderAuthProvider = () =>
  render(
    <AuthProvider>
      <AuthConsumer />
    </AuthProvider>,
  );

describe("AuthContext", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("starts with no authenticated user when storage is empty", () => {
    renderAuthProvider();

    expect(screen.getByTestId("token")).toHaveTextContent("No Token");
    expect(screen.getByTestId("user")).toHaveTextContent("No User");
    expect(screen.getByTestId("role")).toHaveTextContent("No Role");
  });

  it("restores authentication data from localStorage", () => {
    localStorage.setItem("token", "saved-token");
    localStorage.setItem(
      "user",
      JSON.stringify({ name: "Admin User", role: "admin" }),
    );

    renderAuthProvider();

    expect(screen.getByTestId("token")).toHaveTextContent("saved-token");
    expect(screen.getByTestId("user")).toHaveTextContent("Admin User");
    expect(screen.getByTestId("role")).toHaveTextContent("admin");
  });

  it("restores authentication data from sessionStorage", () => {
    sessionStorage.setItem("token", "session-token");
    sessionStorage.setItem(
      "user",
      JSON.stringify({ name: "Student User", role: "student" }),
    );

    renderAuthProvider();

    expect(screen.getByTestId("token")).toHaveTextContent("session-token");
    expect(screen.getByTestId("user")).toHaveTextContent("Student User");
    expect(screen.getByTestId("role")).toHaveTextContent("student");
  });

  it("logs in and saves authentication data in localStorage when Remember Me is selected", () => {
    renderAuthProvider();

    fireEvent.click(screen.getByRole("button", { name: "Login Remember Me" }));

    expect(screen.getByTestId("token")).toHaveTextContent("test-token");
    expect(screen.getByTestId("user")).toHaveTextContent("Test Admin");

    expect(localStorage.getItem("token")).toBe("test-token");
    expect(JSON.parse(localStorage.getItem("user"))).toEqual({
      name: "Test Admin",
      role: "admin",
    });

    expect(sessionStorage.getItem("token")).toBeNull();
    expect(sessionStorage.getItem("user")).toBeNull();
  });

  it("logs in and saves authentication data in sessionStorage when Remember Me is not selected", () => {
    renderAuthProvider();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Login Without Remember Me",
      }),
    );

    expect(screen.getByTestId("token")).toHaveTextContent("session-token");
    expect(screen.getByTestId("user")).toHaveTextContent("Test Student");

    expect(sessionStorage.getItem("token")).toBe("session-token");
    expect(JSON.parse(sessionStorage.getItem("user"))).toEqual({
      name: "Test Student",
      role: "student",
    });

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });

  it("clears previous authentication data before saving new login data", () => {
    localStorage.setItem("token", "old-token");
    localStorage.setItem(
      "user",
      JSON.stringify({ name: "Old User", role: "admin" }),
    );

    sessionStorage.setItem("token", "old-session-token");
    sessionStorage.setItem(
      "user",
      JSON.stringify({ name: "Old Session User", role: "student" }),
    );

    renderAuthProvider();

    fireEvent.click(
      screen.getByRole("button", { name: "Login Without Remember Me" }),
    );

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
    expect(sessionStorage.getItem("token")).toBe("session-token");
  });

  it("logs out and clears authentication data from both storage locations", () => {
    localStorage.setItem("token", "saved-token");
    localStorage.setItem(
      "user",
      JSON.stringify({ name: "Admin User", role: "admin" }),
    );

    sessionStorage.setItem("token", "session-token");
    sessionStorage.setItem(
      "user",
      JSON.stringify({ name: "Student User", role: "student" }),
    );

    renderAuthProvider();

    fireEvent.click(screen.getByRole("button", { name: "Logout" }));

    expect(screen.getByTestId("token")).toHaveTextContent("No Token");
    expect(screen.getByTestId("user")).toHaveTextContent("No User");

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
    expect(sessionStorage.getItem("token")).toBeNull();
    expect(sessionStorage.getItem("user")).toBeNull();
  });

  it("rejects invalid authentication data", () => {
    window.loginError = null;

    renderAuthProvider();

    fireEvent.click(screen.getByRole("button", { name: "Invalid Login" }));

    expect(window.loginError).toBe("Invalid authentication data.");

    expect(screen.getByTestId("token")).toHaveTextContent("No Token");
    expect(screen.getByTestId("user")).toHaveTextContent("No User");

    delete window.loginError;
  });

  it("clears incomplete authentication data from storage", () => {
    localStorage.setItem("token", "saved-token");

    sessionStorage.setItem(
      "user",
      JSON.stringify({
        name: "Student User",
        role: "student",
      }),
    );

    renderAuthProvider();

    expect(screen.getByTestId("token")).toHaveTextContent("No Token");
    expect(screen.getByTestId("user")).toHaveTextContent("No User");

    expect(localStorage.getItem("token")).toBeNull();
    expect(sessionStorage.getItem("user")).toBeNull();
  });

  it("clears malformed user JSON from storage", () => {
    localStorage.setItem("token", "saved-token");
    localStorage.setItem("user", "{invalid-json");

    renderAuthProvider();

    expect(screen.getByTestId("token")).toHaveTextContent("No Token");
    expect(screen.getByTestId("user")).toHaveTextContent("No User");

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });
});
