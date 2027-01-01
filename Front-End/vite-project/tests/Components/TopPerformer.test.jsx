
import { render, screen, within } from "@testing-library/react";
import TopPerformer from "../../src/Components/TopPerformer";

describe("TopPerformer Component", () => {
  const students = [
    {
      _id: "1",
      name: "Rahul",
      course: "MCA",
      marks: 75,
    },
    {
      _id: "2",
      name: "Priya",
      course: "MBA",
      marks: 95,
    },
    {
      _id: "3",
      name: "Amit",
      course: "BSCIT",
      marks: 85,
    },
    {
      _id: "4",
      name: "Sneha",
      course: "MCOM",
      marks: 65,
    },
    {
      _id: "5",
      name: "Neha",
      course: "MSC",
      marks: 90,
    },
    {
      _id: "6",
      name: "Karan",
      course: "BCOM",
      marks: 55,
    },
  ];

  it("should display fallback message when students array is empty", () => {
    render(<TopPerformer students={[]} />);

    expect(screen.getByText("No performers found.")).toBeInTheDocument();
  });

  it("should display fallback message when students is undefined", () => {
    render(<TopPerformer />);

    expect(screen.getByText("No performers found.")).toBeInTheDocument();
  });

  it("should display fallback message when students is not an array", () => {
    render(<TopPerformer students="invalid data" />);

    expect(screen.getByText("No performers found.")).toBeInTheDocument();
  });

  it("should display the Top Performers heading", () => {
    render(<TopPerformer students={students} />);

    expect(
      screen.getByRole("heading", { name: "Top Performers" })
    ).toBeInTheDocument();
  });

  it("should display all table column headings", () => {
    render(<TopPerformer students={students} />);

    expect(screen.getByRole("columnheader", { name: "Rank" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Name" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Course" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Marks" })).toBeInTheDocument();
  });

  it("should sort students by marks in descending order", () => {
    render(<TopPerformer students={students} />);

    const rows = screen.getAllByRole("row").slice(1);

    expect(within(rows[0]).getByText("Priya")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Neha")).toBeInTheDocument();
    expect(within(rows[2]).getByText("Amit")).toBeInTheDocument();
    expect(within(rows[3]).getByText("Rahul")).toBeInTheDocument();
    expect(within(rows[4]).getByText("Sneha")).toBeInTheDocument();
  });

  it("should display only the top five students", () => {
    render(<TopPerformer students={students} />);

    const rows = screen.getAllByRole("row");

    expect(rows).toHaveLength(6);
    expect(screen.queryByText("Karan")).not.toBeInTheDocument();
  });

  it("should display gold, silver and bronze medals for the top three students", () => {
    render(<TopPerformer students={students} />);

    const rows = screen.getAllByRole("row").slice(1);

    expect(within(rows[0]).getByText("🥇")).toBeInTheDocument();
    expect(within(rows[1]).getByText("🥈")).toBeInTheDocument();
    expect(within(rows[2]).getByText("🥉")).toBeInTheDocument();
  });

  it("should display numeric ranks for fourth and fifth positions", () => {
    render(<TopPerformer students={students} />);

    const rows = screen.getAllByRole("row").slice(1);

    expect(within(rows[3]).getByText("4")).toBeInTheDocument();
    expect(within(rows[4]).getByText("5")).toBeInTheDocument();
  });

  it("should display student names and courses correctly", () => {
    render(<TopPerformer students={students} />);

    expect(screen.getByText("Priya")).toBeInTheDocument();
    expect(screen.getByText("MBA")).toBeInTheDocument();
    expect(screen.getByText("Neha")).toBeInTheDocument();
    expect(screen.getByText("MSC")).toBeInTheDocument();
  });

  it("should format student marks to two decimal places", () => {
    render(<TopPerformer students={students} />);

    expect(screen.getByText("95.00%")).toBeInTheDocument();
    expect(screen.getByText("90.00%")).toBeInTheDocument();
    expect(screen.getByText("85.00%")).toBeInTheDocument();
  });

  it("should not modify the original students array", () => {
    const originalStudents = [...students];

    render(<TopPerformer students={students} />);

    expect(students).toEqual(originalStudents);
  });
});
