
import { describe, expect, it } from "vitest";
import { validateLogin } from "../../src/Utils/Validation";

describe("validateLogin", () => {
  // VALID INPUT

  it("returns no errors for valid login details", () => {
    const formData = {
      email: "student@example.com",
      password: "password123",
    };

    expect(validateLogin(formData)).toEqual({});
  });

  // EMAIL VALIDATION

  it("returns an error when email is empty", () => {
    const formData = {
      email: "",
      password: "password123",
    };

    expect(validateLogin(formData)).toEqual({
      email: "Email is required",
    });
  });

  it("returns an error when email contains only spaces", () => {
    const formData = {
      email: "   ",
      password: "password123",
    };

    expect(validateLogin(formData)).toEqual({
      email: "Email is required",
    });
  });

  it("returns an error when email format is invalid", () => {
    const formData = {
      email: "invalid-email",
      password: "password123",
    };

    expect(validateLogin(formData)).toEqual({
      email: "Please enter a valid email",
    });
  });

  it("returns an error when email has no domain extension", () => {
    const formData = {
      email: "student@example",
      password: "password123",
    };

    expect(validateLogin(formData)).toEqual({
      email: "Please enter a valid email",
    });
  });

  // PASSWORD VALIDATION

  it("returns an error when password is empty", () => {
    const formData = {
      email: "student@example.com",
      password: "",
    };

    expect(validateLogin(formData)).toEqual({
      password: "Password is required",
    });
  });

  it("returns an error when password is shorter than 8 characters", () => {
    const formData = {
      email: "student@example.com",
      password: "pass123",
    };

    expect(validateLogin(formData)).toEqual({
      password: "Password must be at least 8 characters",
    });
  });

  it("accepts a password containing exactly 8 characters", () => {
    const formData = {
      email: "student@example.com",
      password: "pass1234",
    };

    expect(validateLogin(formData)).toEqual({});
  });

  // MULTIPLE VALIDATION ERRORS

  it("returns both email and password errors when both are empty", () => {
    const formData = {
      email: "",
      password: "",
    };

    expect(validateLogin(formData)).toEqual({
      email: "Email is required",
      password: "Password is required",
    });
  });

  it("returns both errors when email and password are invalid", () => {
    const formData = {
      email: "invalid-email",
      password: "123",
    };

    expect(validateLogin(formData)).toEqual({
      email: "Please enter a valid email",
      password: "Password must be at least 8 characters",
    });
  });
});
