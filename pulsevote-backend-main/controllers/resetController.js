const mongoose = require("mongoose");

async function resetDatabase(req, res) {
  try {
    if (process.env.ALLOW_DB_RESET !== "true") {
      return res.status(403).json({ error: "Database reset not allowed" });
    }

    await mongoose.connection.dropDatabase();

    return res.status(200).json({ message: "Test database cleared" });
  } catch (err) {
    console.error("Error resetting DB:", err);
    return res.status(500).json({ error: "Failed to reset database" });
  }
}

module.exports = { resetDatabase };
