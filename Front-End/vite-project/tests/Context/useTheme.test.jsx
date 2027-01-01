
import { renderHook } from "@testing-library/react";
import { ThemeContext } from "../../src/Context/ThemeContextDefinition";
import { useTheme } from "../../src/Context/useTheme";

describe("useTheme Hook", () => {
  const mockContext = {
    theme: "light",
    toggleTheme: vi.fn(),
  };

  it("should return the theme context value", () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: ({ children }) => (
        <ThemeContext.Provider value={mockContext}>
          {children}
        </ThemeContext.Provider>
      ),
    });

    expect(result.current).toEqual(mockContext);
  });

  it("should return the correct theme value", () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: ({ children }) => (
        <ThemeContext.Provider value={mockContext}>
          {children}
        </ThemeContext.Provider>
      ),
    });

    expect(result.current.theme).toBe("light");
  });

  it("should return the toggleTheme function", () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: ({ children }) => (
        <ThemeContext.Provider value={mockContext}>
          {children}
        </ThemeContext.Provider>
      ),
    });

    expect(result.current.toggleTheme).toBe(mockContext.toggleTheme);
  });

  it("should return the complete context object", () => {
    const contextValue = {
      theme: "dark",
      toggleTheme: vi.fn(),
      additionalValue: "test",
    };

    const { result } = renderHook(() => useTheme(), {
      wrapper: ({ children }) => (
        <ThemeContext.Provider value={contextValue}>
          {children}
        </ThemeContext.Provider>
      ),
    });

    expect(result.current).toEqual(contextValue);
  });

  it("should throw an error when used outside ThemeProvider", () => {
    expect(() => renderHook(() => useTheme())).toThrow(
      "useTheme must be used within a ThemeProvider"
    );
  });

  it("should display the expected error message outside ThemeProvider", () => {
    let thrownError;

    try {
      renderHook(() => useTheme());
    } catch (error) {
      thrownError = error;
    }

    expect(thrownError).toBeInstanceOf(Error);
    expect(thrownError.message).toBe(
      "useTheme must be used within a ThemeProvider"
    );
  });
});
