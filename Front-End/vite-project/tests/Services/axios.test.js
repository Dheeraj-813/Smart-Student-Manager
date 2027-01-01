import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import instance from "../../src/api/axios";

// Create a mock Axios instance.
const { mockInstance, mockCreate } = vi.hoisted(() => {
  const mockInstance = {
    interceptors: {
      request: {
        use: vi.fn(),
      },
      response: {
        use: vi.fn(),
      },
    },
  };

  const mockCreate = vi.fn((config) => {
    mockInstance.config = config;
    return mockInstance;
  });

  return {
    mockInstance,
    mockCreate,
  };
});

// Mock Axios before importing the application instance.
vi.mock("axios", () => ({
  default: {
    create: mockCreate,
  },
}));

// Capture the registered interceptor callbacks.
const requestSuccess = mockInstance.interceptors.request.use.mock.calls[0][0];

const requestError = mockInstance.interceptors.request.use.mock.calls[0][1];

const responseSuccess = mockInstance.interceptors.response.use.mock.calls[0][0];

const responseError = mockInstance.interceptors.response.use.mock.calls[0][1];

describe("Axios Configuration and Interceptors", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();

    // Mock window.location to test redirects safely.
    vi.stubGlobal("window", {
      location: {
        href: "",
      },
    });

    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  // AXIOS CONFIGURATION

  it("creates Axios instance with the correct base URL and headers", () => {
    expect(instance).toBe(mockInstance);

    expect(mockInstance.config).toEqual({
      baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
      headers: {
        "Content-Type": "application/json",
      },
    });
  });

  // REQUEST INTERCEPTOR

  it("adds the localStorage token to the Authorization header", () => {
    localStorage.setItem("token", "local-token");

    const config = {
      headers: {},
    };

    const result = requestSuccess(config);

    expect(result.headers.Authorization).toBe("Bearer local-token");
  });

  it("uses sessionStorage token when localStorage token is unavailable", () => {
    sessionStorage.setItem("token", "session-token");

    const config = {
      headers: {},
    };

    const result = requestSuccess(config);

    expect(result.headers.Authorization).toBe("Bearer session-token");
  });

  it("does not add Authorization header when no token exists", () => {
    const config = {
      headers: {},
    };

    const result = requestSuccess(config);

    expect(result.headers.Authorization).toBeUndefined();
  });

  it("rejects a request interceptor error", async () => {
    const error = new Error("Request interceptor failed");

    await expect(requestError(error)).rejects.toBe(error);
  });

  // SUCCESSFUL RESPONSE INTERCEPTOR

  it("returns successful response without modification", () => {
    const response = {
      status: 200,
      data: {
        message: "Success",
      },
    };

    expect(responseSuccess(response)).toBe(response);
  });

  // 401 UNAUTHORIZED

  it("does not clear authentication data for login failure", async () => {
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", "test-user");

    const error = {
      config: {
        url: "/auth/login",
      },
      response: {
        status: 401,
      },
    };

    await expect(responseError(error)).rejects.toBe(error);

    expect(localStorage.getItem("token")).toBe("test-token");
    expect(localStorage.getItem("user")).toBe("test-user");
    expect(window.location.href).toBe("");
  });

  it("handles incorrect current password without logging out", async () => {
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", "test-user");

    const error = {
      config: {
        url: "/auth/change-password",
      },
      response: {
        status: 401,
        data: {
          message: "Current password is incorrect.",
        },
      },
    };

    await expect(responseError(error)).rejects.toBe(error);

    expect(error.userMessage).toBe("Current password is incorrect.");

    expect(localStorage.getItem("token")).toBe("test-token");
    expect(localStorage.getItem("user")).toBe("test-user");
    expect(window.location.href).toBe("");
  });

  it("clears authentication data and redirects when the session expires", async () => {
    localStorage.setItem("token", "local-token");
    localStorage.setItem("user", "local-user");

    sessionStorage.setItem("token", "session-token");
    sessionStorage.setItem("user", "session-user");

    const error = {
      config: {
        url: "/students",
      },
      response: {
        status: 401,
      },
    };

    await expect(responseError(error)).rejects.toBe(error);

    expect(error.userMessage).toBe(
      "Your session has expired. Please log in again.",
    );

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();

    expect(sessionStorage.getItem("token")).toBeNull();
    expect(sessionStorage.getItem("user")).toBeNull();

    expect(window.location.href).toBe("/LoginForm");
  });

  // OTHER HTTP ERRORS

  it("sets the correct message for 403 Forbidden errors", async () => {
    const error = {
      response: {
        status: 403,
      },
    };

    await expect(responseError(error)).rejects.toBe(error);

    expect(error.userMessage).toBe(
      "You do not have permission to perform this action.",
    );
  });

  it("sets the correct message for 404 Not Found errors", async () => {
    const error = {
      response: {
        status: 404,
      },
    };

    await expect(responseError(error)).rejects.toBe(error);

    expect(error.userMessage).toBe("Requested resource not found.");
  });

  it("sets the correct message for 500 Server errors", async () => {
    const error = {
      response: {
        status: 500,
      },
    };

    await expect(responseError(error)).rejects.toBe(error);

    expect(error.userMessage).toBe("Server error. Please try again later.");
  });

  it("handles network errors when no response is received", async () => {
    const error = new Error("Network Error");

    await expect(responseError(error)).rejects.toBe(error);

    expect(error.userMessage).toBe(
      "Cannot connect to the server. Please check your internet connection.",
    );
  });
});
