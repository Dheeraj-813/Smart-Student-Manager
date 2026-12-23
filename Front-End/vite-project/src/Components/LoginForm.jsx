import studentsCap from "../assets/students-cap.png";
import studManage from "../assets/StudentManage.jpg";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { validateLogin } from "../Utils/Validation";
import { login } from "../Services/authServices";
import { useAuth } from "../Context/AuthContext";
import { toast } from "react-toastify";
import ThemeToggle from "./ThemeToggle";
import { cardBaseClasses } from "../Utils/cardStyles";

function LoginForm() {
  // State to manage form data validation
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  // State to manage form validation errors.
  const [errors, setErrors] = useState({});

  // State to manage loading state during form submission
  const [loading, setLoading] = useState(false);

  // Handle input changes and update form data state
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Use navigate hook from react-router-dom to programmatically navigate after successful login
  const navigate = useNavigate();

  // Use the useAuth hook to access the login function from AuthContext
  const { login: authLogin } = useAuth();

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const validationErrors = validateLogin(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const response = await login(formData.email, formData.password);

      if (!response?.success || !response?.token || !response?.user) {
        throw new Error("Invalid login response received from server.");
      }

      authLogin(response.token, response.user, formData.rememberMe);

      navigate("/dashboard");

      toast.success(`Welcome, ${response.user.name}!`);
    } catch (error) {
      console.error("Login failed:", error);

      const errorMessage =
        error.response?.status === 429
          ? "Too many login attempts. Please try again later."
          : error.response?.data?.message ||
            error.userMessage ||
            error.message ||
            "Login failed. Please check your credentials and try again.";

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen flex flex-col md:flex-row bg-[var(--color-background)] relative">
        <div className="absolute top-4 right-4 z-10">
          <ThemeToggle />
        </div>
        {/* Left side - Logo + image */}
        <div className="md:w-1/2 flex flex-col items-center justify-center">
          {/* Logo */}
          <div className="flex items-center space-x-3 mt-8 mb-6">
            <img
              className="w-[45px] h-[45px]"
              src={studentsCap}
              alt="Smart Student Manager logo"
            />
            <span className="text-xl font-bold text-[var(--color-primary-text)]">
              <Link
                to="/"
                className="text-xl font-bold text-[var(--color-primary-text)]"
              >
                Smart Student Manager
              </Link>
            </span>
          </div>

          <img
            className="w-full max-w-md"
            src={studManage}
            alt="Student management illustration"
          />
        </div>

        {/* Right side - Login form */}
        <div className="md:w-1/2 flex items-center justify-center">
          <form
            className={`${cardBaseClasses} p-8 w-full max-w-md`}
            onSubmit={handleSubmit}
          >
            <h1 className="text-2xl font-bold mb-6 text-[var(--color-primary-text)]">
              Welcome Back
              <br />
            </h1>

            <h2 className="font-semibold text-[var(--color-secondary-text)] mb-4">
              Sign in to continue to Smart Student Manager
            </h2>
            <div className="mb-4">
              <label
                className="block text-[var(--color-secondary-text)] text-sm font-bold mb-2"
                htmlFor="email"
              >
                Email
              </label>
              <input
                className="shadow appearance-none border border-[var(--color-border)] bg-[var(--color-input)] text-[var(--color-primary-text)] placeholder:text-[var(--color-secondary-text)] rounded w-full py-2 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                onChange={handleChange}
                value={formData.email}
                autoComplete="email"
                required
              />

              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email}</p>
              )}
            </div>
            <div className="mb-6">
              <label
                className="block text-[var(--color-primary-text)] text-sm font-bold mb-2"
                htmlFor="password"
              >
                Password
              </label>
              <input
                className="shadow appearance-none border border-[var(--color-border)] bg-[var(--color-input)] text-[var(--color-primary-text)] placeholder:text-[var(--color-secondary-text)] rounded w-full py-2 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                id="password"
                type="password"
                name="password"
                placeholder="Password"
                onChange={handleChange}
                value={formData.password}
                autoComplete="current-password"
                required
              />

              {errors.password && (
                <p className="text-red-500 text-sm">{errors.password}</p>
              )}
            </div>

            <div className="flex justify-between items-center mt-4">
              <Link
                to="/forgot-password"
                className="text-sm text-[var(--color-accent)] hover:text-[var(--color-accent-hover)]"
              >
                Forgot Password?
              </Link>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  className="form-checkbox h-4 w-4 accent-[var(--color-accent)] focus:ring-[var(--color-accent)] border-[var(--color-border)] rounded"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                />

                <span className="text-sm text-[var(--color-secondary-text)]">
                  Remember me
                </span>
              </label>
            </div>

            <div className="items-center justify-between mt-6">
              <button
                className="w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                type="submit"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default LoginForm;
