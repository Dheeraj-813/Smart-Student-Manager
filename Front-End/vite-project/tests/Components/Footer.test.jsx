
import { render, screen } from "@testing-library/react";
import Footer from "../../src/Components/Footer";

describe("Footer Component", () => {
  it("renders the footer element", () => {
    render(<Footer />);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("displays the application name", () => {
    render(<Footer />);

    expect(
      screen.getByRole("heading", { name: "Smart Student Manager" })
    ).toBeInTheDocument();
  });

  it("displays the application description", () => {
    render(<Footer />);

    expect(
      screen.getByText(
        /Simplify student management, track performance, and make better academic decisions\./
      )
    ).toBeInTheDocument();
  });

  it("displays the Useful Links section", () => {
    render(<Footer />);

    expect(
      screen.getByRole("heading", { name: "Useful Links" })
    ).toBeInTheDocument();
  });

  it("displays all four navigation links with correct destinations", () => {
    render(<Footer />);

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "#home"
    );

    expect(screen.getByRole("link", { name: "Features" })).toHaveAttribute(
      "href",
      "#features"
    );

    expect(screen.getByRole("link", { name: "How It Works" })).toHaveAttribute(
      "href",
      "#howitworks"
    );

    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "#about"
    );
  });

  it("displays the Contact Us information", () => {
    render(<Footer />);

    expect(screen.getByText(/123 Main Street/)).toBeInTheDocument();
    expect(screen.getByText(/example@email\.com/)).toBeInTheDocument();
  });

  it("displays the current year in the copyright text", () => {
    render(<Footer />);

    const currentYear = new Date().getFullYear();

    expect(
      screen.getByText((content) =>
        content.includes(`${currentYear} Smart Student Manager`)
      )
    ).toBeInTheDocument();
  });

  it("displays a Back to top link pointing to the home section", () => {
    render(<Footer />);

    expect(
      screen.getByRole("link", { name: "Back to top" })
    ).toHaveAttribute("href", "#home");
  });
});
