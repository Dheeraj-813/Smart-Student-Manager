
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useTheme } from "../../src/Context/useTheme";
import ThemeToggle from "../../src/Components/ThemeToggle";

vi.mock("../../src/Context/useTheme", () => ({
  useTheme: vi.fn(),
}));

describe("ThemeToggle Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("displays Dark button when the current theme is light", () => {
    useTheme.mockReturnValue({
      theme: "light",
      toggleTheme: vi.fn(),
    });

    render(<ThemeToggle />);

    expect(
      screen.getByRole("button", { name: "Switch to dark mode" })
    ).toBeInTheDocument();

    expect(screen.getByText("Dark")).toBeInTheDocument();
  });

  it("displays Light button when the current theme is dark", () => {
    useTheme.mockReturnValue({
      theme: "dark",
      toggleTheme: vi.fn(),
    });

    render(<ThemeToggle />);

    expect(
      screen.getByRole("button", { name: "Switch to light mode" })
    ).toBeInTheDocument();

    expect(screen.getByText("Light")).toBeInTheDocument();
  });

  it("has the correct accessible label and title in light mode", () => {
    useTheme.mockReturnValue({
      theme: "light",
      toggleTheme: vi.fn(),
    });

    render(<ThemeToggle />);

    const button = screen.getByRole("button");

    expect(button).toHaveAttribute("aria-label", "Switch to dark mode");
    expect(button).toHaveAttribute("title", "Switch to dark mode");
  });

  it("has the correct accessible label and title in dark mode", () => {
    useTheme.mockReturnValue({
      theme: "dark",
      toggleTheme: vi.fn(),
    });

    render(<ThemeToggle />);

    const button = screen.getByRole("button");

    expect(button).toHaveAttribute("aria-label", "Switch to light mode");
    expect(button).toHaveAttribute("title", "Switch to light mode");
  });

  it("calls toggleTheme when the button is clicked", async () => {
    const user = userEvent.setup();
    const toggleTheme = vi.fn();

    useTheme.mockReturnValue({
      theme: "light",
      toggleTheme,
    });

    render(<ThemeToggle />);

    await user.click(
      screen.getByRole("button", { name: "Switch to dark mode" })
    );

    expect(toggleTheme).toHaveBeenCalledTimes(1);
  });
});
