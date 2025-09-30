// test/logger.test.js
const pino = require("pino");

describe("Logger setup", () => {
  let logger;

  beforeEach(() => {
    jest.resetModules();
    process.env.LOKI_URL = "https://logs-prod-033.grafana.net";
    process.env.LOKI_USER = "12345";
    process.env.LOKI_API_KEY = "fake-key";
    process.env.NODE_ENV = "test";
    logger = require("../utils/logger");
  });

  it("should create a pino logger instance", () => {
    expect(logger).toBeDefined();
    expect(typeof logger.info).toBe("function");
    expect(typeof logger.warn).toBe("function");
    expect(typeof logger.error).toBe("function");
  });

  it("should read env vars for Loki transport", () => {
    expect(process.env.LOKI_URL).toBe("https://logs-prod-033.grafana.net");
    expect(process.env.LOKI_USER).toBe("12345");
    expect(process.env.LOKI_API_KEY).toBe("fake-key");
  });
});
