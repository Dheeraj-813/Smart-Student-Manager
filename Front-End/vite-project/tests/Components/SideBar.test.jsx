
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { useAuth } from "../../src/Context/AuthContext";
import SideBar from "../../src/Components/SideBar";

vi.mock("../../src/Context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

const LocationDisplay = () => {
  const location = useLocation();

  return <div data-testid="current-location">{location.pathname}</div>;
};

describe("SideBar Component", () => {
  const mockSetSidebarOpen = vi.fn();

  const renderSideBar = ({
    role = "admin",
    sidebarOpen = true,
    initialEntries = ["/dashboard"],
  } = {}) => {
    useAuth.mockReturnValue({
      user: { role },
    });

    return render(
      <MemoryRouter initialEntries={initialEntries}>
        <SideBar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={mockSetSidebarOpen}
        />
        <LocationDisplay />
      </MemoryRouter>
    );
  };

  beforeEach(() => {
    mockSetSidebarOpen.mockClear();
    vi.stubGlobal("innerWidth", 1024);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the Smart Student Manager logo", () => {
    renderSideBar();

    expect(
      screen.getByAltText("Smart Student Manager logo")
    ).toBeInTheDocument();
  });

  it("renders the logo link pointing to the home page", () => {
    renderSideBar();

    expect(
      screen.getByRole("link", { name: /Smart Student Manager logo/i })
    ).toHaveAttribute("href", "/");
  });

  it("displays all navigation links for admin", () => {
    renderSideBar({ role: "admin" });

    expect(screen.getByRole("link", { name: /Dashboard/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Students/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Add Student/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Reports/ })).toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /My Academic Performance/ })
    ).not.toBeInTheDocument();
  });

  it("displays only permitted navigation links for teacher", () => {
    renderSideBar({ role: "teacher" });

    expect(screen.getByRole("link", { name: /Dashboard/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Students/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Reports/ })).toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /Add Student/ })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /My Academic Performance/ })
    ).not.toBeInTheDocument();
  });

  it("displays only permitted navigation links for student", () => {
    renderSideBar({ role: "student" });

    expect(screen.getByRole("link", { name: /Dashboard/ })).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /My Academic Performance/ })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /^Students/ })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /Add Student/ })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /Reports/ })
    ).not.toBeInTheDocument();
  });

  it("handles uppercase user roles correctly", () => {
    renderSideBar({ role: "ADMIN" });

    expect(screen.getByRole("link", { name: /Add Student/ })).toBeInTheDocument();
  });

  it("displays navigation labels when sidebar is expanded", () => {
    renderSideBar({ sidebarOpen: true });

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Students")).toBeInTheDocument();
    expect(screen.getByText("Add Student")).toBeInTheDocument();
  });

  it("hides navigation labels when sidebar is collapsed", () => {
    renderSideBar({ sidebarOpen: false });

    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
    expect(screen.queryByText("Students")).not.toBeInTheDocument();
    expect(screen.queryByText("Add Student")).not.toBeInTheDocument();
  });

  it("calls setSidebarOpen with false when close button is clicked", () => {
    renderSideBar();

    fireEvent.click(
      screen.getByRole("button", { name: "Close sidebar" })
    );

    expect(mockSetSidebarOpen).toHaveBeenCalledWith(false);
  });

  it("highlights the active navigation link", () => {
    renderSideBar({
      initialEntries: ["/dashboard"],
    });

    const dashboardLink = screen.getByRole("link", {
      name: /Dashboard/,
    });

    expect(dashboardLink.className).toContain("bg-[var(--color-accent)]");
  });

  it("navigates to the selected page when a navigation link is clicked", () => {
    renderSideBar();

    fireEvent.click(
      screen.getByRole("link", { name: /Students/ })
    );

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/dashboard/Student"
    );
  });

  it("closes the sidebar after navigation on mobile screens", () => {
    vi.stubGlobal("innerWidth", 768);

    renderSideBar();

    fireEvent.click(
      screen.getByRole("link", { name: /Students/ })
    );

    expect(mockSetSidebarOpen).toHaveBeenCalledWith(false);
  });
});
