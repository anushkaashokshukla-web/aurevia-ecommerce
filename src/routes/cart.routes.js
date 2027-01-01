const express = require("express");
const { getDb } = require("../config/database");
const { requireUserAuth } = require("../middleware/auth");
const { parsePositiveInt } = require("../utils/validators");

const router = express.Router();

const FREE_SHIPPING_THRESHOLD = 50;
const FLAT_SHIPPING_FEE = 5;

function getCartSnapshot(userId) {
  const db = getDb();
  const items = db
    .prepare(
      `SELECT ci.id, ci.product_id, ci.quantity,
              p.name, p.slug, p.price, p.stock, p.image_url, p.image_alt, p.volume,
              c.name AS category_name
       FROM cart ci
       INNER JOIN products p ON p.id = ci.product_id
       INNER JOIN categories c ON c.id = p.category_id
       WHERE ci.user_id = ? AND p.is_active = 1
       ORDER BY ci.created_at DESC`
    )
    .all(userId);

  const subtotal = Number(
    items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0).toFixed(2)
  );
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = Number((subtotal + shippingFee).toFixed(2));
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items: items.map((item) => ({
      ...item,
      line_total: Number((Number(item.price) * item.quantity).toFixed(2))
    })),
    itemCount,
    subtotal,
    shippingFee,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    total
  };
}

// GET /api/cart
router.get("/cart", requireUserAuth, (req, res, next) => {
  try {
    return res.json({ success: true, ...getCartSnapshot(req.user.id) });
  } catch (err) {
    return next(err);
  }
});

// POST /api/cart
router.post("/cart", requireUserAuth, (req, res, next) => {
  try {
    const productId = parsePositiveInt(req.body?.product_id, null);
    const quantity = parsePositiveInt(req.body?.quantity, 1);

    if (!productId) {
      return res.status(400).json({ success: false, message: "Valid product ID is required." });
    }

    const db = getDb();
    const product = db
      .prepare("SELECT id, name, stock, is_active FROM products WHERE id = ? AND is_active = 1")
      .get(productId);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }
    if (product.stock <= 0) {
      return res.status(400).json({ success: false, message: "This product is currently out of stock." });
    }

    const existing = db
      .prepare("SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ?")
      .get(req.user.id, productId);

    const newQuantity = existing ? existing.quantity + quantity : quantity;
    if (newQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) of ${product.name} are available in stock.`
      });
    }

    if (existing) {
      db.prepare("UPDATE cart SET quantity = ?, updated_at = datetime('now') WHERE id = ?").run(
        newQuantity,
        existing.id
      );
    } else {
      db.prepare("INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)").run(
        req.user.id,
        productId,
        newQuantity
      );
    }

    return res.status(201).json({
      success: true,
      message: `Added ${product.name} to your bag.`,
      ...getCartSnapshot(req.user.id)
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/cart/:itemId
router.patch("/cart/:itemId", requireUserAuth, (req, res, next) => {
  try {
    const itemId = parsePositiveInt(req.params.itemId, null);
    const quantity = Number(req.body?.quantity);

    if (!itemId || !Number.isInteger(quantity)) {
      return res.status(400).json({ success: false, message: "Valid cart item ID and quantity required." });
    }

    const db = getDb();
    const item = db
      .prepare(
        `SELECT ci.id, ci.product_id, p.name, p.stock
         FROM cart ci
         INNER JOIN products p ON p.id = ci.product_id
         WHERE ci.id = ? AND ci.user_id = ?`
      )
      .get(itemId, req.user.id);

    if (!item) {
      return res.status(404).json({ success: false, message: "Cart item not found." });
    }

    if (quantity <= 0) {
      db.prepare("DELETE FROM cart WHERE id = ? AND user_id = ?").run(itemId, req.user.id);
      return res.json({
        success: true,
        message: "Item removed from your bag.",
        ...getCartSnapshot(req.user.id)
      });
    }

    if (quantity > item.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${item.stock} unit(s) of ${item.name} are available.`
      });
    }

    db.prepare("UPDATE cart SET quantity = ?, updated_at = datetime('now') WHERE id = ?").run(
      quantity,
      itemId
    );

    return res.json({
      success: true,
      message: "Cart updated.",
      ...getCartSnapshot(req.user.id)
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/cart/:itemId
router.delete("/cart/:itemId", requireUserAuth, (req, res, next) => {
  try {
    const itemId = parsePositiveInt(req.params.itemId, null);
    if (!itemId) {
      return res.status(400).json({ success: false, message: "Invalid cart item ID." });
    }

    const db = getDb();
    db.prepare("DELETE FROM cart WHERE id = ? AND user_id = ?").run(itemId, req.user.id);

    return res.json({
      success: true,
      message: "Item removed from your bag.",
      ...getCartSnapshot(req.user.id)
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/cart
router.delete("/cart", requireUserAuth, (req, res, next) => {
  try {
    const db = getDb();
    db.prepare("DELETE FROM cart WHERE user_id = ?").run(req.user.id);
    return res.json({
      success: true,
      message: "Cart cleared.",
      ...getCartSnapshot(req.user.id)
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/wishlist
router.get("/wishlist", requireUserAuth, (req, res, next) => {
  try {
    const db = getDb();
    const items = db
      .prepare(
        `SELECT w.id AS wishlist_id, w.product_id, w.created_at,
                p.name, p.slug, p.price, p.compare_at_price, p.stock, p.image_url, p.image_alt,
                p.short_description, c.name AS category_name
         FROM wishlist w
         INNER JOIN products p ON p.id = w.product_id
         INNER JOIN categories c ON c.id = p.category_id
         WHERE w.user_id = ? AND p.is_active = 1
         ORDER BY w.created_at DESC`
      )
      .all(req.user.id);

    return res.json({ success: true, items, count: items.length });
  } catch (err) {
    return next(err);
  }
});

// POST /api/wishlist (toggle or add)
router.post("/wishlist", requireUserAuth, (req, res, next) => {
  try {
    const productId = parsePositiveInt(req.body?.product_id, null);
    if (!productId) {
      return res.status(400).json({ success: false, message: "Valid product ID is required." });
    }

    const db = getDb();
    const product = db
      .prepare("SELECT id, name FROM products WHERE id = ? AND is_active = 1")
      .get(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }

    const existing = db
      .prepare("SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?")
      .get(req.user.id, productId);

    if (existing) {
      db.prepare("DELETE FROM wishlist WHERE id = ?").run(existing.id);
      const count = db.prepare("SELECT COUNT(*) AS c FROM wishlist WHERE user_id = ?").get(req.user.id).c;
      return res.json({
        success: true,
        saved: false,
        count,
        message: `Removed ${product.name} from wishlist.`
      });
    }

    db.prepare("INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)").run(req.user.id, productId);
    const count = db.prepare("SELECT COUNT(*) AS c FROM wishlist WHERE user_id = ?").get(req.user.id).c;
    return res.status(201).json({
      success: true,
      saved: true,
      count,
      message: `Saved ${product.name} to wishlist.`
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/wishlist/:productId
router.delete("/wishlist/:productId", requireUserAuth, (req, res, next) => {
  try {
    const productId = parsePositiveInt(req.params.productId, null);
    if (!productId) {
      return res.status(400).json({ success: false, message: "Invalid product ID." });
    }

    const db = getDb();
    db.prepare("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?").run(req.user.id, productId);
    const count = db.prepare("SELECT COUNT(*) AS c FROM wishlist WHERE user_id = ?").get(req.user.id).c;

    return res.json({ success: true, count, message: "Removed from wishlist." });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
