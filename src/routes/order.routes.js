const express = require("express");
const crypto = require("crypto");
const { getDb } = require("../config/database");
const { requireUserAuth } = require("../middleware/auth");
const { validateOrderPayload } = require("../utils/validators");

const router = express.Router();

const FREE_SHIPPING_THRESHOLD = 50;
const FLAT_SHIPPING_FEE = 5;

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `AUR-${datePart}-${randomPart}`;
}

// POST /api/orders (Place an order using items in the authenticated user's cart)
router.post("/", requireUserAuth, (req, res, next) => {
  try {
    const check = validateOrderPayload(req.body);
    if (!check.valid) {
      return res.status(400).json({
        success: false,
        message: check.errors[0],
        errors: check.errors
      });
    }

    const db = getDb();

    const placeOrderTx = db.transaction(() => {
      const cartItems = db
        .prepare(
          `SELECT ci.id AS cart_id, ci.product_id, ci.quantity,
                  p.name, p.price, p.stock, p.image_url, p.is_active
           FROM cart ci
           INNER JOIN products p ON p.id = ci.product_id
           WHERE ci.user_id = ?`
        )
        .all(req.user.id);

      if (cartItems.length === 0) {
        const err = new Error("Your shopping bag is empty.");
        err.statusCode = 400;
        throw err;
      }

      for (const item of cartItems) {
        if (!item.is_active) {
          const err = new Error(`${item.name} is no longer available.`);
          err.statusCode = 400;
          throw err;
        }
        if (item.stock < item.quantity) {
          const err = new Error(
            `Insufficient stock for ${item.name}. Only ${item.stock} left.`
          );
          err.statusCode = 400;
          throw err;
        }
      }

      const subtotal = Number(
        cartItems.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0).toFixed(2)
      );
      const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
      const totalAmount = Number((subtotal + shippingFee).toFixed(2));
      const orderNumber = generateOrderNumber();

      const orderResult = db
        .prepare(
          `INSERT INTO orders (
             order_number, user_id, subtotal, shipping_fee, total_amount,
             payment_method, payment_status, status,
             shipping_name, shipping_email, shipping_contact,
             shipping_address, city, postal_code, notes
           ) VALUES (?, ?, ?, ?, ?, ?, 'Pending (COD)', 'Pending', ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          orderNumber,
          req.user.id,
          subtotal,
          shippingFee,
          totalAmount,
          check.data.payment_method,
          check.data.shipping_name,
          check.data.shipping_email,
          check.data.shipping_contact,
          check.data.shipping_address,
          check.data.city,
          check.data.postal_code,
          check.data.notes
        );

      const orderId = orderResult.lastInsertRowid;

      const insertItem = db.prepare(
        `INSERT INTO order_items (
           order_id, product_id, product_name, product_image, unit_price, quantity, line_total
         ) VALUES (?, ?, ?, ?, ?, ?, ?)`
      );
      const decrementStock = db.prepare(
        `UPDATE products SET stock = stock - ?, updated_at = datetime('now') WHERE id = ?`
      );

      for (const item of cartItems) {
        const lineTotal = Number((Number(item.price) * item.quantity).toFixed(2));
        insertItem.run(
          orderId,
          item.product_id,
          item.name,
          item.image_url,
          item.price,
          item.quantity,
          lineTotal
        );
        decrementStock.run(item.quantity, item.product_id);
      }

      db.prepare("DELETE FROM cart WHERE user_id = ?").run(req.user.id);

      return { orderId, orderNumber, totalAmount, subtotal, shippingFee };
    });

    const created = placeOrderTx();
    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(created.orderId);
    const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(created.orderId);

    return res.status(201).json({
      success: true,
      message: `Order ${created.orderNumber} placed successfully!`,
      order: { ...order, items }
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders (Customer order history)
router.get("/", requireUserAuth, (req, res, next) => {
  try {
    const db = getDb();
    const orders = db
      .prepare(
        `SELECT * FROM orders
         WHERE user_id = ?
         ORDER BY created_at DESC, id DESC`
      )
      .all(req.user.id);

    const itemsStmt = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC");
    const enriched = orders.map((order) => ({
      ...order,
      items: itemsStmt.all(order.id)
    }));

    return res.json({ success: true, orders: enriched });
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders/:orderNumber
router.get("/:orderNumber", requireUserAuth, (req, res, next) => {
  try {
    const db = getDb();
    const order = db
      .prepare("SELECT * FROM orders WHERE order_number = ? AND user_id = ?")
      .get(req.params.orderNumber, req.user.id);

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
    return res.json({ success: true, order: { ...order, items } });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
