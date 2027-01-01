# AUREVIA — Beauty & Skincare E-Commerce Web Application

> **Your Beauty, Your Confidence.**

A full-stack, SEO-optimized, mobile-responsive Beauty & Skincare e-commerce web application built with **HTML5, Tailwind CSS, JavaScript, Node.js, Express.js, and SQLite**, ready for deployment on **Render** with a persistent disk.

---

## Features Overview

### Customer Storefront
- **Soft pink, cream, white & rose-gold** luxury beauty design system
- Original interlocking **AV** vector logo (`public/assets/images/av-logo.svg`)
- Responsive navigation bar, mobile drawer, toast notifications & smooth transitions
- **Pages:** Home, Shop, Product Details (`/product/:slug`), Categories, About Us, Contact Us, Blog (`/blog` & `/blog/:slug`), Login, Registration, Shopping Cart, Checkout, My Orders (+ Wishlist tab), Privacy Policy, Terms & Conditions, Cookie Policy, GDPR Compliance
- **Product Discovery:** Live search, category filtering, max price filter, and sorting
- **Full E-Commerce Flow:** Add to Cart, Update Quantity, Remove from Cart, Free Shipping threshold ($50), Wishlist toggle, Simulated **Cash on Delivery** checkout, Order History, and live Order Status tracking — all persisted in SQLite

### Admin Panel (`/admin/login`)
- **Default Admin Credentials:**
  - Email: `admin@gmail.com`
  - Password: `admin@123`
- Protected admin login and role-isolated HTTP-only session cookies
- Dashboard statistics (Total Revenue, Total Orders, Total Products, Total Registered Users, unread messages, low-stock count)
- Full CRUD for **Products** (add, edit, delete)
- Manage **Categories** (add, delete with safe relational guard)
- Manage **Orders** (view line items, shipping address, update status: `Pending` → `Confirmed` → `Processing` → `Shipped` → `Delivered` / `Cancelled`)
- Manage **Customers** (view order count & spend, delete accounts)
- Manage **Blogs** (publish & delete SEO articles)
- View & triage **Contact Messages**

### SEO & Content
- Server-injected unique `<title>`, meta description, meta keywords, canonical URL, Open Graph, and Twitter Card metadata on **every** page (including dynamic `/product/:slug` and `/blog/:slug`)
- **JSON-LD Structured Data:** `Organization`, `WebSite` (with `SearchAction`), `Product` (with `Offer`), and `BlogPosting`
- Dynamic `/sitemap.xml` and `/robots.txt` (allows public pages; disallows `/admin`, `/login`, `/register`, `/cart`, `/checkout`, `/orders`, `/api/`)
- 5 original SEO-optimized skincare blog articles with internal links to AUREVIA products

### Privacy, GDPR & Security
- Cookie Consent popup (`Accept All`, `Reject Non-Essential`, `Customize Preferences`) persisted in SQLite `cookie_consent`
- Footer link allows changing cookie choices anytime
- Optional analytics/marketing cookies are **never** loaded before explicit consent
- Parameterized SQLite queries (SQL injection protection), Helmet security headers, input validation, HTTP-only SameSite cookies, and hashed server-side session tokens

> **Academic Password Hashing Notice (`src/utils/password.js`)**:
> This project uses **SHA-1** hashing *strictly* to satisfy the academic compatibility requirement specified for the course. SHA-1 is outdated and vulnerable to fast brute-force and collision attacks. In any real-world production deployment, replace `hashPassword` / `verifyPassword` inside `src/utils/password.js` with **Argon2id** (`argon2`) or **bcrypt** (`bcrypt`/`bcryptjs` with cost >= 12).

---

## Tech Stack
- **Frontend:** HTML5, Tailwind CSS v3 (compiled to `public/css/tailwind.css`), Vanilla JavaScript
- **Backend:** Node.js, Express.js, Helmet, Compression, Cookie-Parser
- **Database:** SQLite (`better-sqlite3`) with WAL mode & foreign keys
- **Deployment:** Render (`render.yaml` with persistent disk)

---

## Database Schema (SQLite)
Automatically initialized and seeded on server startup (`src/config/database.js` & `src/db/seed.js`):
1. `users`
2. `admins`
3. `sessions`
4. `categories` (6 seeded)
5. `products` (18 seeded)
6. `cart`
7. `wishlist`
8. `orders`
9. `order_items`
10. `blogs` (5 seeded SEO articles)
11. `contacts`
12. `cookie_consent`

---

## Local Setup & Run

```bash
# 1. Navigate to the project folder
cd aurevia-ecommerce

# 2. Install dependencies
npm install

# 3. Copy environment variables (optional for local dev)
cp .env.example .env

# 4. Build Tailwind CSS
npm run build:css

# 5. Start the server (auto-creates & seeds SQLite DB)
npm start
```

Open your browser:
- **Storefront:** `http://localhost:3000`
- **Admin Login:** `http://localhost:3000/admin/login` (`admin@gmail.com` / `admin@123`)
- **Sitemap:** `http://localhost:3000/sitemap.xml`
- **Robots:** `http://localhost:3000/robots.txt`

> **PowerShell Note (Windows):** If `npm` script execution is blocked, use `npm.cmd install`, `npm.cmd run build:css`, and `npm.cmd start`.

---

## Deploying to Render

This repo includes a ready-to-use `render.yaml` Blueprint:

1. Push the `aurevia-ecommerce` folder to a GitHub repository.
2. Log in to [Render](https://render.com) → **New +** → **Blueprint** (or **Web Service**).
3. Connect your repository:
   - **Build Command:** `npm install && npm run build:css`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
4. Add a **Persistent Disk** (required so SQLite data survives redeploys):
   - **Mount Path:** `/var/data`
   - **Size:** `1 GB`
5. Set Environment Variables:
   - `NODE_ENV` = `production`
   - `HOST` = `0.0.0.0`
   - `DATABASE_PATH` = `/var/data/aurevia.sqlite`
   - `COOKIE_SECURE` = `true`
   - `SESSION_SECRET` = *(generate a strong random value)*
   - `BASE_URL` = `https://your-service-name.onrender.com`
6. Deploy! Render automatically binds `process.env.PORT` on `0.0.0.0`, initializes SQLite on the persistent disk, and seeds the default admin, categories, products, and blogs on first boot.
