
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

const UserProfile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const profileRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const displayName = user?.name || "User";
  const displayRole = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "User";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate("/LoginForm", { replace: true });
  };

  const handleNavigation = (path) => {
    setIsOpen(false);
    navigate(path);
  };

  return (
    <div className="relative" ref={profileRef}>
      {/* Profile button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Open user profile menu"
        className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-2 transition-colors hover:bg-[var(--color-background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
          {initials || "U"}
        </div>

        <div className="hidden text-left sm:block">
          <p className="text-sm font-semibold text-[var(--color-primary-text)]">
            {displayName}
          </p>
          <p className="text-xs text-[var(--color-secondary-text)]">
            {displayRole}
          </p>
        </div>

        <span className="text-xs text-[var(--color-secondary-text)]">
          {isOpen ? "▲" : "▼"}
        </span>
      </button>

      {/* Profile dropdown */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-lg">
          {/* User information */}
          <div className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                {initials || "U"}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[var(--color-primary-text)]">
                  {displayName}
                </p>
                <p className="truncate text-xs text-[var(--color-secondary-text)]">
                  {user?.email || ""}
                </p>
                <p className="mt-1 text-xs text-[var(--color-secondary-text)]">
                  {displayRole}
                </p>
              </div>
            </div>

            {/* Active status */}
            <div className="mt-4 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500"></span>
              <span className="text-xs font-medium text-green-600">
                Active
              </span>
            </div>
          </div>

          <div className="border-t border-[var(--color-border)]"></div>

          {/* Profile actions */}
          <div className="p-2">
            <button
              type="button"
              onClick={() => handleNavigation("/dashboard/profile")}
              className="w-full rounded-lg px-3 py-2 text-left text-sm text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-background)]"
            >
              My Profile
            </button>

            <button
              type="button"
              onClick={() =>
                handleNavigation("/dashboard/change-password")
              }
              className="w-full rounded-lg px-3 py-2 text-left text-sm text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-background)]"
            >
              Change Password
            </button>
          </div>

          <div className="border-t border-[var(--color-border)]"></div>

          {/* Logout */}
          <div className="p-2">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;