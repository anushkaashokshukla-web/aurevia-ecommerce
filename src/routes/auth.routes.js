const express = require("express");
const { getDb } = require("../config/database");
const { sessionSecret, sessionMaxAgeMs } = require("../config/env");
const {
  hashPassword,
  verifyPassword,
  generateToken,
  hashSessionToken
} = require("../utils/password");
const {
  cleanText,
  isValidEmail,
  isValidPhone,
  validateRegistration
} = require("../utils/validators");
const {
  USER_COOKIE,
  cookieOptions,
  attachUserIfPresent,
  requireUserAuth
} = require("../middleware/auth");

const router = express.Router();

function createUserSession(res, userId) {
  const db = getDb();
  const rawToken = generateToken();
  const tokenHash = hashSessionToken(rawToken, sessionSecret);
  const expiresAt = new Date(Date.now() + sessionMaxAgeMs).toISOString();

  db.prepare(
    `INSERT INTO sessions (token_hash, subject_type, subject_id, expires_at)
     VALUES (?, 'user', ?, ?)`
  ).run(tokenHash, userId, expiresAt);

  res.cookie(USER_COOKIE, rawToken, cookieOptions(sessionMaxAgeMs));
}

// POST /api/auth/register
router.post("/register", (req, res, next) => {
  try {
    const check = validateRegistration(req.body);
    if (!check.valid) {
      return res.status(400).json({
        success: false,
        message: check.errors[0],
        errors: check.errors
      });
    }

    const { name, email, contact, address, password } = check.data;
    const db = getDb();

    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email address already exists."
      });
    }

    const passwordHash = hashPassword(password);
    const result = db
      .prepare(
        `INSERT INTO users (name, email, contact, address, password_hash)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(name, email, contact, address, passwordHash);

    const userId = result.lastInsertRowid;
    createUserSession(res, userId);

    const user = db
      .prepare("SELECT id, name, email, contact, address, created_at FROM users WHERE id = ?")
      .get(userId);

    return res.status(201).json({
      success: true,
      message: "Welcome to AUREVIA! Your account has been created.",
      user
    });
  } catch (err) {
    if (err && String(err.message).includes("UNIQUE constraint failed")) {
      return res.status(409).json({
        success: false,
        message: "An account with this email address already exists."
      });
    }
    return next(err);
  }
});

// POST /api/auth/login
router.post("/login", (req, res, next) => {
  try {
    const email = cleanText(req.body?.email, 150).toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email and password."
      });
    }

    const db = getDb();
    const user = db
      .prepare(
        "SELECT id, name, email, contact, address, password_hash, created_at FROM users WHERE email = ?"
      )
      .get(email);

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    createUserSession(res, user.id);

    return res.json({
      success: true,
      message: "Signed in successfully.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        contact: user.contact,
        address: user.address,
        created_at: user.created_at
      }
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/logout
router.post("/logout", (req, res) => {
  const rawToken = req.cookies?.[USER_COOKIE];
  if (rawToken) {
    const db = getDb();
    const tokenHash = hashSessionToken(rawToken, sessionSecret);
    db.prepare("DELETE FROM sessions WHERE token_hash = ? AND subject_type = 'user'").run(tokenHash);
  }
  res.clearCookie(USER_COOKIE, { path: "/" });
  return res.json({ success: true, message: "Signed out successfully." });
});

// GET /api/auth/me
router.get("/me", attachUserIfPresent, (req, res) => {
  if (!req.user) {
    return res.json({ success: true, authenticated: false, user: null, cartCount: 0, wishlistCount: 0 });
  }
  const db = getDb();
  const cartRow = db
    .prepare("SELECT COALESCE(SUM(quantity), 0) AS total FROM cart WHERE user_id = ?")
    .get(req.user.id);
  const wishlistRow = db
    .prepare("SELECT COUNT(*) AS total FROM wishlist WHERE user_id = ?")
    .get(req.user.id);

  return res.json({
    success: true,
    authenticated: true,
    user: req.user,
    cartCount: cartRow.total,
    wishlistCount: wishlistRow.total
  });
});

// PATCH /api/auth/profile
router.patch("/profile", requireUserAuth, (req, res, next) => {
  try {
    const name = cleanText(req.body?.name, 100);
    const contact = cleanText(req.body?.contact, 30);
    const address = cleanText(req.body?.address, 400);

    if (name.length < 2) {
      return res.status(400).json({ success: false, message: "Name must be at least 2 characters." });
    }
    if (!isValidPhone(contact)) {
      return res.status(400).json({ success: false, message: "Please enter a valid contact number." });
    }
    if (address.length < 6) {
      return res.status(400).json({ success: false, message: "Please enter a valid address." });
    }

    const db = getDb();
    db.prepare(
      `UPDATE users
       SET name = ?, contact = ?, address = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(name, contact, address, req.user.id);

    const updated = db
      .prepare("SELECT id, name, email, contact, address, created_at FROM users WHERE id = ?")
      .get(req.user.id);

    return res.json({ success: true, message: "Profile updated.", user: updated });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
