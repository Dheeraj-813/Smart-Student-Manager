
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import StudentReportLayout from "../../src/Layouts/StudentReportLayout";

describe("StudentReportLayout", () => {
  beforeEach(() => {
    render(
      <MemoryRouter initialEntries={["/report"]}>
        <Routes>
          <Route element={<StudentReportLayout />}>
            <Route
              path="/report"
              element={<p>Student Report Content</p>}
            />
          </Route>
        </Routes>
      </MemoryRouter>
    );
  });

  test("renders nested route content through Outlet", () => {
    expect(screen.getByText("Student Report Content")).toBeInTheDocument();
  });

  test("renders the main report wrapper with correct styling classes", () => {
    const main = screen.getByRole("main");

    expect(main).toHaveClass(
      "min-h-screen",
      "border",
      "border-black",
      "dark:border-white",
      "bg-[var(--color-background)]",
      "p-4",
      "print:bg-white",
      "print:border-0",
      "print:p-0"
    );
  });

  test("renders the inner report page with correct dimensions and styling", () => {
    const reportContainer = screen
      .getByText("Student Report Content")
      .parentElement;

    expect(reportContainer).toHaveClass(
      "box-border",
      "mx-auto",
      "min-h-[1123px]",
      "w-full",
      "max-w-[794px]",
      "border",
      "border-black",
      "dark:border-white",
      "bg-[var(--color-surface)]",
      "text-[var(--color-primary-text)]",
      "p-8",
      "shadow-lg"
    );
  });

  test("includes print-specific styling on the report page", () => {
    const reportContainer = screen
      .getByText("Student Report Content")
      .parentElement;

    expect(reportContainer).toHaveClass(
      "print:bg-white",
      "print:text-gray-800",
      "print:shadow-none",
      "print:border-black",
      "print:min-h-0",
      "print:w-full",
      "print:max-w-none",
      "print:p-0"
    );
  });
});
