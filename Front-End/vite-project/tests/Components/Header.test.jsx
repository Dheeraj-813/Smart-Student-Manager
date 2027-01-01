
import { render, screen, fireEvent } from "@testing-library/react";
import Header from "../../src/Components/Header";

// Mock child components because they are already tested separately.
vi.mock("../../src/Components/ThemeToggle", () => ({
  default: () => <button>Theme Toggle</button>,
}));

vi.mock("../../src/Components/UserProfile", () => ({
  default: () => <div>User Profile</div>,
}));

describe("Header Component", () => {
  const mockSetSidebarOpen = vi.fn();

  const renderHeader = (sidebarOpen = false) => {
    return render(
      <Header
        sidebarOpen={sidebarOpen}
        setSidebarOpen={mockSetSidebarOpen}
      />
    );
  };

  beforeEach(() => {
    mockSetSidebarOpen.mockClear();
  });

  it("renders the application title", () => {
    renderHeader();

    expect(
      screen.getByText("Student Record System")
    ).toBeInTheDocument();
  });

  it("renders the sidebar toggle button", () => {
    renderHeader();

    expect(
      screen.getByRole("button", { name: "Toggle sidebar" })
    ).toBeInTheDocument();
  });

  it("calls setSidebarOpen when the sidebar button is clicked", () => {
    renderHeader();

    fireEvent.click(
      screen.getByRole("button", { name: "Toggle sidebar" })
    );

    expect(mockSetSidebarOpen).toHaveBeenCalledTimes(1);
  });

  it("toggles the sidebar state from closed to open", () => {
    renderHeader();

    fireEvent.click(
      screen.getByRole("button", { name: "Toggle sidebar" })
    );

    expect(mockSetSidebarOpen).toHaveBeenCalledWith(
      expect.any(Function)
    );

    const updaterFunction =
      mockSetSidebarOpen.mock.calls[0][0];

    expect(updaterFunction(false)).toBe(true);
  });

  it("toggles the sidebar state from open to closed", () => {
    renderHeader(true);

    fireEvent.click(
      screen.getByRole("button", { name: "Toggle sidebar" })
    );

    const updaterFunction =
      mockSetSidebarOpen.mock.calls[0][0];

    expect(updaterFunction(true)).toBe(false);
  });

  it("sets the correct aria-expanded value", () => {
    const { rerender } = renderHeader(false);

    const toggleButton = screen.getByRole("button", {
      name: "Toggle sidebar",
    });

    expect(toggleButton).toHaveAttribute("aria-expanded", "false");

    rerender(
      <Header
        sidebarOpen={true}
        setSidebarOpen={mockSetSidebarOpen}
      />
    );

    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
  });

  it("renders ThemeToggle and UserProfile components", () => {
    renderHeader();

    expect(screen.getByText("Theme Toggle")).toBeInTheDocument();
    expect(screen.getByText("User Profile")).toBeInTheDocument();
  });
});
