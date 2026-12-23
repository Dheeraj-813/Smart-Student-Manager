import api from "../api/axios";

export const login = async (email, password) => {
    try {
        const response = await api.post("/auth/login", { email, password });
        return response.data;
    } catch (error) {
        console.error("Login failed:", error);
        throw error;
    }
};

export const register = async (name, email, password) => {
    try {
        const response = await api.post("/auth/register", { name, email, password });
        return response.data;
    } catch (error) {
        console.error("Registration failed:", error);
        throw error;
    }
};

// Get authenticated user's profile
export const getProfile = async () => {
  try {
    const response = await api.get("/auth/profile");
    return response.data;
  } catch (error) {
    console.error("Get profile failed:", error);
    throw error;
  }
};


// Change authenticated user's password
export const changePassword = async (currentPassword, newPassword) => {
  try {
    const response = await api.put("/auth/change-password", {
      currentPassword,
      newPassword,
    });

    return response.data;
  } catch (error) {
    console.error("Change password failed:", error);
    throw error;
  }
};

// Request a password reset email
export const forgotPassword = async (email) => {
  try {
    const response = await api.post("/auth/forgot-password", {
      email,
    });

    return response.data;
  } catch (error) {
    console.error("Forgot password failed:", error);
    throw error;
  }
};

// Reset password using the email token
export const resetPassword = async (token, newPassword, confirmPassword) => {
  try {
    const response = await api.post(`/auth/reset-password/${token}`, {
      newPassword,
      confirmPassword,
    });

    return response.data;
  } catch (error) {
    console.error("Reset password failed:", error);
    throw error;
  }
};