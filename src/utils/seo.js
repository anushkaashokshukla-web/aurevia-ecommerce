const { baseUrl } = require("../config/env");
const { getDb } = require("../config/database");
const { escapeHtml } = require("./validators");

function injectSeoMeta(html, meta = {}) {
  const {
    title = "AUREVIA — Your Beauty, Your Confidence. | Luxury Skincare",
    description = "Discover AUREVIA luxury skincare crafted with gentle botanicals and dermatologist-inspired actives. Shop face wash, serums, moisturizers, sunscreen, lip & body care.",
    keywords = "AUREVIA, skincare, beauty, face serum, moisturizer, sunscreen, gentle face wash, lip care, body care",
    canonicalPath = "/",
    ogImage = "/assets/images/hero/hero-banner.jpg",
    ogType = "website",
    robots = "index, follow",
    jsonLd = null
  } = meta;

  const fullCanonical = `${baseUrl}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;
  const fullImage = ogImage.startsWith("http") ? ogImage : `${baseUrl}${ogImage}`;

  const metaBlock = `
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="keywords" content="${escapeHtml(keywords)}" />
  <meta name="robots" content="${escapeHtml(robots)}" />
  <link rel="canonical" href="${escapeHtml(fullCanonical)}" />
  <meta property="og:site_name" content="AUREVIA" />
  <meta property="og:type" content="${escapeHtml(ogType)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(fullCanonical)}" />
  <meta property="og:image" content="${escapeHtml(fullImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(fullImage)}" />
  ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>` : ""}`;

  // Replace placeholder marker <!-- SEO_META --> if present, otherwise inject before </head>
  if (html.includes("<!-- SEO_META -->")) {
    return html.replace("<!-- SEO_META -->", metaBlock);
  }
  return html.replace("</head>", `${metaBlock}\n</head>`);
}

function buildSitemapXml() {
  const db = getDb();
  const staticUrls = [
    { loc: "/", changefreq: "daily", priority: "1.0" },
    { loc: "/shop", changefreq: "daily", priority: "0.9" },
    { loc: "/categories", changefreq: "weekly", priority: "0.8" },
    { loc: "/blog", changefreq: "weekly", priority: "0.8" },
    { loc: "/about", changefreq: "monthly", priority: "0.6" },
    { loc: "/contact", changefreq: "monthly", priority: "0.6" },
    { loc: "/privacy-policy", changefreq: "yearly", priority: "0.3" },
    { loc: "/terms-and-conditions", changefreq: "yearly", priority: "0.3" },
    { loc: "/cookie-policy", changefreq: "yearly", priority: "0.3" },
    { loc: "/gdpr-compliance", changefreq: "yearly", priority: "0.3" }
  ];

  const categories = db.prepare("SELECT slug, created_at FROM categories ORDER BY id ASC").all();
  const products = db
    .prepare("SELECT slug, updated_at FROM products WHERE is_active = 1 ORDER BY id ASC")
    .all();
  const blogs = db
    .prepare("SELECT slug, updated_at FROM blogs WHERE is_published = 1 ORDER BY published_at DESC")
    .all();

  const today = new Date().toISOString().slice(0, 10);
  const urlEntries = [];

  for (const item of staticUrls) {
    urlEntries.push(`  <url>
    <loc>${escapeHtml(baseUrl + item.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`);
  }

  for (const c of categories) {
    urlEntries.push(`  <url>
    <loc>${escapeHtml(`${baseUrl}/shop?category=${encodeURIComponent(c.slug)}`)}</loc>
    <lastmod>${(c.created_at || today).slice(0, 10)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`);
  }

  for (const p of products) {
    urlEntries.push(`  <url>
    <loc>${escapeHtml(`${baseUrl}/product/${p.slug}`)}</loc>
    <lastmod>${(p.updated_at || today).slice(0, 10)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`);
  }

  for (const b of blogs) {
    urlEntries.push(`  <url>
    <loc>${escapeHtml(`${baseUrl}/blog/${b.slug}`)}</loc>
    <lastmod>${(b.updated_at || today).slice(0, 10)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries.join("\n")}
</urlset>`;
}

function buildRobotsTxt() {
  return `User-agent: *
Allow: /
Allow: /shop
Allow: /categories
Allow: /product/
Allow: /blog
Allow: /blog/
Allow: /about
Allow: /contact
Allow: /privacy-policy
Allow: /terms-and-conditions
Allow: /cookie-policy
Allow: /gdpr-compliance

# Do not index private account, auth, checkout, API, or admin pages
Disallow: /api/
Disallow: /admin
Disallow: /admin/
Disallow: /admin/login
Disallow: /login
Disallow: /register
Disallow: /cart
Disallow: /checkout
Disallow: /orders

Sitemap: ${baseUrl}/sitemap.xml
`;
}

module.exports = {
  injectSeoMeta,
  buildSitemapXml,
  buildRobotsTxt
};
