module.exports = {
  testEnvironment: "node",
  testMatch: ["**/test/**/*.test.js"],
  verbose: true,

  collectCoverage: true,
  coverageDirectory: "coverage",
  coverageReporters: ["lcov", "text", "text-summary"],

  collectCoverageFrom: [
    "controllers/**/*.js",
    "routes/**/*.js",
    "utils/**/*.js",
    "middleware/**/*.js",
    "app.js"
  ]
};
