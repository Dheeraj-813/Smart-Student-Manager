import { NavLink, Link } from "react-router-dom";
import studentsCap from "../assets/students-cap.png";
import { useAuth } from "../Context/AuthContext";

const SideBar = ({ sidebarOpen, setSidebarOpen }) => {
const { user } = useAuth();

  const navigation = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "🏠",
      roles: ["admin", "teacher", "student"],
    },
    {
      label: "Students",
      path: "/dashboard/Student",
      icon: "👨‍🎓",
      roles: ["admin", "teacher"],
    },
    {
      label: "Add Student",
      path: "/dashboard/AddStudent",
      icon: "➕",
      roles: ["admin"],
    },
    {
      label: "Reports",
      path: "/dashboard/reports",
      icon: "📊",
      roles: ["admin", "teacher"],
    },
    {
      label: "My Academic Performance",
      path: "/dashboard/StudentReport",
      icon: "📄",
      roles: ["student"],
    },
  ];

  const visibleNavigation = navigation.filter((item) =>
    item.roles.includes(user?.role?.toLowerCase()),
  );

  return (
    <div
      className={`
        fixed lg:sticky
        top-0 left-0
        z-50
        h-screen
        bg-[var(--color-surface)] text-[var(--color-primary-text)] border-r border-[var(--color-border)]
        flex flex-col
        p-5
        shrink-0
        transition-all duration-300 ease-in-out
        ${sidebarOpen ? "lg:w-64" : "lg:w-20"}
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        w-64
      `}
    >
      {/* Logo / Title */}
      <div className="flex items-center justify-between mb-8">
        <Link to="/" className="flex items-center min-w-0">
          <img
            className="w-[25px] h-[25px] shrink-0"
            src={studentsCap}
            alt="Smart Student Manager logo"
          />

          {sidebarOpen && (
            <h1 className="text-xl font-bold ml-3 leading-tight break-words text-[var(--color-primary-text)]">
              Smart Student Manager
            </h1>
          )}
        </Link>

        {/* Close Button - Mobile */}
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden ml-2 shrink-0 w-8 h-8 flex items-center justify-center text-xl rounded text-[var(--color-primary-text)] hover:bg-[var(--color-background)] transition"
          aria-label="Close sidebar"
        >
          ✕
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex flex-col gap-4">
        {visibleNavigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/dashboard"}
            onClick={() => {
              if (window.innerWidth < 1024) {
                setSidebarOpen(false);
              }
            }}
            className={({ isActive }) =>
              `p-2 rounded flex items-center gap-2 transition-colors ${
                isActive
                  ? "bg-[var(--color-accent)] text-white"
                  : "text-[var(--color-primary-text)] hover:bg-[var(--color-background)]"
              }`
            }
          >
            <span>{item.icon}</span>
            {sidebarOpen && <span className="ml-3">{item.label}</span>}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default SideBar;
