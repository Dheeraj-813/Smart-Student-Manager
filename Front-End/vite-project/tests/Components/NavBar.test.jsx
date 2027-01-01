import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import NavBar from "../../src/Components/NavBar";

let observerCallback;
let observeMock;
let disconnectMock;

vi.mock("../../src/Context/useTheme", () => ({
  useTheme: vi.fn(() => ({
    theme: "light",
    toggleTheme: vi.fn(),
  })),
}));

describe("NavBar Component", () => {
  beforeEach(() => {
    observeMock = vi.fn();
    disconnectMock = vi.fn();

    class MockIntersectionObserver {
      constructor(callback) {
        observerCallback = callback;
      }

      observe = observeMock;
      disconnect = disconnectMock;
      unobserve = vi.fn();
    }

    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const renderNavBar = () => {
    return render(
      <MemoryRouter>
        <>
          <NavBar />

          <section id="home">Home Section</section>
          <section id="features">Features Section</section>
          <section id="howitworks">How It Works Section</section>
          <section id="about">About Section</section>
        </>
      </MemoryRouter>,
    );
  };

  it("displays the application logo and brand name", () => {
    renderNavBar();

    expect(
      screen.getByAltText("Smart Student Manager logo"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: "Smart Student Manager" }),
    ).toHaveAttribute("href", "/");
  });

  it("displays all desktop navigation links", () => {
    renderNavBar();

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "#home",
    );

    expect(screen.getByRole("link", { name: "Features" })).toHaveAttribute(
      "href",
      "#features",
    );

    expect(screen.getByRole("link", { name: "How It Works" })).toHaveAttribute(
      "href",
      "#howitworks",
    );

    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "#about",
    );
  });

  it("navigates to the login page using Get Started", () => {
    renderNavBar();

    expect(screen.getByRole("link", { name: "Get Started" })).toHaveAttribute(
      "href",
      "/LoginForm",
    );
  });

  it("displays the ThemeToggle component", () => {
    renderNavBar();

    expect(
      screen.getByRole("button", { name: "Switch to dark mode" }),
    ).toBeInTheDocument();
  });

  it("keeps the mobile navigation menu initially closed", () => {
    renderNavBar();

    expect(
      screen.getByRole("button", { name: "Open navigation menu" }),
    ).toHaveAttribute("aria-expanded", "false");

    expect(
      screen.queryByRole("link", { name: "Close navigation menu" }),
    ).not.toBeInTheDocument();

    expect(
      document.getElementById("mobile-navigation"),
    ).not.toBeInTheDocument();
  });

  it("opens and closes the mobile navigation menu", async () => {
    const user = userEvent.setup();

    renderNavBar();

    await user.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );

    expect(
      screen.getByRole("button", { name: "Close navigation menu" }),
    ).toHaveAttribute("aria-expanded", "true");

    expect(document.getElementById("mobile-navigation")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Close navigation menu" }),
    );

    expect(
      screen.getByRole("button", { name: "Open navigation menu" }),
    ).toHaveAttribute("aria-expanded", "false");

    expect(
      document.getElementById("mobile-navigation"),
    ).not.toBeInTheDocument();
  });

  it("closes the mobile menu after clicking a navigation link", async () => {
    const user = userEvent.setup();

    renderNavBar();

    await user.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );

    const mobileNavigation = document.getElementById("mobile-navigation");

    await user.click(
      within(mobileNavigation).getByRole("link", { name: "Features" }),
    );

    expect(
      document.getElementById("mobile-navigation"),
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Open navigation menu" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("updates the active section when a section becomes visible", () => {
    renderNavBar();

    expect(observeMock).toHaveBeenCalledTimes(4);

    const featuresSection = document.getElementById("features");

    act(() => {
      observerCallback([
        {
          isIntersecting: true,
          target: featuresSection,
        },
      ]);
    });

    const featuresLink = screen.getByRole("link", { name: "Features" });

    expect(featuresLink.className).toContain("font-semibold");
    expect(featuresLink.className).toContain("text-blue-600");
  });
});
