import { render, screen, within } from "@testing-library/react";
import { describe, test, expect } from "vitest";

import RecentStudent from "../../src/Components/RecentStudent";

describe("RecentStudent", () => {
  const students = [
    {
      _id: "1",
      name: "Rahul",
      course: "MCA",
      marks: 85,
      createdAt: "2026-12-20T10:00:00.000Z",
    },
    {
      _id: "2",
      name: "Priya",
      course: "MBA",
      marks: 92.5,
      createdAt: "2026-12-25T10:00:00.000Z",
    },
    {
      _id: "3",
      name: "Amit",
      course: "BSCIT",
      marks: 76.8,
      createdAt: "2026-12-22T10:00:00.000Z",
    },
    {
      _id: "4",
      name: "Sneha",
      course: "MCOM",
      marks: 88.456,
      createdAt: "2026-12-27T10:00:00.000Z",
    },
    {
      _id: "5",
      name: "Karan",
      course: "MSC",
      marks: 69,
      createdAt: "2026-12-23T10:00:00.000Z",
    },
    {
      _id: "6",
      name: "Neha",
      course: "BCOM",
      marks: 95,
      createdAt: "2026-12-26T10:00:00.000Z",
    },
    {
      _id: "7",
      name: "Rohan",
      course: "MSC IT",
      marks: 81.25,
      createdAt: "2026-12-21T10:00:00.000Z",
    },
  ];

  test("displays empty message when students array is empty", () => {
    render(<RecentStudent students={[]} />);

    expect(screen.getByText("No recent students found.")).toBeInTheDocument();

    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  test("displays empty message when students prop is undefined", () => {
    render(<RecentStudent />);

    expect(screen.getByText("No recent students found.")).toBeInTheDocument();
  });

  test("displays empty message when students prop is not an array", () => {
    render(<RecentStudent students="invalid data" />);

    expect(screen.getByText("No recent students found.")).toBeInTheDocument();
  });

  test("renders the Recent Students heading and table columns", () => {
    render(<RecentStudent students={students} />);

    expect(
      screen.getByRole("heading", { name: "Recent Students" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("columnheader", { name: "Name" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("columnheader", { name: "Course" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("columnheader", { name: "Marks" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("columnheader", { name: "Joining Date" }),
    ).toBeInTheDocument();
  });

  test("displays student information correctly", () => {
    render(<RecentStudent students={students} />);

    expect(screen.getByText("Priya")).toBeInTheDocument();
    expect(screen.getByText("MBA")).toBeInTheDocument();
    expect(screen.getByText("92.50%")).toBeInTheDocument();
  });

  test("sorts students by joining date with newest first", () => {
    render(<RecentStudent students={students} />);

    const rows = screen.getAllByRole("row");

    const displayedNames = rows.slice(1).map((row) => {
      return within(row).getAllByRole("cell")[0].textContent;
    });

    expect(displayedNames).toEqual(["Sneha", "Neha", "Priya", "Karan", "Amit"]);
  });

  test("displays only the five most recently added students", () => {
    render(<RecentStudent students={students} />);

    const rows = screen.getAllByRole("row");

    expect(rows).toHaveLength(6);

    expect(screen.queryByText("Rahul")).not.toBeInTheDocument();
    expect(screen.queryByText("Rohan")).not.toBeInTheDocument();
  });

  test("formats marks to two decimal places", () => {
    render(<RecentStudent students={students} />);

    expect(screen.getByText("88.46%")).toBeInTheDocument();
    expect(screen.getByText("92.50%")).toBeInTheDocument();
    expect(screen.getByText("95.00%")).toBeInTheDocument();
  });

  test("formats joining dates using the local date format", () => {
    render(<RecentStudent students={students} />);

    const expectedDate = new Date(
      "2026-12-27T10:00:00.000Z",
    ).toLocaleDateString();

    expect(screen.getByText(expectedDate)).toBeInTheDocument();
  });

  test("does not modify the original students array", () => {
    const originalStudents = [...students];

    render(<RecentStudent students={students} />);

    expect(students).toEqual(originalStudents);
  });
});
