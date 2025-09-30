const request = require("supertest");
const app = require("../app");
const { resetDatabase } = require("../controllers/resetController");

// Mock resetDatabase to avoid hitting real DB
jest.mock("../controllers/resetController", () => ({
  resetDatabase: jest.fn((req, res) =>
    res.status(200).json({ message: "DB reset (mock)" })
  ),
}));

// Dummy protect middleware that sets req.user
jest.mock("../middleware/authMiddleware", () => ({
  protect: (req, res, next) => {
    if (req.headers["authorization"] === "Bearer validtoken") {
      req.user = { id: "123" };
      return next();
    }
    return res.status(401).json({ error: "Not authorized" });
  },
}));

describe("PulseVote app", () => {
  describe("Public endpoints", () => {
    it("GET /health should return ok:true", async () => {
      const res = await request(app).get("/health");
      expect(res.status).toBe(200);
      expect(res.body.ok).toBe(true);
      expect(res.body.ts).toBeDefined();
    });

    it("GET / should return live message", async () => {
      const res = await request(app).get("/");
      expect(res.status).toBe(200);
      expect(res.text).toContain("PulseVote API running live!");
    });

    it("GET /test should return success JSON", async () => {
      const res = await request(app).get("/test");
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("success");
      expect(res.body.message).toContain("PulseVote API");
    });
  });

  describe("CORS", () => {
    const allowedOrigin = "http://localhost:5173";
    const blockedOrigin = "http://evil.com";

    it("should allow requests from allowed origin", async () => {
      const res = await request(app)
        .get("/health")
        .set("Origin", allowedOrigin);
      expect(res.status).toBe(200);
      expect(res.headers["access-control-allow-origin"]).toBe(allowedOrigin);
    });

    it("should block requests from disallowed origin", async () => {
      const res = await request(app)
        .get("/health")
        .set("Origin", blockedOrigin);
      // CORS error is raised inside Express, supertest just sees a 500
      expect(res.status).toBe(500);
      expect(res.error).toBeDefined();
    });
  });

  describe("Protected endpoint", () => {
    it("should block unauthorized access", async () => {
      const res = await request(app).get("/api/protected");
      expect(res.status).toBe(401);
    });

    it("should allow authorized access with valid token", async () => {
      const res = await request(app)
        .get("/api/protected")
        .set("Authorization", "Bearer validtoken");
      expect(res.status).toBe(200);
      expect(res.body.message).toContain("Welcome, user 123");
    });
  });

  describe("Reset endpoint", () => {
    it("should expose /reset only when ALLOW_DB_RESET=true", async () => {
        process.env.ALLOW_DB_RESET = "true";
        jest.resetModules();
        const appWithReset = require("../app");      
        const res = await request(appWithReset).post("/reset");
        expect(res.status).toBe(200);
        expect(res.body.message).toBe("DB reset (mock)");
    });

    it("should not expose /reset when ALLOW_DB_RESET!=true", async () => {
      process.env.ALLOW_DB_RESET = "false";
      jest.resetModules();
      const appNoReset = require("../app");
      const res = await request(appNoReset).post("/reset");      
      expect(res.status).toBe(404);
    });
  });
});
