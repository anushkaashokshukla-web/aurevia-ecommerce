const express = require("express");
const crypto = require("crypto");
const { getDb } = require("../config/database");
const { cookieSecure } = require("../config/env");
const { attachUserIfPresent } = require("../middleware/auth");
const { cleanText } = require("../utils/validators");

const router = express.Router();
const VISITOR_COOKIE = "aurevia_visitor_id";

function getOrCreateVisitorId(req, res) {
  let id = req.cookies?.[VISITOR_COOKIE];
  if (!id || typeof id !== "string" || id.length < 8) {
    id = crypto.randomBytes(16).toString("hex");
    // Necessary strictly for remembering user's GDPR cookie preference choice
    res.cookie(VISITOR_COOKIE, id, {
      httpOnly: true,
      sameSite: "lax",
      secure: cookieSecure,
      maxAge: 365 * 24 * 60 * 60 * 1000,
      path: "/"
    });
  }
  return id;
}

// GET /api/consent
router.get("/", (req, res, next) => {
  try {
    const visitorId = req.cookies?.[VISITOR_COOKIE];
    if (!visitorId) {
      return res.json({ success: true, hasConsent: false, consent: null });
    }
    const db = getDb();
    const record = db
      .prepare(
        `SELECT necessary, analytics, marketing, preferences, consent_action, updated_at
         FROM cookie_consent WHERE visitor_id = ?`
      )
      .get(visitorId);

    if (!record) {
      return res.json({ success: true, hasConsent: false, consent: null });
    }

    return res.json({
      success: true,
      hasConsent: true,
      consent: {
        necessary: true,
        analytics: Boolean(record.analytics),
        marketing: Boolean(record.marketing),
        preferences: Boolean(record.preferences),
        action: record.consent_action,
        updated_at: record.updated_at
      }
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/consent
router.post("/", attachUserIfPresent, (req, res, next) => {
  try {
    const visitorId = getOrCreateVisitorId(req, res);
    const analytics = req.body?.analytics ? 1 : 0;
    const marketing = req.body?.marketing ? 1 : 0;
    const preferences = req.body?.preferences ? 1 : 0;
    const action = cleanText(req.body?.action, 40) || "custom";

    const db = getDb();
    db.prepare(
      `INSERT INTO cookie_consent (
         visitor_id, user_id, necessary, analytics, marketing, preferences, consent_action, updated_at
       ) VALUES (?, ?, 1, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(visitor_id) DO UPDATE SET
         user_id = COALESCE(excluded.user_id, cookie_consent.user_id),
         analytics = excluded.analytics,
         marketing = excluded.marketing,
         preferences = excluded.preferences,
         consent_action = excluded.consent_action,
         updated_at = datetime('now')`
    ).run(visitorId, req.user ? req.user.id : null, analytics, marketing, preferences, action);

    return res.json({
      success: true,
      message: "Cookie preferences saved.",
      consent: {
        necessary: true,
        analytics: Boolean(analytics),
        marketing: Boolean(marketing),
        preferences: Boolean(preferences),
        action
      }
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
