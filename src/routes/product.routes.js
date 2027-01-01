const express = require("express");
const { getDb } = require("../config/database");
const { cleanText, parseNonNegativeNumber, parsePositiveInt } = require("../utils/validators");

const router = express.Router();

// GET /api/categories
router.get("/categories", (_req, res, next) => {
  try {
    const db = getDb();
    const categories = db
      .prepare(
        `SELECT c.id, c.name, c.slug, c.description, c.image_url,
                COUNT(p.id) AS product_count
         FROM categories c
         LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
         GROUP BY c.id
         ORDER BY c.id ASC`
      )
      .all();

    return res.json({ success: true, categories });
  } catch (err) {
    return next(err);
  }
});

// GET /api/products
router.get("/products", (req, res, next) => {
  try {
    const db = getDb();
    const q = cleanText(req.query.q, 120);
    const category = cleanText(req.query.category, 80);
    const minPrice = parseNonNegativeNumber(req.query.minPrice, null);
    const maxPrice = parseNonNegativeNumber(req.query.maxPrice, null);
    const featured = req.query.featured === "1" || req.query.featured === "true";
    const inStockOnly = req.query.inStock === "1" || req.query.inStock === "true";
    const limit = parsePositiveInt(req.query.limit, 100);
    const sort = cleanText(req.query.sort, 30);

    const conditions = ["p.is_active = 1"];
    const params = [];

    if (q) {
      conditions.push(
        "(p.name LIKE ? OR p.short_description LIKE ? OR p.description LIKE ? OR p.ingredients LIKE ? OR c.name LIKE ?)"
      );
      const pattern = `%${q}%`;
      params.push(pattern, pattern, pattern, pattern, pattern);
    }

    if (category && category !== "all") {
      conditions.push("(c.slug = ? OR c.id = ?)");
      params.push(category, Number(category) || -1);
    }

    if (minPrice !== null) {
      conditions.push("p.price >= ?");
      params.push(minPrice);
    }

    if (maxPrice !== null) {
      conditions.push("p.price <= ?");
      params.push(maxPrice);
    }

    if (featured) {
      conditions.push("p.is_featured = 1");
    }

    if (inStockOnly) {
      conditions.push("p.stock > 0");
    }

    let orderBy = "p.is_featured DESC, p.created_at DESC";
    if (sort === "price_asc") orderBy = "p.price ASC";
    else if (sort === "price_desc") orderBy = "p.price DESC";
    else if (sort === "name_asc") orderBy = "p.name ASC";
    else if (sort === "newest") orderBy = "p.created_at DESC";

    const sql = `
      SELECT p.id, p.name, p.slug, p.price, p.compare_at_price, p.stock,
             p.short_description, p.skin_type, p.volume, p.image_url, p.image_alt,
             p.is_featured, c.id AS category_id, c.name AS category_name, c.slug AS category_slug
      FROM products p
      INNER JOIN categories c ON c.id = p.category_id
      WHERE ${conditions.join(" AND ")}
      ORDER BY ${orderBy}
      LIMIT ?
    `;

    const products = db.prepare(sql).all(...params, Math.min(limit, 200));

    return res.json({
      success: true,
      count: products.length,
      products
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/products/:slug
router.get("/products/:slug", (req, res, next) => {
  try {
    const db = getDb();
    const slugOrId = cleanText(req.params.slug, 150);

    const product = db
      .prepare(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         WHERE (p.slug = ? OR p.id = ?) AND p.is_active = 1`
      )
      .get(slugOrId, Number(slugOrId) || -1);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    const related = db
      .prepare(
        `SELECT p.id, p.name, p.slug, p.price, p.compare_at_price, p.stock,
                p.short_description, p.image_url, p.image_alt, c.name AS category_name
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
         ORDER BY p.is_featured DESC, p.id DESC
         LIMIT 4`
      )
      .all(product.category_id, product.id);

    return res.json({ success: true, product, related });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
