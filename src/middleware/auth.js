const { getDb } = require("../config/database");
const { hashSessionToken } = require("../utils/password");
const { sessionSecret, cookieSecure } = require("../config/env");

const USER_COOKIE = "aurevia_user_session";
const ADMIN_COOKIE = "aurevia_admin_session";

function cookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure,
    maxAge: maxAgeMs,
    path: "/"
  };
}

function resolveSession(token, expectedType) {
  if (!token || typeof token !== "string") return null;
  const db = getDb();
  const tokenHash = hashSessionToken(token, sessionSecret);

  const session = db
    .prepare(
      `SELECT id, subject_type, subject_id, expires_at
       FROM sessions
       WHERE token_hash = ? AND subject_type = ?`
    )
    .get(tokenHash, expectedType);

  if (!session) return null;

  if (new Date(session.expires_at).getTime() <= Date.now()) {
    db.prepare("DELETE FROM sessions WHERE id = ?").run(session.id);
    return null;
  }

  if (expectedType === "user") {
    const user = db
      .prepare(
        "SELECT id, name, email, contact, address, created_at FROM users WHERE id = ?"
      )
      .get(session.subject_id);
    return user ? { sessionId: session.id, subject: user } : null;
  }

  const admin = db
    .prepare("SELECT id, name, email, role, created_at FROM admins WHERE id = ?")
    .get(session.subject_id);
  return admin ? { sessionId: session.id, subject: admin } : null;
}

function cleanupExpiredSessions() {
  try {
    const db = getDb();
    db.prepare("DELETE FROM sessions WHERE datetime(expires_at) <= datetime('now')").run();
  } catch (_) {
    // non-fatal background cleanup
  }
}

function attachUserIfPresent(req, _res, next) {
  const token = req.cookies?.[USER_COOKIE];
  const resolved = resolveSession(token, "user");
  if (resolved) {
    req.user = resolved.subject;
    req.userSessionId = resolved.sessionId;
  } else {
    req.user = null;
  }
  next();
}

function requireUserAuth(req, res, next) {
  const token = req.cookies?.[USER_COOKIE];
  const resolved = resolveSession(token, "user");
  if (!resolved) {
    return res.status(401).json({
      success: false,
      message: "Please sign in to continue."
    });
  }
  req.user = resolved.subject;
  req.userSessionId = resolved.sessionId;
  next();
}

function requireAdminAuth(req, res, next) {
  const token = req.cookies?.[ADMIN_COOKIE];
  const resolved = resolveSession(token, "admin");
  if (!resolved) {
    return res.status(401).json({
      success: false,
      message: "Admin authentication required."
    });
  }
  req.admin = resolved.subject;
  req.adminSessionId = resolved.sessionId;
  next();
}

function requireUserPage(req, res, next) {
  const token = req.cookies?.[USER_COOKIE];
  const resolved = resolveSession(token, "user");
  if (!resolved) {
    const redirect = encodeURIComponent(req.originalUrl || "/orders");
    return res.redirect(`/login?redirect=${redirect}`);
  }
  req.user = resolved.subject;
  next();
}

function requireAdminPage(req, res, next) {
  const token = req.cookies?.[ADMIN_COOKIE];
  const resolved = resolveSession(token, "admin");
  if (!resolved) {
    return res.redirect("/admin/login");
  }
  req.admin = resolved.subject;
  next();
}

module.exports = {
  USER_COOKIE,
  ADMIN_COOKIE,
  cookieOptions,
  resolveSession,
  cleanupExpiredSessions,
  attachUserIfPresent,
  requireUserAuth,
  requireAdminAuth,
  requireUserPage,
  requireAdminPage
};
