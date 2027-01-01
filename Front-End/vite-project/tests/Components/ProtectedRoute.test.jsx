
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, test, expect, vi, beforeEach } from "vitest";

import ProtectedRoute from "../../src/Components/ProtectedRoute";

const { mockUseAuth } = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
}));

vi.mock("../../src/Context/AuthContext", () => ({
  useAuth: mockUseAuth,
}));

describe("ProtectedRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function renderProtectedRoute(token) {
    mockUseAuth.mockReturnValue({ token });

    return render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route path="/LoginForm" element={<h1>Login Page</h1>} />

          <Route element={<ProtectedRoute />}>
            <Route
              path="/dashboard"
              element={<h1>Dashboard Page</h1>}
            />
          </Route>
        </Routes>
      </MemoryRouter>
    );
  }

  test("renders protected content when authentication token exists", () => {
    renderProtectedRoute("valid-test-token");

    expect(
      screen.getByRole("heading", { name: "Dashboard Page" })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", { name: "Login Page" })
    ).not.toBeInTheDocument();
  });

  test("redirects to login page when authentication token is missing", () => {
    renderProtectedRoute(null);

    expect(
      screen.getByRole("heading", { name: "Login Page" })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", { name: "Dashboard Page" })
    ).not.toBeInTheDocument();
  });

  test("redirects to login page when authentication token is undefined", () => {
    renderProtectedRoute(undefined);

    expect(
      screen.getByRole("heading", { name: "Login Page" })
    ).toBeInTheDocument();
  });

  test("redirects to login page when authentication token is an empty string", () => {
    renderProtectedRoute("");

    expect(
      screen.getByRole("heading", { name: "Login Page" })
    ).toBeInTheDocument();
  });
});
