import { useState, useEffect } from "react";
import studentsCap from "../assets/students-cap.png";
import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

const NavBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const sections = document.querySelectorAll(
      "#home, #features, #howitworks, #about",
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.2 },
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      observer.disconnect();
    };
  }, []);

  const navLinkClass = (sectionId) =>
    `flex items-center transition-colors ${
      activeSection === sectionId
        ? "text-blue-600 dark:text-blue-400 font-semibold"
        : "text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
    }`;

  const handleNavClick = () => {
    setIsOpen(false);
  };

  return (
    <nav className="bg-[var(--color-surface)] shadow-md border-b border-[var(--color-border)] sticky top-0 z-50">
      <div className="flex justify-between items-center px-6 py-4">
        {/* Logo and Brand */}
        <div className="flex items-center space-x-3">
          <img
            className="w-[45px] h-[45px]"
            src={studentsCap}
            alt="Smart Student Manager logo"
          />

          <Link
            to="/"
            className="text-xl font-bold text-[var(--color-primary-text)]"
          >
            Smart Student Manager
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex space-x-6 items-center">
          <a
            href="#home"
            aria-label="Home"
            onClick={handleNavClick}
            className={navLinkClass("home")}
          >
            {/* <i className="fa-solid fa-house" aria-hidden="true"></i> */}
            Home
          </a>

          <a
            href="#features"
            onClick={handleNavClick}
            className={navLinkClass("features")}
          >
            Features
          </a>

          <a
            href="#howitworks"
            onClick={handleNavClick}
            className={navLinkClass("howitworks")}
          >
            How It Works
          </a>

          <a
            href="#about"
            onClick={handleNavClick}
            className={navLinkClass("about")}
          >
            About
          </a>

          <ThemeToggle />

          <Link
            to="/LoginForm"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="md:hidden text-2xl text-[var(--color-primary-text)] hover:text-blue-600 dark:hover:text-blue-400"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          {isOpen ? "✖" : "☰"}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div
          id="mobile-navigation"
          className="md:hidden flex flex-col space-y-4 px-6 pb-4 bg-[var(--color-surface)] border-t border-[var(--color-border)]"
        >
          <a
            href="#home"
            onClick={handleNavClick}
            className={navLinkClass("home")}
          >
            Home
          </a>

          <a
            href="#features"
            onClick={handleNavClick}
            className={navLinkClass("features")}
          >
            Features
          </a>

          <a
            href="#howitworks"
            onClick={handleNavClick}
            className={navLinkClass("howitworks")}
          >
            How It Works
          </a>

          <a
            href="#about"
            onClick={handleNavClick}
            className={navLinkClass("about")}
          >
            About
          </a>

          <div className="flex justify-start">
            <ThemeToggle />
          </div>

          <Link
            to="/LoginForm"
            onClick={handleNavClick}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-center transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
          >
            Get Started
          </Link>
        </div>
      )}
    </nav>
  );
};

export default NavBar;
