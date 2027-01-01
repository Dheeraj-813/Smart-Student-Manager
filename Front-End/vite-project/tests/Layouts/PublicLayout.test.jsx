
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import PublicLayout from "../../src/Layouts/PublicLayout";

vi.mock("../../src/Components/NavBar", () => ({
  default: () => <header data-testid="navbar">NavBar</header>,
}));

vi.mock("../../src/Components/Footer", () => ({
  default: () => <footer data-testid="footer">Footer</footer>,
}));

describe("PublicLayout Component", () => {
  const renderPublicLayout = () => {
    return render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<div>Public Page Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
  };

  it("renders the public layout", () => {
    const { container } = renderPublicLayout();

    expect(container.firstChild).toBeInTheDocument();
  });

  it("renders the NavBar component", () => {
    renderPublicLayout();

    expect(screen.getByTestId("navbar")).toBeInTheDocument();
  });

  it("renders the main content area", () => {
    renderPublicLayout();

    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  it("renders nested route content through Outlet", () => {
    renderPublicLayout();

    expect(screen.getByText("Public Page Content")).toBeInTheDocument();
  });

  it("renders the Footer component", () => {
    renderPublicLayout();

    expect(screen.getByTestId("footer")).toBeInTheDocument();
  });

  it("renders NavBar, main content and Footer in the correct order", () => {
    renderPublicLayout();

    const layout = screen.getByTestId("navbar").parentElement;

    const children = Array.from(layout.children);

    expect(children[0]).toHaveAttribute("data-testid", "navbar");
    expect(children[1].tagName).toBe("MAIN");
    expect(children[2]).toHaveAttribute("data-testid", "footer");
  });
});
