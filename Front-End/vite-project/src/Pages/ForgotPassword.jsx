
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import studentsCap from "../assets/students-cap.png";
import studManage from "../assets/StudentManage.jpg";
import ThemeToggle from "../Components/ThemeToggle";
import { cardBaseClasses } from "../Utils/cardStyles";
import { forgotPassword } from "../Services/authServices";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!email.trim()) {
      toast.error("Please enter your registered email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await forgotPassword(email.trim());

      toast.success(
        response.message ||
          "If an account exists with this email, a password reset link will be sent."
      );
    } catch (error) {
      const errorMessage =
        error.response?.status === 429
          ? "Too many requests. Please try again later."
          : error.response?.data?.message ||
            "Unable to process your request. Please try again.";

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

      {/* Right Side - Forgot Password Form */}
      <div className="md:w-1/2 flex items-center justify-center p-4">
        <form
          className={`${cardBaseClasses} p-8 w-full max-w-md`}
          onSubmit={handleSubmit}
        >
          <h1 className="text-2xl font-bold mb-4 text-[var(--color-primary-text)]">
            Forgot Password?
          </h1>

          <p className="text-[var(--color-secondary-text)] mb-6">
            Enter your registered email address. We will send you a link to
            reset your password.
          </p>

          <div className="mb-6">
            <label
              className="block text-[var(--color-secondary-text)] text-sm font-bold mb-2"
              htmlFor="email"
            >
              Registered Email
            </label>

            <input
              className="shadow appearance-none border border-[var(--color-border)] bg-[var(--color-input)] text-[var(--color-primary-text)] placeholder:text-[var(--color-secondary-text)] rounded w-full py-2 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              id="email"
              type="email"
              name="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <button
            className="w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            type="submit"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>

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

export default ForgotPassword;
