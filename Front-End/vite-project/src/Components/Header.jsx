import ThemeToggle from "./ThemeToggle";
import UserProfile from "../Components/UserProfile";

const Header = ({ sidebarOpen, setSidebarOpen }) => {
  const handleSidebarToggle = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <div>
      {/* Top Bar */}
      <div className="flex justify-between items-center px-6 py-4 bg-[var(--color-surface)] text-[var(--color-primary-text)] shadow-md border-b border-[var(--color-border)] sticky top-0 z-40">
        {/* Left Section */}
        <div className="flex items-center gap-3">
          {/* Sidebar Toggle Button */}
          <button
            type="button"
            onClick={handleSidebarToggle}
            className="text-2xl p-1 rounded text-[var(--color-primary-text)] hover:bg-[var(--color-background)] transition focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            aria-label="Toggle sidebar"
            aria-expanded={sidebarOpen}
            aria-controls="sidebar"
          >
            ☰
          </button>

          {/* Logo / Title */}
          <div className="text-lg sm:text-2xl font-bold">
            Student Record System
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <UserProfile />
        </div>
      </div>
    </div>
  );
};

export default Header;
