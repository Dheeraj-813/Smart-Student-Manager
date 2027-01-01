import { describe, it, expect, vi, beforeEach } from "vitest";

import {
  render,
  screen,
  waitFor,
  fireEvent,
  act,
} from "@testing-library/react";

import MyProfile from "../../src/Pages/MyProfile";
import { getProfile } from "../../src/Services/authServices";

// Mock auth service
vi.mock("../../src/Services/authServices", () => ({
  getProfile: vi.fn(),
}));

describe("MyProfile Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockUser = {
    name: "Dheeraj Parab",
    email: "dheeraj@example.com",
    role: "admin",
    createdAt: "2024-01-15T12:00:00.000Z",
  };

  const mockProfile = {
    success: true,
    user: mockUser,
  };

  const renderMyProfile = () => {
    return render(<MyProfile />);
  };

  // 1. Loading state

  it("should display the loading message initially", () => {
    getProfile.mockReturnValue(new Promise(() => {}));

    renderMyProfile();

    expect(screen.getByText("Loading profile...")).toBeInTheDocument();
  });

  // 2. API request

  it("should call getProfile when the component mounts", async () => {
    getProfile.mockResolvedValue(mockProfile);

    renderMyProfile();

    await waitFor(() => {
      expect(getProfile).toHaveBeenCalledTimes(1);
    });
  });

  // 3. Profile rendering

  it("should display the My Profile heading and description", async () => {
    getProfile.mockResolvedValue(mockProfile);

    renderMyProfile();

    expect(
      await screen.findByRole("heading", {
        name: "My Profile",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/View your account and personal information/i),
    ).toBeInTheDocument();
  });

  it("should display the user's full name", async () => {
    getProfile.mockResolvedValue(mockProfile);

    renderMyProfile();

    expect(
      await screen.findByRole("heading", {
        name: "Dheeraj Parab",
      }),
    ).toBeInTheDocument();
  });

  it("should display the user's email address", async () => {
    getProfile.mockResolvedValue(mockProfile);

    renderMyProfile();

    const emailElements = await screen.findAllByText("dheeraj@example.com");

    expect(emailElements).toHaveLength(2);
  });

  it("should handle a missing email address", async () => {
    const userWithoutEmail = Object.fromEntries(
      Object.entries(mockUser).filter(([key]) => key !== "email"),
    );

    getProfile.mockResolvedValue({
      success: true,
      user: userWithoutEmail,
    });

    renderMyProfile();

    await screen.findByRole("heading", {
      name: "My Profile",
    });

    expect(screen.queryByText("dheeraj@example.com")).not.toBeInTheDocument();
  });

  it("should display the formatted account role", async () => {
    getProfile.mockResolvedValue(mockProfile);

    renderMyProfile();

    const roleElements = await screen.findAllByText("Admin");

    expect(roleElements).toHaveLength(2);
  });

  it("should display the user's initials", async () => {
    getProfile.mockResolvedValue(mockProfile);

    renderMyProfile();

    expect(await screen.findByText("DP")).toBeInTheDocument();
  });

  it("should display initials from the first two words of the user's name", async () => {
    getProfile.mockResolvedValue({
      success: true,
      user: {
        ...mockUser,
        name: "Dheeraj Prakash Parab",
      },
    });

    renderMyProfile();

    expect(await screen.findByText("DP")).toBeInTheDocument();
  });

  it("should handle extra whitespace when generating user initials", async () => {
    getProfile.mockResolvedValue({
      success: true,
      user: {
        ...mockUser,
        name: "  Dheeraj    Prakash   Parab  ",
      },
    });

    renderMyProfile();

    expect(await screen.findByText("DP")).toBeInTheDocument();
  });

  it("should display the Active status", async () => {
    getProfile.mockResolvedValue(mockProfile);

    renderMyProfile();

    expect(await screen.findByText("Active")).toBeInTheDocument();
  });

  it("should display the Account Information section", async () => {
    getProfile.mockResolvedValue(mockProfile);

    renderMyProfile();

    expect(
      await screen.findByRole("heading", {
        name: "Account Information",
      }),
    ).toBeInTheDocument();
  });

  it("should display the formatted account creation date", async () => {
    getProfile.mockResolvedValue(mockProfile);

    renderMyProfile();

    const expectedDate = new Date(mockUser.createdAt).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
      },
    );

    expect(await screen.findByText(expectedDate)).toBeInTheDocument();
  });

  // 4. Fallback values

  it("should display default initials when the user's name is missing", async () => {
    getProfile.mockResolvedValue({
      success: true,
      user: {
        name: "",
        email: "student@example.com",
        role: "student",
        createdAt: "2024-01-15T12:00:00.000Z",
      },
    });

    renderMyProfile();

    expect(await screen.findByText("U")).toBeInTheDocument();
  });

  it("should display default initials when the user's name is undefined", async () => {
    const userWithoutName = Object.fromEntries(
      Object.entries(mockUser).filter(([key]) => key !== "name"),
    );

    getProfile.mockResolvedValue({
      success: true,
      user: userWithoutName,
    });

    renderMyProfile();

    expect(await screen.findByText("U")).toBeInTheDocument();
  });

  it("should display Not available when the user's role is missing", async () => {
    getProfile.mockResolvedValue({
      success: true,
      user: {
        ...mockUser,
        role: "",
      },
    });

    renderMyProfile();

    await screen.findByRole("heading", {
      name: "My Profile",
    });

    expect(screen.getAllByText("Not available")).toHaveLength(2);
  });

  it("should display Not available when the account creation date is missing", async () => {
    getProfile.mockResolvedValue({
      success: true,
      user: {
        ...mockUser,
        createdAt: null,
      },
    });

    renderMyProfile();

    await screen.findByRole("heading", {
      name: "My Profile",
    });

    expect(screen.getByText("Not available")).toBeInTheDocument();
  });

  it("should display Not available when the account creation date is invalid", async () => {
    getProfile.mockResolvedValue({
      success: true,
      user: {
        ...mockUser,
        createdAt: "invalid-date",
      },
    });

    renderMyProfile();

    await screen.findByRole("heading", {
      name: "My Profile",
    });

    expect(screen.getByText("Not available")).toBeInTheDocument();
  });

  // 5. Error handling

  it("should display an error when the API request fails", async () => {
    getProfile.mockRejectedValue(new Error("Network connection failed."));

    renderMyProfile();

    expect(
      await screen.findByText("Network connection failed."),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Try Again",
      }),
    ).toBeInTheDocument();
  });

  it("should display the server error message", async () => {
    getProfile.mockRejectedValue({
      response: {
        data: {
          message: "Session expired. Please log in again.",
        },
      },
    });

    renderMyProfile();

    expect(
      await screen.findByText("Session expired. Please log in again."),
    ).toBeInTheDocument();
  });

  it("should prioritize the server error message over the JavaScript error message", async () => {
    getProfile.mockRejectedValue({
      message: "Request failed.",
      response: {
        data: {
          message: "Session expired. Please log in again.",
        },
      },
    });

    renderMyProfile();

    expect(
      await screen.findByText("Session expired. Please log in again."),
    ).toBeInTheDocument();

    expect(screen.queryByText("Request failed.")).not.toBeInTheDocument();
  });

  it("should display the default error when the API response is unsuccessful", async () => {
    getProfile.mockResolvedValue({
      success: false,
      message: "Unable to retrieve profile information.",
    });

    renderMyProfile();

    expect(
      await screen.findByText("Unable to retrieve profile information."),
    ).toBeInTheDocument();
  });

  it("should display the default error when the API provides no error message", async () => {
    getProfile.mockRejectedValue({});

    renderMyProfile();

    expect(
      await screen.findByText(
        "Something went wrong while loading your profile.",
      ),
    ).toBeInTheDocument();
  });

  it("should display the fallback error when an unsuccessful API response has no message", async () => {
    getProfile.mockResolvedValue({
      success: false,
    });

    renderMyProfile();

    expect(
      await screen.findByText("Unable to retrieve profile information."),
    ).toBeInTheDocument();
  });

  it("should display an error when the user profile is unavailable", async () => {
    getProfile.mockResolvedValue({
      success: true,
      user: null,
      message: "Profile information is unavailable.",
    });

    renderMyProfile();

    expect(
      await screen.findByText("Profile information is unavailable."),
    ).toBeInTheDocument();
  });

  it("should display an error when the user property is undefined", async () => {
    getProfile.mockResolvedValue({
      success: true,
    });

    renderMyProfile();

    expect(
      await screen.findByText("Unable to retrieve profile information."),
    ).toBeInTheDocument();
  });

  it("should display an error when the API response is null", async () => {
    getProfile.mockResolvedValue(null);

    renderMyProfile();

    expect(
      await screen.findByText("Unable to retrieve profile information."),
    ).toBeInTheDocument();
  });

  // 6. Retry functionality

  it("should retry the profile request when Try Again is clicked", async () => {
    getProfile
      .mockRejectedValueOnce(new Error("Network connection failed."))
      .mockResolvedValueOnce(mockProfile);

    renderMyProfile();

    expect(
      await screen.findByText("Network connection failed."),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Try Again",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "My Profile",
      }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(getProfile).toHaveBeenCalledTimes(2);
    });
  });

  it("should display the loading message while retrying the profile request", async () => {
    let resolveRetry;

    getProfile
      .mockRejectedValueOnce(new Error("Network connection failed."))
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveRetry = resolve;
        }),
      );

    renderMyProfile();

    expect(
      await screen.findByText("Network connection failed."),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Try Again",
      }),
    );

    expect(await screen.findByText("Loading profile...")).toBeInTheDocument();

    await act(async () => {
      resolveRetry(mockProfile);
    });

    expect(
      await screen.findByRole("heading", {
        name: "My Profile",
      }),
    ).toBeInTheDocument();
  });

  it("should display an error when the retry request also fails", async () => {
    getProfile
      .mockRejectedValueOnce(new Error("First request failed."))
      .mockRejectedValueOnce(new Error("Retry request failed."));

    renderMyProfile();

    expect(
      await screen.findByText("First request failed."),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Try Again",
      }),
    );

    expect(
      await screen.findByText("Retry request failed."),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Try Again",
      }),
    ).toBeInTheDocument();

    expect(getProfile).toHaveBeenCalledTimes(2);
  });

  // 7. Component unmount

  it("should not update component state after unmounting", async () => {
    let resolveRequest;

    getProfile.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    const { unmount } = renderMyProfile();

    expect(screen.getByText("Loading profile...")).toBeInTheDocument();

    unmount();

    await act(async () => {
      resolveRequest(mockProfile);
    });

    expect(getProfile).toHaveBeenCalledTimes(1);
  });
});
