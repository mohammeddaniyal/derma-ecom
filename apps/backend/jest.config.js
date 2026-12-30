const { loadEnv } = require("@medusajs/utils");
loadEnv("test", process.cwd());
loadEnv("development", process.cwd());

if (!process.env.DB_USERNAME && process.env.DATABASE_URL) {
  try {
    const dbUrl = new URL(process.env.DATABASE_URL);
    if (dbUrl.hostname) process.env.DB_HOST = process.env.DB_HOST || dbUrl.hostname;
    if (dbUrl.port) process.env.DB_PORT = process.env.DB_PORT || dbUrl.port;
    if (dbUrl.username) {
      process.env.DB_USERNAME = decodeURIComponent(dbUrl.username);
    }
    if (dbUrl.password) {
      process.env.DB_PASSWORD = decodeURIComponent(dbUrl.password);
    }
  } catch {
    // Fall back to test-utils defaults when DATABASE_URL is not a URL.
  }
}

module.exports = {
  preset: "@medusajs/test-utils",
  transform: {
    "^.+\\.[jt]s$": [
      "@swc/jest",
      {
        jsc: {
          parser: { syntax: "typescript", decorators: true },
        },
      },
    ],
  },
  testEnvironment: "node",
  moduleFileExtensions: ["js", "ts", "json"],
  modulePathIgnorePatterns: ["dist/", "<rootDir>/.medusa/"],
  setupFiles: ["./integration-tests/setup.js"],
};

if (process.env.TEST_TYPE === "integration:http") {
  module.exports.testMatch = ["**/integration-tests/http/*.spec.[jt]s"];
} else if (process.env.TEST_TYPE === "integration:modules") {
  module.exports.testMatch = ["**/src/modules/*/__tests__/**/*.[jt]s"];
} else if (process.env.TEST_TYPE === "unit") {
  module.exports.testMatch = ["**/src/**/__tests__/**/*.unit.spec.[jt]s"];
}
