import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../../src/Context/AuthContext";
import RoleBasedRoute from "../../src/Routes/RoleBasedRoute";

vi.mock("../../src/Context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

function renderRoute(allowedRoles) {
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <Routes>
        <Route
          element={<RoleBasedRoute allowedRoles={allowedRoles} />}
        >
          <Route path="/dashboard" element={<h1>Dashboard</h1>} />
        </Route>

        <Route path="/LoginForm" element={<h1>Login</h1>} />
        <Route
          path="/access-denied"
          element={<h1>Access Denied</h1>}
        />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
});

describe("RoleBasedRoute", () => {
  it("redirects to login when there is no authenticated user", () => {
    vi.mocked(useAuth).mockReturnValue({ user: null });

    renderRoute(["admin", "teacher"]);

    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Dashboard" })).not.toBeInTheDocument();
  });

  it("redirects to access denied when the user's role is not allowed", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { role: "student" },
    });

    renderRoute(["admin", "teacher"]);

    expect(screen.getByRole("heading", { name: "Access Denied" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Dashboard" })).not.toBeInTheDocument();
  });

  it.each(["admin", "teacher"])(
    "renders the nested route for an allowed %s",
    (role) => {
      vi.mocked(useAuth).mockReturnValue({
        user: { role },
      });

      renderRoute(["admin", "teacher"]);

      expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    },
  );
});