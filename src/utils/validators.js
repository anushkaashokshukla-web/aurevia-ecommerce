const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/;

function cleanText(value, maxLength = 500) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function isValidEmail(email) {
  return typeof email === "string" && EMAIL_REGEX.test(email.trim());
}

function isValidPhone(phone) {
  return typeof phone === "string" && PHONE_REGEX.test(phone.trim());
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function parsePositiveInt(value, fallback = null) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) return fallback;
  return n;
}

function parseNonNegativeNumber(value, fallback = null) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return n;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function validateRegistration(body = {}) {
  const name = cleanText(body.name, 100);
  const email = cleanText(body.email, 150).toLowerCase();
  const contact = cleanText(body.contact, 30);
  const address = cleanText(body.address, 400);
  const password = typeof body.password === "string" ? body.password : "";

  const errors = [];
  if (name.length < 2) errors.push("Full name must be at least 2 characters.");
  if (!isValidEmail(email)) errors.push("Please provide a valid email address.");
  if (!isValidPhone(contact)) errors.push("Please provide a valid contact number.");
  if (address.length < 6) errors.push("Please provide a complete delivery address.");
  if (password.length < 6) errors.push("Password must be at least 6 characters long.");

  return { valid: errors.length === 0, errors, data: { name, email, contact, address, password } };
}

function validateOrderPayload(body = {}) {
  const shippingName = cleanText(body.shipping_name, 100);
  const shippingEmail = cleanText(body.shipping_email, 150).toLowerCase();
  const shippingContact = cleanText(body.shipping_contact, 30);
  const shippingAddress = cleanText(body.shipping_address, 400);
  const city = cleanText(body.city, 80);
  const postalCode = cleanText(body.postal_code, 20);
  const notes = cleanText(body.notes, 300);
  const paymentMethod = cleanText(body.payment_method, 40) || "Cash on Delivery";

  const errors = [];
  if (shippingName.length < 2) errors.push("Recipient name is required.");
  if (!isValidEmail(shippingEmail)) errors.push("A valid email address is required.");
  if (!isValidPhone(shippingContact)) errors.push("A valid contact number is required.");
  if (shippingAddress.length < 6) errors.push("A complete shipping address is required.");
  if (city.length < 2) errors.push("City is required.");
  if (postalCode.length < 3) errors.push("Postal/PIN code is required.");
  if (!["Cash on Delivery"].includes(paymentMethod)) {
    errors.push("Only Cash on Delivery (simulated payment) is supported.");
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      shipping_name: shippingName,
      shipping_email: shippingEmail,
      shipping_contact: shippingContact,
      shipping_address: shippingAddress,
      city,
      postal_code: postalCode,
      notes,
      payment_method: paymentMethod
    }
  };
}

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled"
];

module.exports = {
  cleanText,
  isValidEmail,
  isValidPhone,
  slugify,
  parsePositiveInt,
  parseNonNegativeNumber,
  escapeHtml,
  validateRegistration,
  validateOrderPayload,
  ORDER_STATUSES
};
