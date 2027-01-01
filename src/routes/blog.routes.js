const express = require("express");
const { getDb } = require("../config/database");
const { cleanText } = require("../utils/validators");

const router = express.Router();

// GET /api/blogs
router.get("/", (req, res, next) => {
  try {
    const db = getDb();
    const q = cleanText(req.query.q, 100);
    const category = cleanText(req.query.category, 60);

    const conditions = ["is_published = 1"];
    const params = [];

    if (q) {
      conditions.push("(title LIKE ? OR excerpt LIKE ? OR content LIKE ?)");
      const pattern = `%${q}%`;
      params.push(pattern, pattern, pattern);
    }

    if (category && category !== "all") {
      conditions.push("category = ?");
      params.push(category);
    }

    const blogs = db
      .prepare(
        `SELECT id, title, slug, excerpt, author, category, read_time,
                image_url, image_alt, published_at, created_at
         FROM blogs
         WHERE ${conditions.join(" AND ")}
         ORDER BY published_at DESC, id DESC`
      )
      .all(...params);

    return res.json({ success: true, blogs });
  } catch (err) {
    return next(err);
  }
});

// GET /api/blogs/:slug
router.get("/:slug", (req, res, next) => {
  try {
    const db = getDb();
    const slug = cleanText(req.params.slug, 150);

    const blog = db
      .prepare("SELECT * FROM blogs WHERE slug = ? AND is_published = 1")
      .get(slug);

    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog article not found." });
    }

    const related = db
      .prepare(
        `SELECT id, title, slug, excerpt, category, read_time, image_url, image_alt, published_at
         FROM blogs
         WHERE id != ? AND is_published = 1
         ORDER BY published_at DESC
         LIMIT 3`
      )
      .all(blog.id);

    return res.json({ success: true, blog, related });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
