
import { render, screen, fireEvent, act } from "@testing-library/react";
import { renderHook } from "@testing-library/react";
import { ThemeProvider } from "../../src/Context/ThemeContext";
import { useTheme } from "../../src/Context/useTheme";

const THEME_STORAGE_KEY = "smart-student-manager-theme";

// Test component to access ThemeProvider values.
const ThemeConsumer = () => {
  const { theme, toggleTheme, setTheme } = useTheme();

  return (
    <div>
      <p data-testid="current-theme">{theme}</p>

      <button onClick={toggleTheme}>
        Toggle Theme
      </button>

      <button onClick={() => setTheme("dark")}>
        Set Dark
      </button>

      <button onClick={() => setTheme("light")}>
        Set Light
      </button>

      <button onClick={() => setTheme("invalid")}>
        Set Invalid
      </button>
    </div>
  );
};

// Helper to provide a mocked system theme.
const mockMatchMedia = (matches = false) => {
  const mediaQuery = {
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };

  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockReturnValue(mediaQuery),
  });

  return mediaQuery;
};

describe("ThemeContext and useTheme", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.style.colorScheme = "";

    mockMatchMedia(false);
  });

  it("uses the system theme when no saved preference exists", () => {
    mockMatchMedia(true);

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId("current-theme")).toHaveTextContent("dark");
  });

  it("restores the saved light theme from localStorage", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");

    mockMatchMedia(true);

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId("current-theme")).toHaveTextContent("light");
  });

  it("restores the saved dark theme from localStorage", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");

    mockMatchMedia(false);

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId("current-theme")).toHaveTextContent("dark");
  });

  it("toggles the theme from light to dark", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Toggle Theme" }));

    expect(screen.getByTestId("current-theme")).toHaveTextContent("dark");
  });

  it("toggles the theme from dark to light", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Toggle Theme" }));

    expect(screen.getByTestId("current-theme")).toHaveTextContent("light");
  });

  it("changes the theme using setTheme", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Set Dark" }));

    expect(screen.getByTestId("current-theme")).toHaveTextContent("dark");
  });

  it("does not change the theme when an invalid value is provided", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Set Invalid" }));

    expect(screen.getByTestId("current-theme")).toHaveTextContent("light");
  });

  it("saves the manually selected theme in localStorage", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Set Dark" }));

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("updates the document root theme properties", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Set Dark" }));

    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });

  it("responds to operating system theme changes", () => {
    const mediaQuery = mockMatchMedia(false);

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    const changeHandler =
      mediaQuery.addEventListener.mock.calls[0][1];

    act(() => {
      changeHandler({ matches: true });
    });

    expect(screen.getByTestId("current-theme")).toHaveTextContent("dark");
  });

  it("removes the system theme event listener on unmount", () => {
    const mediaQuery = mockMatchMedia(false);

    const { unmount } = render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    const changeHandler =
      mediaQuery.addEventListener.mock.calls[0][1];

    unmount();

    expect(mediaQuery.removeEventListener).toHaveBeenCalledWith(
      "change",
      changeHandler
    );
  });

  it("throws an error when useTheme is used outside ThemeProvider", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => renderHook(() => useTheme())).toThrow(
      "useTheme must be used within a ThemeProvider"
    );

    consoleError.mockRestore();
  });
});
