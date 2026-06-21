const dotenv = require("dotenv");
const path = require("path");

// Load env vars from server/.env relative to this file
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const errors = [];

// Validate required environment variables
if (!process.env.OPENAI_API_KEY) {
  errors.push("Error: OPENAI_API_KEY is required for AI features");
}

if (!process.env.JWT_SECRET) {
  console.warn("Warning: JWT_SECRET is not set. Using fallback secret.");
  process.env.JWT_SECRET = "default-secret-key-change-in-production";
}

// Apply fallbacks for optional environment variables
process.env.PORT = process.env.PORT || "5000";
process.env.CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

if (errors.length) {
  console.error("Environment validation failed:");
  console.error(errors.join("\n"));
  process.exit(1);
}

module.exports = process.env;
