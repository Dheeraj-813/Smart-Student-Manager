import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../Context/AuthContext";
import { changePassword } from "../Services/authServices";

const ChangePassword = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [loading, setLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");

    // Prevent duplicate submissions
    if (loading) return;

    // Check minimum password length
    if (newPassword.length < 12) {
      setErrorMessage("New password must contain at least 12 characters.");
      return;
    }

    // Check current password byte limit
    if (new TextEncoder().encode(currentPassword).length > 72) {
      setErrorMessage("Current password must not exceed 72 bytes.");
      return;
    }

    // Check new password byte limit
    if (new TextEncoder().encode(newPassword).length > 72) {
      setErrorMessage("New password must not exceed 72 bytes.");
      return;
    }

    // Prevent using the same password
    if (currentPassword === newPassword) {
      setErrorMessage(
        "New password must be different from the current password.",
      );
      return;
    }

    // Confirm password matching
    if (newPassword !== confirmPassword) {
      setErrorMessage("New password and confirm password do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await changePassword(currentPassword, newPassword);

      if (response.success) {
        toast.success(response.message || "Password changed successfully.");

        logout();

        navigate("/LoginForm", { replace: true });
      } else {
        setErrorMessage(response.message || "Unable to change password.");
        setErrorMessage(response.message);
        toast.error(response.message);
      }
    } catch (error) {
      const message =
        error.userMessage ||
        error.response?.data?.message ||
        "Unable to change password. Please try again.";

      setErrorMessage(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-center mb-2">Change Password</h2>

        <p className="text-center text-gray-500 mb-6">
          Update your account password
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-2 font-medium">Current Password</label>

            <input
              type="password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                setErrorMessage("");
              }}
              className="w-full border rounded-lg p-3"
              placeholder="Enter current password"
              required
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">New Password</label>

            <input
              type="password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setErrorMessage("");
              }}
              className="w-full border rounded-lg p-3"
              placeholder="Enter new password"
              required
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Confirm New Password
            </label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setErrorMessage("");
              }}
              className="w-full border rounded-lg p-3"
              placeholder="Confirm new password"
              required
            />
          </div>

          {errorMessage && (
            <p className="text-red-500 text-sm text-center">{errorMessage}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
