const express = require("express");
const { getDb } = require("../config/database");
const { sessionSecret, sessionMaxAgeMs } = require("../config/env");
const {
  verifyPassword,
  generateToken,
  hashSessionToken
} = require("../utils/password");
const {
  ADMIN_COOKIE,
  cookieOptions,
  requireAdminAuth
} = require("../middleware/auth");
const {
  cleanText,
  isValidEmail,
  slugify,
  parsePositiveInt,
  parseNonNegativeNumber,
  ORDER_STATUSES
} = require("../utils/validators");

const router = express.Router();

// POST /api/admin/login
router.post("/login", (req, res, next) => {
  try {
    const email = cleanText(req.body?.email, 150).toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const db = getDb();
    const admin = db
      .prepare("SELECT id, name, email, role, password_hash FROM admins WHERE email = ?")
      .get(email);

    if (!admin || !verifyPassword(password, admin.password_hash)) {
      return res.status(401).json({ success: false, message: "Invalid admin credentials." });
    }

    const rawToken = generateToken();
    const tokenHash = hashSessionToken(rawToken, sessionSecret);
    const expiresAt = new Date(Date.now() + sessionMaxAgeMs).toISOString();

    db.prepare(
      `INSERT INTO sessions (token_hash, subject_type, subject_id, expires_at)
       VALUES (?, 'admin', ?, ?)`
    ).run(tokenHash, admin.id, expiresAt);

    res.cookie(ADMIN_COOKIE, rawToken, cookieOptions(sessionMaxAgeMs));

    return res.json({
      success: true,
      message: "Admin login successful.",
      admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role }
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/admin/logout
router.post("/logout", (req, res) => {
  const rawToken = req.cookies?.[ADMIN_COOKIE];
  if (rawToken) {
    const db = getDb();
    const tokenHash = hashSessionToken(rawToken, sessionSecret);
    db.prepare("DELETE FROM sessions WHERE token_hash = ? AND subject_type = 'admin'").run(tokenHash);
  }
  res.clearCookie(ADMIN_COOKIE, { path: "/" });
  return res.json({ success: true, message: "Admin signed out." });
});

// GET /api/admin/me
router.get("/me", requireAdminAuth, (req, res) => {
  return res.json({ success: true, admin: req.admin });
});

// Protect all routes below this line
router.use(requireAdminAuth);

// GET /api/admin/stats
router.get("/stats", (_req, res, next) => {
  try {
    const db = getDb();
    const totalUsers = db.prepare("SELECT COUNT(*) AS count FROM users").get().count;
    const totalProducts = db.prepare("SELECT COUNT(*) AS count FROM products").get().count;
    const totalCategories = db.prepare("SELECT COUNT(*) AS count FROM categories").get().count;
    const totalOrders = db.prepare("SELECT COUNT(*) AS count FROM orders").get().count;
    const totalBlogs = db.prepare("SELECT COUNT(*) AS count FROM blogs").get().count;
    const unreadContacts = db
      .prepare("SELECT COUNT(*) AS count FROM contacts WHERE status = 'New'")
      .get().count;
    const revenueRow = db
      .prepare(
        "SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE status != 'Cancelled'"
      )
      .get();
    const recentOrders = db
      .prepare(
        `SELECT id, order_number, shipping_name, total_amount, status, payment_method, created_at
         FROM orders
         ORDER BY created_at DESC, id DESC
         LIMIT 6`
      )
      .all();
    const lowStockProducts = db
      .prepare(
        `SELECT id, name, stock, price, image_url
         FROM products
         WHERE stock <= 10 AND is_active = 1
         ORDER BY stock ASC
         LIMIT 6`
      )
      .all();

    return res.json({
      success: true,
      stats: {
        totalUsers,
        totalProducts,
        totalCategories,
        totalOrders,
        totalBlogs,
        unreadContacts,
        totalRevenue: Number((revenueRow.total || 0).toFixed(2))
      },
      recentOrders,
      lowStockProducts
    });
  } catch (err) {
    return next(err);
  }
});

/* ---------------- PRODUCTS CRUD ---------------- */
router.get("/products", (_req, res, next) => {
  try {
    const db = getDb();
    const products = db
      .prepare(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         ORDER BY p.id DESC`
      )
      .all();
    return res.json({ success: true, products });
  } catch (err) {
    return next(err);
  }
});

router.post("/products", (req, res, next) => {
  try {
    const db = getDb();
    const name = cleanText(req.body?.name, 140);
    const categoryId = parsePositiveInt(req.body?.category_id, null);
    const price = parseNonNegativeNumber(req.body?.price, null);
    const compareAt = req.body?.compare_at_price
      ? parseNonNegativeNumber(req.body.compare_at_price, null)
      : null;
    const stock = Number.isInteger(Number(req.body?.stock)) && Number(req.body?.stock) >= 0
      ? Number(req.body.stock)
      : 0;
    const shortDescription = cleanText(req.body?.short_description, 260);
    const description = cleanText(req.body?.description, 3000);
    const ingredients = cleanText(req.body?.ingredients, 2000);
    const howToUse = cleanText(req.body?.how_to_use, 800);
    const skinType = cleanText(req.body?.skin_type, 100) || "All Skin Types";
    const volume = cleanText(req.body?.volume, 50);
    const imageUrl = cleanText(req.body?.image_url, 400) || "/assets/images/products/placeholder.svg";
    const imageAlt = cleanText(req.body?.image_alt, 200) || `${name} by AUREVIA`;
    const isFeatured = req.body?.is_featured ? 1 : 0;
    const isActive = req.body?.is_active === false || req.body?.is_active === 0 ? 0 : 1;

    if (name.length < 2 || !categoryId || price === null || description.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Product name, category, valid price, and description (10+ chars) are required."
      });
    }

    const category = db.prepare("SELECT id FROM categories WHERE id = ?").get(categoryId);
    if (!category) {
      return res.status(400).json({ success: false, message: "Selected category does not exist." });
    }

    let slug = slugify(req.body?.slug || name);
    const exists = db.prepare("SELECT id FROM products WHERE slug = ?").get(slug);
    if (exists) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const metaTitle = cleanText(req.body?.meta_title, 160) || `${name} | AUREVIA Skincare`;
    const metaDescription =
      cleanText(req.body?.meta_description, 300) || shortDescription || description.slice(0, 155);
    const metaKeywords = cleanText(req.body?.meta_keywords, 300) || `${name}, skincare, AUREVIA`;

    const result = db
      .prepare(
        `INSERT INTO products (
           name, slug, category_id, price, compare_at_price, stock,
           short_description, description, ingredients, how_to_use,
           skin_type, volume, image_url, image_alt, is_featured, is_active,
           meta_title, meta_description, meta_keywords
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name, slug, categoryId, price, compareAt, stock,
        shortDescription, description, ingredients, howToUse,
        skinType, volume, imageUrl, imageAlt, isFeatured, isActive,
        metaTitle, metaDescription, metaKeywords
      );

    const created = db
      .prepare(
        `SELECT p.*, c.name AS category_name
         FROM products p INNER JOIN categories c ON c.id = p.category_id
         WHERE p.id = ?`
      )
      .get(result.lastInsertRowid);

    return res.status(201).json({ success: true, message: "Product added successfully.", product: created });
  } catch (err) {
    return next(err);
  }
});

router.put("/products/:id", (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) return res.status(400).json({ success: false, message: "Invalid product ID." });

    const db = getDb();
    const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
    if (!existing) return res.status(404).json({ success: false, message: "Product not found." });

    const name = cleanText(req.body?.name, 140) || existing.name;
    const categoryId = parsePositiveInt(req.body?.category_id, existing.category_id);
    const price = parseNonNegativeNumber(req.body?.price, existing.price);
    const compareAt =
      req.body?.compare_at_price === "" || req.body?.compare_at_price === null
        ? null
        : parseNonNegativeNumber(req.body?.compare_at_price, existing.compare_at_price);
    const stock =
      req.body?.stock !== undefined && Number.isInteger(Number(req.body.stock)) && Number(req.body.stock) >= 0
        ? Number(req.body.stock)
        : existing.stock;
    const shortDescription =
      req.body?.short_description !== undefined
        ? cleanText(req.body.short_description, 260)
        : existing.short_description;
    const description = cleanText(req.body?.description, 3000) || existing.description;
    const ingredients =
      req.body?.ingredients !== undefined ? cleanText(req.body.ingredients, 2000) : existing.ingredients;
    const howToUse =
      req.body?.how_to_use !== undefined ? cleanText(req.body.how_to_use, 800) : existing.how_to_use;
    const skinType = cleanText(req.body?.skin_type, 100) || existing.skin_type;
    const volume =
      req.body?.volume !== undefined ? cleanText(req.body.volume, 50) : existing.volume;
    const imageUrl = cleanText(req.body?.image_url, 400) || existing.image_url;
    const imageAlt = cleanText(req.body?.image_alt, 200) || existing.image_alt;
    const isFeatured =
      req.body?.is_featured !== undefined ? (req.body.is_featured ? 1 : 0) : existing.is_featured;
    const isActive =
      req.body?.is_active !== undefined ? (req.body.is_active ? 1 : 0) : existing.is_active;

    db.prepare(
      `UPDATE products SET
         name = ?, category_id = ?, price = ?, compare_at_price = ?, stock = ?,
         short_description = ?, description = ?, ingredients = ?, how_to_use = ?,
         skin_type = ?, volume = ?, image_url = ?, image_alt = ?,
         is_featured = ?, is_active = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      name, categoryId, price, compareAt, stock,
      shortDescription, description, ingredients, howToUse,
      skinType, volume, imageUrl, imageAlt,
      isFeatured, isActive, id
    );

    const updated = db
      .prepare(
        `SELECT p.*, c.name AS category_name
         FROM products p INNER JOIN categories c ON c.id = p.category_id
         WHERE p.id = ?`
      )
      .get(id);

    return res.json({ success: true, message: "Product updated successfully.", product: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete("/products/:id", (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) return res.status(400).json({ success: false, message: "Invalid product ID." });

    const db = getDb();
    const info = db.prepare("DELETE FROM products WHERE id = ?").run(id);
    if (info.changes === 0) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }
    return res.json({ success: true, message: "Product deleted." });
  } catch (err) {
    return next(err);
  }
});

/* ---------------- CATEGORIES CRUD ---------------- */
router.get("/categories", (_req, res, next) => {
  try {
    const db = getDb();
    const categories = db
      .prepare(
        `SELECT c.*, COUNT(p.id) AS product_count
         FROM categories c
         LEFT JOIN products p ON p.category_id = c.id
         GROUP BY c.id
         ORDER BY c.id ASC`
      )
      .all();
    return res.json({ success: true, categories });
  } catch (err) {
    return next(err);
  }
});

router.post("/categories", (req, res, next) => {
  try {
    const name = cleanText(req.body?.name, 80);
    const description = cleanText(req.body?.description, 400);
    const imageUrl = cleanText(req.body?.image_url, 400) || "/assets/images/products/placeholder.svg";

    if (name.length < 2) {
      return res.status(400).json({ success: false, message: "Category name is required." });
    }

    const slug = slugify(req.body?.slug || name);
    const db = getDb();
    const existing = db.prepare("SELECT id FROM categories WHERE slug = ? OR name = ?").get(slug, name);
    if (existing) {
      return res.status(409).json({ success: false, message: "Category already exists." });
    }

    const info = db
      .prepare("INSERT INTO categories (name, slug, description, image_url) VALUES (?, ?, ?, ?)")
      .run(name, slug, description, imageUrl);

    const category = db.prepare("SELECT * FROM categories WHERE id = ?").get(info.lastInsertRowid);
    return res.status(201).json({ success: true, message: "Category created.", category });
  } catch (err) {
    return next(err);
  }
});

router.delete("/categories/:id", (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) return res.status(400).json({ success: false, message: "Invalid category ID." });

    const db = getDb();
    const count = db.prepare("SELECT COUNT(*) AS c FROM products WHERE category_id = ?").get(id).c;
    if (count > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category while ${count} product(s) are assigned to it.`
      });
    }

    db.prepare("DELETE FROM categories WHERE id = ?").run(id);
    return res.json({ success: true, message: "Category deleted." });
  } catch (err) {
    return next(err);
  }
});

/* ---------------- CUSTOMERS ---------------- */
router.get("/customers", (_req, res, next) => {
  try {
    const db = getDb();
    const customers = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.contact, u.address, u.created_at,
                COUNT(o.id) AS order_count,
                COALESCE(SUM(CASE WHEN o.status != 'Cancelled' THEN o.total_amount ELSE 0 END), 0) AS total_spent
         FROM users u
         LEFT JOIN orders o ON o.user_id = u.id
         GROUP BY u.id
         ORDER BY u.created_at DESC`
      )
      .all();
    return res.json({ success: true, customers });
  } catch (err) {
    return next(err);
  }
});

router.delete("/customers/:id", (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) return res.status(400).json({ success: false, message: "Invalid customer ID." });

    const db = getDb();
    db.prepare("DELETE FROM users WHERE id = ?").run(id);
    return res.json({ success: true, message: "Customer account deleted." });
  } catch (err) {
    return next(err);
  }
});

/* ---------------- ORDERS ---------------- */
router.get("/orders", (_req, res, next) => {
  try {
    const db = getDb();
    const orders = db
      .prepare(
        `SELECT o.*, u.name AS account_name
         FROM orders o
         LEFT JOIN users u ON u.id = o.user_id
         ORDER BY o.created_at DESC, o.id DESC`
      )
      .all();

    const itemStmt = db.prepare("SELECT * FROM order_items WHERE order_id = ?");
    return res.json({
      success: true,
      orders: orders.map((o) => ({ ...o, items: itemStmt.all(o.id) }))
    });
  } catch (err) {
    return next(err);
  }
});

router.patch("/orders/:id/status", (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, null);
    const status = cleanText(req.body?.status, 30);

    if (!id || !ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${ORDER_STATUSES.join(", ")}`
      });
    }

    const db = getDb();
    const paymentStatus =
      status === "Delivered"
        ? "Paid (COD)"
        : status === "Cancelled"
          ? "Cancelled"
          : "Pending (COD)";

    const info = db
      .prepare(
        `UPDATE orders
         SET status = ?, payment_status = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(status, paymentStatus, id);

    if (info.changes === 0) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    return res.json({ success: true, message: `Order updated to ${status}.`, status, paymentStatus });
  } catch (err) {
    return next(err);
  }
});

/* ---------------- BLOGS CRUD ---------------- */
router.get("/blogs", (_req, res, next) => {
  try {
    const db = getDb();
    const blogs = db.prepare("SELECT * FROM blogs ORDER BY published_at DESC, id DESC").all();
    return res.json({ success: true, blogs });
  } catch (err) {
    return next(err);
  }
});

router.post("/blogs", (req, res, next) => {
  try {
    const title = cleanText(req.body?.title, 180);
    const excerpt = cleanText(req.body?.excerpt, 400);
    const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";
    const author = cleanText(req.body?.author, 100) || "AUREVIA Editorial Team";
    const category = cleanText(req.body?.category, 60) || "Skincare Guide";
    const readTime = cleanText(req.body?.read_time, 30) || "5 min read";
    const imageUrl = cleanText(req.body?.image_url, 400) || "/assets/images/blogs/blog-routine.png";
    const imageAlt = cleanText(req.body?.image_alt, 200) || title;
    const isPublished = req.body?.is_published === false || req.body?.is_published === 0 ? 0 : 1;

    if (title.length < 5 || excerpt.length < 10 || content.length < 30) {
      return res.status(400).json({
        success: false,
        message: "Blog title, excerpt, and full article content are required."
      });
    }

    const db = getDb();
    let slug = slugify(req.body?.slug || title);
    if (db.prepare("SELECT id FROM blogs WHERE slug = ?").get(slug)) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const metaTitle = cleanText(req.body?.meta_title, 180) || `${title} | AUREVIA Journal`;
    const metaDescription = cleanText(req.body?.meta_description, 320) || excerpt;
    const metaKeywords = cleanText(req.body?.meta_keywords, 300) || `${category}, skincare blog, AUREVIA`;

    const info = db
      .prepare(
        `INSERT INTO blogs (
           title, slug, excerpt, content, author, category, read_time,
           image_url, image_alt, meta_title, meta_description, meta_keywords, is_published
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        title, slug, excerpt, content, author, category, readTime,
        imageUrl, imageAlt, metaTitle, metaDescription, metaKeywords, isPublished
      );

    const blog = db.prepare("SELECT * FROM blogs WHERE id = ?").get(info.lastInsertRowid);
    return res.status(201).json({ success: true, message: "Blog post published.", blog });
  } catch (err) {
    return next(err);
  }
});

router.delete("/blogs/:id", (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) return res.status(400).json({ success: false, message: "Invalid blog ID." });

    const db = getDb();
    db.prepare("DELETE FROM blogs WHERE id = ?").run(id);
    return res.json({ success: true, message: "Blog post deleted." });
  } catch (err) {
    return next(err);
  }
});

/* ---------------- CONTACTS ---------------- */
router.get("/contacts", (_req, res, next) => {
  try {
    const db = getDb();
    const contacts = db.prepare("SELECT * FROM contacts ORDER BY created_at DESC, id DESC").all();
    return res.json({ success: true, contacts });
  } catch (err) {
    return next(err);
  }
});

router.patch("/contacts/:id/status", (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, null);
    const status = cleanText(req.body?.status, 20);
    if (!id || !["New", "Reviewed", "Resolved"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value." });
    }
    const db = getDb();
    db.prepare("UPDATE contacts SET status = ? WHERE id = ?").run(status, id);
    return res.json({ success: true, message: "Message status updated." });
  } catch (err) {
    return next(err);
  }
});

router.delete("/contacts/:id", (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id, null);
    if (!id) return res.status(400).json({ success: false, message: "Invalid message ID." });
    const db = getDb();
    db.prepare("DELETE FROM contacts WHERE id = ?").run(id);
    return res.json({ success: true, message: "Message deleted." });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
