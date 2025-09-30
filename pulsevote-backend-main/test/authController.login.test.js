const { login } = require("../controllers/authController");
const User = require("../models/User");
const logger = require("../utils/logger");
const { validationResult } = require("express-validator");
const jwt = require("jsonwebtoken");

// --- Mocks ---
jest.mock("../models/User");
jest.mock("../utils/logger", () => ({
  warn: jest.fn(),
  info: jest.fn(),
  error: jest.fn(),
}));
jest.mock("express-validator", () => ({
  validationResult: jest.fn(),
}));
jest.mock("jsonwebtoken", () => ({
  sign: jest.fn(() => "fake-jwt-token"),
}));

describe("login controller", () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: { email: "test@example.com", password: "secret" },
      ip: "127.0.0.1",
      headers: { "user-agent": "jest-test" },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    jest.clearAllMocks();
  });

  it("should return 400 if validation errors exist", async () => {
    validationResult.mockReturnValue({
      isEmpty: () => false,
      array: () => [{ msg: "Invalid email" }],
    });

    await login(req, res);

    expect(logger.warn).toHaveBeenCalledWith(
      expect.objectContaining({ msg: "Invalid login input" })
    );
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid input",
      errors: [{ msg: "Invalid email" }],
    });
  });

  it("should return 400 if user not found", async () => {
    validationResult.mockReturnValue({ isEmpty: () => true, array: () => [] });
    User.findOne.mockResolvedValue(null);

    await login(req, res);

    expect(logger.warn).toHaveBeenCalledWith(
      expect.objectContaining({ msg: "Unauthorized login attempt" })
    );
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid credentials" });
  });

  it("should return 400 if password mismatch", async () => {
    validationResult.mockReturnValue({ isEmpty: () => true, array: () => [] });
    const mockUser = { comparePassword: jest.fn().mockResolvedValue(false) };
    User.findOne.mockResolvedValue(mockUser);

    await login(req, res);

    expect(logger.warn).toHaveBeenCalledWith(
      expect.objectContaining({ msg: "Unauthorized login attempt" })
    );
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid credentials" });
  });

  it("should return token if login succeeds", async () => {
    validationResult.mockReturnValue({ isEmpty: () => true, array: () => [] });
    const mockUser = {
      _id: "123",
      email: "test@example.com",
      comparePassword: jest.fn().mockResolvedValue(true),
    };
    User.findOne.mockResolvedValue(mockUser);

    await login(req, res);

    expect(logger.info).toHaveBeenCalledWith(
      expect.objectContaining({ msg: "User logged in", email: "test@example.com" })
    );
    expect(res.json).toHaveBeenCalledWith({ token: "fake-jwt-token" });
  });

  it("should return 500 if an exception is thrown", async () => {
    validationResult.mockReturnValue({ isEmpty: () => true, array: () => [] });
    User.findOne.mockRejectedValue(new Error("DB error"));

    await login(req, res);

    expect(logger.error).toHaveBeenCalledWith(
      expect.objectContaining({ msg: "Login error", error: "DB error" })
    );
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Server error" });
  });
});
