const mongoose = require("mongoose");
const { resetDatabase } = require("../controllers/resetController");

describe("resetDatabase controller", () => {
  let req, res;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    // Always replace with a mock, even if we don’t expect it to run
    mongoose.connection.dropDatabase = jest.fn();
    jest.clearAllMocks();
  });

  it("should return 403 if ALLOW_DB_RESET is not true", async () => {
    process.env.ALLOW_DB_RESET = "false";

    await resetDatabase(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: "Database reset not allowed" });
    expect(mongoose.connection.dropDatabase).not.toHaveBeenCalled();
  });

  it("should drop database and return 200 when ALLOW_DB_RESET is true", async () => {
    process.env.ALLOW_DB_RESET = "true";
    mongoose.connection.dropDatabase.mockResolvedValue();

    await resetDatabase(req, res);

    expect(mongoose.connection.dropDatabase).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: "Test database cleared" });
  });

  it("should return 500 if dropDatabase throws an error", async () => {
    process.env.ALLOW_DB_RESET = "true";
    mongoose.connection.dropDatabase.mockRejectedValue(new Error("Boom"));

    await resetDatabase(req, res);

    expect(mongoose.connection.dropDatabase).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Failed to reset database" });
  });
});
