const express = require("express");
const { getDb } = require("../config/database");
const { cleanText, isValidEmail } = require("../utils/validators");

const router = express.Router();

// POST /api/contact
router.post("/", (req, res, next) => {
  try {
    const name = cleanText(req.body?.name, 100);
    const email = cleanText(req.body?.email, 150).toLowerCase();
    const subject = cleanText(req.body?.subject, 120) || "General Inquiry";
    const message = cleanText(req.body?.message, 2000);

    if (name.length < 2) {
      return res.status(400).json({ success: false, message: "Please provide your name." });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: "Please provide a valid email address." });
    }
    if (message.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Please write a message of at least 10 characters."
      });
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO contacts (name, email, subject, message)
       VALUES (?, ?, ?, ?)`
    ).run(name, email, subject, message);

    return res.status(201).json({
      success: true,
      message: "Thank you for reaching out! Our AUREVIA care team will respond shortly."
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
