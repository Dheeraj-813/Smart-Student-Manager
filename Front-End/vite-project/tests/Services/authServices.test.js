
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import api from "../../src/api/axios";

import {
  login,
  register,
  getProfile,
  changePassword,
  forgotPassword,
  resetPassword,
} from "../../src/Services/authServices";

// Mock the Axios instance to prevent real HTTP requests.
vi.mock("../../src/api/axios", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

describe("authServices", () => {
  const mockResponse = {
    data: { message: "Operation successful" },
  };

  const mockError = new Error("API request failed");

  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // LOGIN
  it("sends login credentials and returns response data", async () => {
    api.post.mockResolvedValue(mockResponse);

    const result = await login("admin@example.com", "password123");

    expect(api.post).toHaveBeenCalledWith("/auth/login", {
      email: "admin@example.com",
      password: "password123",
    });

    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when login fails", async () => {
    api.post.mockRejectedValue(mockError);

    await expect(
      login("admin@example.com", "password123")
    ).rejects.toThrow("API request failed");
  });

  // REGISTER
  it("sends registration details and returns response data", async () => {
    api.post.mockResolvedValue(mockResponse);

    const result = await register(
      "Test User",
      "test@example.com",
      "password123"
    );

    expect(api.post).toHaveBeenCalledWith("/auth/register", {
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    });

    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when registration fails", async () => {
    api.post.mockRejectedValue(mockError);

    await expect(
      register("Test User", "test@example.com", "password123")
    ).rejects.toThrow("API request failed");
  });

  // GET PROFILE
  it("fetches the authenticated user's profile", async () => {
    api.get.mockResolvedValue(mockResponse);

    const result = await getProfile();

    expect(api.get).toHaveBeenCalledWith("/auth/profile");
    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when fetching the profile fails", async () => {
    api.get.mockRejectedValue(mockError);

    await expect(getProfile()).rejects.toThrow("API request failed");
  });

  // CHANGE PASSWORD
  it("sends current and new passwords and returns response data", async () => {
    api.put.mockResolvedValue(mockResponse);

    const result = await changePassword("oldPassword123", "newPassword123");

    expect(api.put).toHaveBeenCalledWith("/auth/change-password", {
      currentPassword: "oldPassword123",
      newPassword: "newPassword123",
    });

    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when changing the password fails", async () => {
    api.put.mockRejectedValue(mockError);

    await expect(
      changePassword("oldPassword123", "newPassword123")
    ).rejects.toThrow("API request failed");
  });

  // FORGOT PASSWORD
  it("sends the email address for a password reset request", async () => {
    api.post.mockResolvedValue(mockResponse);

    const result = await forgotPassword("user@example.com");

    expect(api.post).toHaveBeenCalledWith("/auth/forgot-password", {
      email: "user@example.com",
    });

    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when the forgot password request fails", async () => {
    api.post.mockRejectedValue(mockError);

    await expect(
      forgotPassword("user@example.com")
    ).rejects.toThrow("API request failed");
  });

  // RESET PASSWORD
  it("sends the reset token and password details", async () => {
    api.post.mockResolvedValue(mockResponse);

    const result = await resetPassword(
      "reset-token-123",
      "newPassword123",
      "newPassword123"
    );

    expect(api.post).toHaveBeenCalledWith(
      "/auth/reset-password/reset-token-123",
      {
        newPassword: "newPassword123",
        confirmPassword: "newPassword123",
      }
    );

    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when resetting the password fails", async () => {
    api.post.mockRejectedValue(mockError);

    await expect(
      resetPassword(
        "reset-token-123",
        "newPassword123",
        "newPassword123"
      )
    ).rejects.toThrow("API request failed");
  });
});
