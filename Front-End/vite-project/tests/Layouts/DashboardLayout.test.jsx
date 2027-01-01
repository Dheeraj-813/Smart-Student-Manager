
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import DashboardLayout from "../../src/Layouts/DashBoardLayout";

vi.mock("../../src/Components/Header", () => ({
  default: ({ sidebarOpen, setSidebarOpen }) => (
    <div data-testid="header">
      <span>Header</span>
      <span data-testid="header-sidebar-state">
        {String(sidebarOpen)}
      </span>
      <button onClick={() => setSidebarOpen((prev) => !prev)}>
        Toggle from Header
      </button>
    </div>
  ),
}));

vi.mock("../../src/Components/SideBar", () => ({
  default: ({ sidebarOpen, setSidebarOpen }) => (
    <div data-testid="sidebar">
      <span>Sidebar</span>
      <span data-testid="sidebar-state">
        {String(sidebarOpen)}
      </span>
      <button onClick={() => setSidebarOpen(false)}>
        Close from Sidebar
      </button>
    </div>
  ),
}));

describe("DashboardLayout Component", () => {
  const renderDashboardLayout = (width = 1024) => {
    vi.stubGlobal("innerWidth", width);

    return render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<div>Dashboard Page Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
  };

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the dashboard layout", () => {
    const { container } = renderDashboardLayout();

    expect(container.firstChild).toBeInTheDocument();
  });

  it("renders the Header component", () => {
    renderDashboardLayout();

    expect(screen.getByTestId("header")).toBeInTheDocument();
  });

  it("renders the SideBar component", () => {
    renderDashboardLayout();

    expect(screen.getByTestId("sidebar")).toBeInTheDocument();
  });

  it("renders the main content area", () => {
    renderDashboardLayout();

    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  it("renders nested route content through Outlet", () => {
    renderDashboardLayout();

    expect(screen.getByText("Dashboard Page Content")).toBeInTheDocument();
  });

  it("initializes the sidebar as open on desktop screens", () => {
    renderDashboardLayout(1024);

    expect(screen.getByTestId("header-sidebar-state")).toHaveTextContent(
      "true"
    );

    expect(screen.getByTestId("sidebar-state")).toHaveTextContent("true");
  });

  it("initializes the sidebar as closed on mobile screens", () => {
    renderDashboardLayout(768);

    expect(screen.getByTestId("header-sidebar-state")).toHaveTextContent(
      "false"
    );

    expect(screen.getByTestId("sidebar-state")).toHaveTextContent("false");
  });

  it("shares sidebar state between Header and SideBar", () => {
    renderDashboardLayout(1024);

    fireEvent.click(
      screen.getByRole("button", { name: "Toggle from Header" })
    );

    expect(screen.getByTestId("header-sidebar-state")).toHaveTextContent(
      "false"
    );

    expect(screen.getByTestId("sidebar-state")).toHaveTextContent("false");

    fireEvent.click(
      screen.getByRole("button", { name: "Close from Sidebar" })
    );

    expect(screen.getByTestId("header-sidebar-state")).toHaveTextContent(
      "false"
    );

    expect(screen.getByTestId("sidebar-state")).toHaveTextContent("false");
  });
});
