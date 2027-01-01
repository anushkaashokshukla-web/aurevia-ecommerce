const fs = require("fs");
const path = require("path");
const express = require("express");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");

const config = require("./src/config/env");
const { getDb } = require("./src/config/database");
const { seedDatabase } = require("./src/db/seed");
const {
  cleanupExpiredSessions,
  requireUserPage,
  requireAdminPage
} = require("./src/middleware/auth");
const { notFoundApiHandler, errorHandler } = require("./src/middleware/errorHandler");
const { injectSeoMeta, buildSitemapXml, buildRobotsTxt } = require("./src/utils/seo");

// API Routers
const authRoutes = require("./src/routes/auth.routes");
const productRoutes = require("./src/routes/product.routes");
const cartRoutes = require("./src/routes/cart.routes");
const orderRoutes = require("./src/routes/order.routes");
const blogRoutes = require("./src/routes/blog.routes");
const contactRoutes = require("./src/routes/contact.routes");
const consentRoutes = require("./src/routes/consent.routes");
const adminRoutes = require("./src/routes/admin.routes");

// Initialize SQLite database & seed defaults (idempotent)
getDb();
seedDatabase();
cleanupExpiredSessions();
setInterval(cleanupExpiredSessions, 60 * 60 * 1000).unref();

const app = express();
const PUBLIC_DIR = path.join(__dirname, "public");

app.set("trust proxy", 1);

// Security & performance middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);
app.use(compression());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

// Helper to render an HTML template with server-injected SEO metadata
function renderPage(res, filename, seoMeta = {}) {
  const filePath = path.join(PUBLIC_DIR, filename);
  fs.readFile(filePath, "utf8", (err, html) => {
    if (err) {
      return res.status(404).send("Page not found");
    }
    const output = injectSeoMeta(html, seoMeta);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.send(output);
  });
}

// SEO endpoints (dynamic so newly added products & blogs appear automatically)
app.get("/sitemap.xml", (_req, res) => {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.send(buildSitemapXml());
});

app.get("/robots.txt", (_req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.send(buildRobotsTxt());
});

// Static assets (CSS, JS, images, fonts) — do NOT auto-serve HTML directly so SEO/auth wrappers run
app.use(
  express.static(PUBLIC_DIR, {
    index: false,
    extensions: [],
    maxAge: config.isProduction ? "7d" : 0,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".html")) {
        res.setHeader("Cache-Control", "no-store");
      }
    }
  })
);

// Health check for Render
app.get("/health", (_req, res) => {
  res.json({ status: "ok", brand: "AUREVIA", timestamp: new Date().toISOString() });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api", productRoutes);
app.use("/api", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/consent", consentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/*", notFoundApiHandler);

// Public Storefront & SEO-Friendly Page Routes
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "AUREVIA",
  slogan: "Your Beauty, Your Confidence.",
  url: config.baseUrl,
  logo: `${config.baseUrl}/assets/images/av-logo.svg`,
  sameAs: []
};

app.get("/", (_req, res) => {
  renderPage(res, "index.html", {
    title: "AUREVIA — Your Beauty, Your Confidence. | Luxury Skincare & Beauty",
    description:
      "Shop AUREVIA beauty and skincare essentials crafted with gentle botanicals and dermatologist-inspired actives. Discover face wash, moisturizers, serums, sunscreen, lip & body care.",
    keywords:
      "AUREVIA, luxury skincare, beauty brand, face serum, ceramide moisturizer, SPF 50 sunscreen, gentle face wash, lip care, body care",
    canonicalPath: "/",
    ogImage: "/assets/images/hero/hero-banner.jpg",
    jsonLd: [
      organizationJsonLd,
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "AUREVIA",
        url: config.baseUrl,
        potentialAction: {
          "@type": "SearchAction",
          target: `${config.baseUrl}/shop?q={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      }
    ]
  });
});

app.get("/shop", (_req, res) => {
  renderPage(res, "shop.html", {
    title: "Shop Skincare & Beauty Essentials | AUREVIA",
    description:
      "Browse AUREVIA's complete skincare collection. Filter face washes, moisturizers, vitamin C & niacinamide serums, sunscreens, lip care, and body care by category and price.",
    keywords: "buy skincare online, AUREVIA shop, face wash, moisturizer, face serum, sunscreen, lip balm, body lotion",
    canonicalPath: "/shop"
  });
});

app.get("/categories", (_req, res) => {
  renderPage(res, "categories.html", {
    title: "Skincare Categories | Face Wash, Serums, SPF & More — AUREVIA",
    description:
      "Explore AUREVIA skincare by category: Face Wash, Moisturizers, Face Serums, Sunscreens, Lip Care, and Body Care designed for healthy, confident skin.",
    keywords: "skincare categories, face wash, moisturizers, face serums, sunscreens, lip care, body care",
    canonicalPath: "/categories"
  });
});

app.get("/product/:slug", (req, res) => {
  const db = getDb();
  const product = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       INNER JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ? AND p.is_active = 1`
    )
    .get(req.params.slug);

  if (!product) {
    return res.status(404).send("Product not found — <a href='/shop'>Browse AUREVIA Shop</a>");
  }

  return renderPage(res, "product.html", {
    title: product.meta_title || `${product.name} | AUREVIA`,
    description: product.meta_description || product.short_description || product.description.slice(0, 155),
    keywords: product.meta_keywords || `${product.name}, ${product.category_name}, AUREVIA skincare`,
    canonicalPath: `/product/${product.slug}`,
    ogImage: product.image_url,
    ogType: "product",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      image: `${config.baseUrl}${product.image_url}`,
      brand: { "@type": "Brand", name: "AUREVIA" },
      category: product.category_name,
      offers: {
        "@type": "Offer",
        priceCurrency: "USD",
        price: Number(product.price).toFixed(2),
        availability:
          product.stock > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        url: `${config.baseUrl}/product/${product.slug}`
      }
    }
  });
});

app.get("/about", (_req, res) => {
  renderPage(res, "about.html", {
    title: "About Us | Our Story & Clean Philosophy — AUREVIA",
    description:
      "Meet AUREVIA — a modern beauty and skincare brand celebrating gentle science, clean botanicals, and everyday confidence.",
    keywords: "about AUREVIA, clean beauty brand, skincare philosophy, gentle skincare",
    canonicalPath: "/about",
    ogImage: "/assets/images/hero/about-ritual.jpg"
  });
});

app.get("/contact", (_req, res) => {
  renderPage(res, "contact.html", {
    title: "Contact Us | Customer Care & Skincare Support — AUREVIA",
    description:
      "Have a question about your skincare routine or order? Reach out to the AUREVIA customer care team for friendly, personalized support.",
    keywords: "contact AUREVIA, skincare support, beauty customer service",
    canonicalPath: "/contact"
  });
});

app.get("/blog", (_req, res) => {
  renderPage(res, "blog.html", {
    title: "The AUREVIA Journal | Skincare Tips, Routines & Guides",
    description:
      "Read expert-crafted skincare guides on daily routines, choosing face serums, sunscreen essentials, glowing skin habits, and selecting the right moisturizer.",
    keywords: "skincare blog, daily skincare routine, face serum guide, sunscreen tips, moisturizer guide",
    canonicalPath: "/blog"
  });
});

app.get("/blog/:slug", (req, res) => {
  const db = getDb();
  const blog = db
    .prepare("SELECT * FROM blogs WHERE slug = ? AND is_published = 1")
    .get(req.params.slug);

  if (!blog) {
    return res.status(404).send("Article not found — <a href='/blog'>Back to AUREVIA Journal</a>");
  }

  return renderPage(res, "blog-post.html", {
    title: blog.meta_title || `${blog.title} | AUREVIA Journal`,
    description: blog.meta_description || blog.excerpt,
    keywords: blog.meta_keywords || `${blog.category}, skincare guide, AUREVIA`,
    canonicalPath: `/blog/${blog.slug}`,
    ogImage: blog.image_url,
    ogType: "article",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: blog.title,
      description: blog.meta_description || blog.excerpt,
      image: `${config.baseUrl}${blog.image_url}`,
      author: { "@type": "Person", name: blog.author },
      publisher: {
        "@type": "Organization",
        name: "AUREVIA",
        logo: { "@type": "ImageObject", url: `${config.baseUrl}/assets/images/av-logo.svg` }
      },
      datePublished: blog.published_at,
      dateModified: blog.updated_at,
      mainEntityOfPage: `${config.baseUrl}/blog/${blog.slug}`
    }
  });
});

// Legal Pages (indexable)
app.get("/privacy-policy", (_req, res) => {
  renderPage(res, "privacy-policy.html", {
    title: "Privacy Policy | AUREVIA Beauty & Skincare",
    description: "Read how AUREVIA collects, protects, and respects your personal data and privacy rights.",
    keywords: "AUREVIA privacy policy, data protection, beauty ecommerce privacy",
    canonicalPath: "/privacy-policy"
  });
});

app.get(["/terms-and-conditions", "/terms"], (_req, res) => {
  renderPage(res, "terms.html", {
    title: "Terms and Conditions | AUREVIA Beauty & Skincare",
    description: "Review AUREVIA's terms and conditions covering orders, simulated Cash on Delivery payments, returns, and site usage.",
    keywords: "AUREVIA terms and conditions, store policy, skincare terms",
    canonicalPath: "/terms-and-conditions"
  });
});

app.get("/cookie-policy", (_req, res) => {
  renderPage(res, "cookie-policy.html", {
    title: "Cookie Policy | Manage Preferences — AUREVIA",
    description: "Learn how AUREVIA uses essential and optional cookies and update your cookie consent preferences anytime.",
    keywords: "cookie policy, cookie consent, AUREVIA cookies",
    canonicalPath: "/cookie-policy"
  });
});

app.get(["/gdpr-compliance", "/gdpr"], (_req, res) => {
  renderPage(res, "gdpr.html", {
    title: "GDPR Compliance | Your Data Rights — AUREVIA",
    description: "Understand your GDPR rights at AUREVIA, including access, correction, erasure, portability, and consent withdrawal.",
    keywords: "GDPR compliance, data privacy rights, AUREVIA GDPR",
    canonicalPath: "/gdpr-compliance"
  });
});

// Private / Auth / Checkout Pages (noindex, nofollow)
app.get("/login", (_req, res) => {
  renderPage(res, "login.html", {
    title: "Sign In | AUREVIA",
    description: "Sign in to your AUREVIA customer account to access your bag, wishlist, and order history.",
    canonicalPath: "/login",
    robots: "noindex, nofollow"
  });
});

app.get("/register", (_req, res) => {
  renderPage(res, "register.html", {
    title: "Create Account | AUREVIA",
    description: "Join AUREVIA for effortless skincare shopping, wishlists, and order tracking.",
    canonicalPath: "/register",
    robots: "noindex, nofollow"
  });
});

app.get("/cart", (_req, res) => {
  renderPage(res, "cart.html", {
    title: "Shopping Bag | AUREVIA",
    description: "Review your selected AUREVIA skincare essentials.",
    canonicalPath: "/cart",
    robots: "noindex, nofollow"
  });
});

app.get("/checkout", requireUserPage, (_req, res) => {
  renderPage(res, "checkout.html", {
    title: "Checkout | AUREVIA",
    description: "Complete your AUREVIA order with Cash on Delivery.",
    canonicalPath: "/checkout",
    robots: "noindex, nofollow"
  });
});

app.get("/orders", requireUserPage, (_req, res) => {
  renderPage(res, "orders.html", {
    title: "My Orders & Wishlist | AUREVIA",
    description: "Track your AUREVIA order history and status.",
    canonicalPath: "/orders",
    robots: "noindex, nofollow"
  });
});

// Admin Portal Pages (strictly protected & noindex)
app.get("/admin/login", (_req, res) => {
  renderPage(res, "admin-login.html", {
    title: "Admin Sign In | AUREVIA Portal",
    description: "Authorized administrator login for AUREVIA.",
    canonicalPath: "/admin/login",
    robots: "noindex, nofollow"
  });
});

app.get(["/admin", "/admin/dashboard"], requireAdminPage, (_req, res) => {
  renderPage(res, "admin.html", {
    title: "Admin Dashboard | AUREVIA Portal",
    description: "Manage AUREVIA products, categories, orders, customers, blogs, and messages.",
    canonicalPath: "/admin",
    robots: "noindex, nofollow"
  });
});

// Fallback 404 for unknown pages
app.use((req, res) => {
  const err = new Error(`Page not found: ${req.originalUrl}`);
  err.statusCode = 404;
  errorHandler(err, req, res, () => {});
});

app.use(errorHandler);

app.listen(config.port, config.host, () => {
  const displayUrl = config.isProduction ? config.baseUrl : `http://localhost:${config.port}`;
  console.log(`\n✨ AUREVIA E-Commerce running!`);
  console.log(`   Listening on: ${config.host}:${config.port}`);
  console.log(`   Storefront:   ${displayUrl}`);
  console.log(`   Admin Panel:  ${displayUrl}/admin/login`);
  console.log(`   SQLite DB:    ${config.databasePath}\n`);
});
