const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || "0.0.0.0";
const baseUrl = (process.env.BASE_URL || `http://localhost:${port}`).replace(/\/+$/, "");

// SQLite path: supports Render persistent disk (e.g. /var/data/aurevia.sqlite)
const databasePath = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.resolve(__dirname, "../../data/aurevia.sqlite");

const sessionSecret = process.env.SESSION_SECRET || "aurevia-dev-session-secret-change-in-production";
const sessionMaxAgeHours = Number(process.env.SESSION_MAX_AGE_HOURS) || 24;
const cookieSecure =
  process.env.COOKIE_SECURE !== undefined
    ? process.env.COOKIE_SECURE === "true"
    : isProduction;

module.exports = {
  isProduction,
  port,
  host,
  baseUrl,
  databasePath,
  sessionSecret,
  sessionMaxAgeMs: sessionMaxAgeHours * 60 * 60 * 1000,
  cookieSecure,
  defaultAdmin: {
    name: process.env.ADMIN_NAME || "AUREVIA Admin",
    email: (process.env.ADMIN_EMAIL || "admin@gmail.com").toLowerCase().trim(),
    password: process.env.ADMIN_PASSWORD || "admin@123"
  }
};
