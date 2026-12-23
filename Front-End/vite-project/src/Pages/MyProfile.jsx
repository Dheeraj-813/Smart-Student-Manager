import { useEffect, useState } from "react";
import { getProfile } from "../Services/authServices";

const MyProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getProfile();

        if (!response?.success || !response?.user) {
          throw new Error(
            response?.message || "Unable to retrieve profile information.",
          );
        }

        if (isMounted) {
          setProfile(response);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Something went wrong while loading your profile.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatRole = (role) => {
    if (!role) return "Not available";

    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-[var(--color-secondary-text)]">Loading profile...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="mx-auto max-w-3xl rounded-xl border border-red-300 bg-[var(--color-surface)] p-6 text-center">
        <p className="font-medium text-red-600">{error}</p>

        <button
          type="button"
          onClick={() => setRetryCount((prev) => prev + 1)}
          className="mt-4 rounded-lg bg-[var(--color-accent)] px-5 py-2 text-sm font-medium text-white transition hover:opacity-90"
        >
          Try Again
        </button>
      </div>
    );
  }
  const user = profile.user;

  const initials = user.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-primary-text)]">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-[var(--color-secondary-text)]">
          View your account and personal information.
        </p>
      </div>

      {/* Profile Overview */}
      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">
            {initials || "U"}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold text-[var(--color-primary-text)]">
              {user.name}
            </h2>

            <p className="mt-1 break-all text-sm text-[var(--color-secondary-text)]">
              {user.email}
            </p>

            <p className="mt-1 text-sm text-[var(--color-secondary-text)]">
              {formatRole(user.role)}
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-full bg-green-100 px-3 py-1.5 text-sm font-medium text-green-700">
            <span className="h-2 w-2 rounded-full bg-green-500"></span>
            Active
          </div>
        </div>
      </section>

      {/* Account Information */}
      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-[var(--color-primary-text)]">
          Account Information
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-[var(--color-secondary-text)]">
              Full Name
            </p>
            <p className="mt-1 font-medium text-[var(--color-primary-text)]">
              {user.name}
            </p>
          </div>

          <div>
            <p className="text-sm text-[var(--color-secondary-text)]">
              Email Address
            </p>
            <p className="mt-1 break-all font-medium text-[var(--color-primary-text)]">
              {user.email}
            </p>
          </div>

          <div>
            <p className="text-sm text-[var(--color-secondary-text)]">
              Account Role
            </p>
            <p className="mt-1 font-medium text-[var(--color-primary-text)]">
              {formatRole(user.role)}
            </p>
          </div>

          <div>
            <p className="text-sm text-[var(--color-secondary-text)]">
              Account Created
            </p>
            <p className="mt-1 font-medium text-[var(--color-primary-text)]">
              {formatDate(user.createdAt)}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MyProfile;
