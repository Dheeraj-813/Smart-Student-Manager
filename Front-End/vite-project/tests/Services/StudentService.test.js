
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import api from "../../src/api/axios";

import {
  getAllStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent,
  getMyReport,
} from "../../src/Services/StudentService";

// Mock Axios to prevent real HTTP requests.
vi.mock("../../src/api/axios", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("StudentService", () => {
  const mockResponse = {
    data: { message: "Operation successful" },
  };

  const mockError = new Error("API request failed");

  const studentData = {
    name: "Test Student",
    email: "student@example.com",
    age: 22,
    course: "MCA",
  };

  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // GET ALL STUDENTS
  it("fetches all students and returns response data", async () => {
    api.get.mockResolvedValue(mockResponse);

    const result = await getAllStudents();

    expect(api.get).toHaveBeenCalledWith("/students");
    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when fetching all students fails", async () => {
    api.get.mockRejectedValue(mockError);

    await expect(getAllStudents()).rejects.toThrow("API request failed");
  });

  // GET STUDENT BY ID
  it("fetches a student using the provided ID", async () => {
    api.get.mockResolvedValue(mockResponse);

    const result = await getStudentById("student123");

    expect(api.get).toHaveBeenCalledWith("/students/student123");
    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when fetching a student by ID fails", async () => {
    api.get.mockRejectedValue(mockError);

    await expect(
      getStudentById("student123")
    ).rejects.toThrow("API request failed");
  });

  // ADD STUDENT
  it("sends student details and returns response data", async () => {
    api.post.mockResolvedValue(mockResponse);

    const result = await addStudent(studentData);

    expect(api.post).toHaveBeenCalledWith("/students/add", studentData);
    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when adding a student fails", async () => {
    api.post.mockRejectedValue(mockError);

    await expect(
      addStudent(studentData)
    ).rejects.toThrow("API request failed");
  });

  // UPDATE STUDENT
  it("updates a student using the provided ID and details", async () => {
    api.put.mockResolvedValue(mockResponse);

    const result = await updateStudent("student123", studentData);

    expect(api.put).toHaveBeenCalledWith(
      "/students/student123",
      studentData
    );

    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when updating a student fails", async () => {
    api.put.mockRejectedValue(mockError);

    await expect(
      updateStudent("student123", studentData)
    ).rejects.toThrow("API request failed");
  });

  // DELETE STUDENT
  it("deletes a student using the provided ID", async () => {
    api.delete.mockResolvedValue(mockResponse);

    const result = await deleteStudent("student123");

    expect(api.delete).toHaveBeenCalledWith("/students/student123");
    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when deleting a student fails", async () => {
    api.delete.mockRejectedValue(mockError);

    await expect(
      deleteStudent("student123")
    ).rejects.toThrow("API request failed");
  });

  // GET MY REPORT
  it("fetches the authenticated student's report", async () => {
    api.get.mockResolvedValue(mockResponse);

    const result = await getMyReport();

    expect(api.get).toHaveBeenCalledWith("/students/my-report");
    expect(result).toEqual(mockResponse.data);
  });

  it("throws an error when fetching the student's report fails", async () => {
    api.get.mockRejectedValue(mockError);

    await expect(getMyReport()).rejects.toThrow("API request failed");
  });
});
