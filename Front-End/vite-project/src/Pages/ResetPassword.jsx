
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import studentsCap from "../assets/students-cap.png";
import studManage from "../assets/StudentManage.jpg";
import ThemeToggle from "../Components/ThemeToggle";
import { cardBaseClasses } from "../Utils/cardStyles";
import { resetPassword } from "../Services/authServices";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const { newPassword, confirmPassword } = formData;

    // Validate reset token
    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      toast.error("Invalid or expired password reset link.");
      return;
    }

    // Validate minimum password length
    if (newPassword.length < 12) {
      toast.error("New password must contain at least 12 characters.");
      return;
    }

    // Validate bcrypt maximum password length
    if (new TextEncoder().encode(newPassword).length > 72) {
      toast.error("New password must not exceed 72 bytes.");
      return;
    }

    // Validate password confirmation
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await resetPassword(
        token,
        newPassword,
        confirmPassword
      );

      if (!response?.success) {
        throw new Error(
          response?.message || "Password reset failed."
        );
      }

      toast.success(
        response.message ||
          "Password reset successfully. Please log in."
      );

      setFormData({
        newPassword: "",
        confirmPassword: "",
      });

      setTimeout(() => {
        navigate("/LoginForm", { replace: true });
      }, 1500);
    } catch (error) {
      console.error("Reset password failed:", error);

      const errorMessage =
        error.response?.status === 429
          ? "Too many reset attempts. Please try again later."
          : error.response?.data?.message ||
            error.message ||
            "Unable to reset password. Please try again.";

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--color-background)] relative">

      {/* Theme Toggle */}
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      {/* Left Side - Logo and Illustration */}
      <div className="md:w-1/2 flex flex-col items-center justify-center">
        <div className="flex items-center space-x-3 mt-8 mb-6">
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

        <img
          className="w-full max-w-md"
          src={studManage}
          alt="Student management illustration"
        />
      </div>

      {/* Right Side - Reset Password Form */}
      <div className="md:w-1/2 flex items-center justify-center p-4">
        <form
          className={`${cardBaseClasses} p-8 w-full max-w-md`}
          onSubmit={handleSubmit}
        >
          <h1 className="text-2xl font-bold mb-4 text-[var(--color-primary-text)]">
            Reset Password
          </h1>

          <p className="text-[var(--color-secondary-text)] mb-6">
            Enter your new password and confirm it to update your account
            password.
          </p>

          {/* New Password */}
          <div className="mb-4">
            <label
              className="block text-[var(--color-secondary-text)] text-sm font-bold mb-2"
              htmlFor="newPassword"
            >
              New Password
            </label>

            <input
              className="shadow appearance-none border border-[var(--color-border)] bg-[var(--color-input)] text-[var(--color-primary-text)] placeholder:text-[var(--color-secondary-text)] rounded w-full py-2 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              id="newPassword"
              type="password"
              name="newPassword"
              placeholder="Enter new password"
              value={formData.newPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
              minLength={12}
            />
          </div>

          {/* Confirm Password */}
          <div className="mb-6">
            <label
              className="block text-[var(--color-secondary-text)] text-sm font-bold mb-2"
              htmlFor="confirmPassword"
            >
              Confirm Password
            </label>

            <input
              className="shadow appearance-none border border-[var(--color-border)] bg-[var(--color-input)] text-[var(--color-primary-text)] placeholder:text-[var(--color-secondary-text)] rounded w-full py-2 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              placeholder="Confirm new password"
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
              minLength={12}
            />
          </div>

          {/* Update Password Button */}
          <button
            className="w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            type="submit"
            disabled={loading}
          >
            {loading ? "Updating Password..." : "Update Password"}
          </button>

          {/* Back to Login */}
          <div className="text-center mt-6">
            <Link
              to="/LoginForm"
              className="text-sm text-[var(--color-accent)] hover:text-[var(--color-accent-hover)]"
            >
              Back to Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;
