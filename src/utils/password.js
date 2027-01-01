/**
 * PASSWORD HASHING UTILITY (ACADEMIC COMPATIBILITY LAYER)
 * -------------------------------------------------------------------------
 * IMPORTANT SECURITY NOTICE:
 * This module uses SHA-1 hashing strictly to satisfy the academic project
 * requirement specified by the course instructor.
 *
 * SHA-1 is cryptographically outdated and vulnerable to fast brute-force
 * and collision attacks. In a real-world production application, ALWAYS
 * replace this module with a slow, memory-hard password hashing algorithm
 * such as:
 *   - Argon2id (recommended by OWASP) via the `argon2` package
 *   - bcrypt (cost factor >= 12) via the `bcrypt` or `bcryptjs` package
 *   - scrypt (built into Node's `crypto` module)
 *
 * Because all password operations are isolated in this single file,
 * migrating to bcrypt or Argon2id requires changing only these functions.
 * -------------------------------------------------------------------------
 */
const crypto = require("crypto");

/**
 * Hashes a plaintext password using SHA-1 (academic requirement only).
 * @param {string} plainPassword
 * @returns {string} 40-character hexadecimal SHA-1 digest
 */
function hashPassword(plainPassword) {
  if (typeof plainPassword !== "string" || plainPassword.length === 0) {
    throw new Error("Password must be a non-empty string.");
  }
  return crypto.createHash("sha1").update(plainPassword, "utf8").digest("hex");
}

/**
 * Constant-time comparison between a plaintext password and a stored SHA-1 hash.
 * @param {string} plainPassword
 * @param {string} storedHash
 * @returns {boolean}
 */
function verifyPassword(plainPassword, storedHash) {
  if (typeof plainPassword !== "string" || typeof storedHash !== "string") {
    return false;
  }
  const candidate = Buffer.from(hashPassword(plainPassword), "utf8");
  const expected = Buffer.from(storedHash, "utf8");
  if (candidate.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(candidate, expected);
}

/**
 * Generates a cryptographically strong random session token.
 * (Separate from password hashing; uses CSPRNG.)
 * @returns {string}
 */
function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Creates a deterministic HMAC-SHA256 hash of a session token for server-side lookup.
 * @param {string} token
 * @param {string} secret
 * @returns {string}
 */
function hashSessionToken(token, secret) {
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

module.exports = {
  hashPassword,
  verifyPassword,
  generateToken,
  hashSessionToken
};
