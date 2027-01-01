import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { useAuth } from "../../src/Context/AuthContext";
import UserProfile from "../../src/Components/UserProfile";

vi.mock("../../src/Context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

// Helper component to check the current route.
const LocationDisplay = () => {
  const location = useLocation();

  return <div data-testid="current-path">{location.pathname}</div>;
};

describe("UserProfile Component", () => {
  const mockLogout = vi.fn();

  const mockUser = {
    name: "Dheeraj Parab",
    email: "dheeraj@example.com",
    role: "admin",
  };

  beforeEach(() => {
    vi.clearAllMocks();

    useAuth.mockReturnValue({
      user: mockUser,
      logout: mockLogout,
    });
  });

  const renderUserProfile = () => {
    return render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <UserProfile />
        <LocationDisplay />
      </MemoryRouter>,
    );
  };

  it("displays the user's name, role, and initials", () => {
    renderUserProfile();

    expect(screen.getByText("Dheeraj Parab")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
    expect(screen.getByText("DP")).toBeInTheDocument();
  });

  it("opens the dropdown and displays account information", async () => {
    const user = userEvent.setup();

    renderUserProfile();

    await user.click(
      screen.getByRole("button", { name: "Open user profile menu" }),
    );

    expect(screen.getByText("dheeraj@example.com")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "My Profile" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Change Password" }),
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
  });

  it("closes the dropdown when the profile button is clicked again", async () => {
    const user = userEvent.setup();

    renderUserProfile();

    await user.click(
      screen.getByRole("button", { name: "Open user profile menu" }),
    );

    expect(screen.getByText("dheeraj@example.com")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Open user profile menu" }),
    );

    expect(screen.queryByText("dheeraj@example.com")).not.toBeInTheDocument();
  });

  it("navigates to My Profile and closes the dropdown", async () => {
    const user = userEvent.setup();

    renderUserProfile();

    await user.click(
      screen.getByRole("button", { name: "Open user profile menu" }),
    );

    await user.click(screen.getByRole("button", { name: "My Profile" }));

    expect(screen.getByTestId("current-path")).toHaveTextContent(
      "/dashboard/profile",
    );

    expect(screen.queryByText("dheeraj@example.com")).not.toBeInTheDocument();
  });

  it("navigates to Change Password and closes the dropdown", async () => {
    const user = userEvent.setup();

    renderUserProfile();

    await user.click(
      screen.getByRole("button", { name: "Open user profile menu" }),
    );

    await user.click(screen.getByRole("button", { name: "Change Password" }));

    expect(screen.getByTestId("current-path")).toHaveTextContent(
      "/dashboard/change-password",
    );

    expect(screen.queryByText("dheeraj@example.com")).not.toBeInTheDocument();
  });

  it("calls logout and redirects to LoginForm", async () => {
    const user = userEvent.setup();

    renderUserProfile();

    await user.click(
      screen.getByRole("button", { name: "Open user profile menu" }),
    );

    await user.click(screen.getByRole("button", { name: "Logout" }));

    expect(mockLogout).toHaveBeenCalledTimes(1);

    expect(screen.getByTestId("current-path")).toHaveTextContent("/LoginForm");

    expect(screen.queryByText("dheeraj@example.com")).not.toBeInTheDocument();
  });

  it("closes the dropdown when clicking outside", async () => {
    const user = userEvent.setup();

    renderUserProfile();

    await user.click(
      screen.getByRole("button", { name: "Open user profile menu" }),
    );

    expect(screen.getByText("dheeraj@example.com")).toBeInTheDocument();

    fireEvent.mouseDown(document.body);

    expect(screen.queryByText("dheeraj@example.com")).not.toBeInTheDocument();
  });

  it("displays fallback information when user information is unavailable", () => {
    useAuth.mockReturnValue({
      user: null,
      logout: mockLogout,
    });

    renderUserProfile();

    expect(screen.getAllByText("User")).toHaveLength(2);
    expect(screen.getByText("U")).toBeInTheDocument();
  });
});
