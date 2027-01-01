document.addEventListener("DOMContentLoaded", async () => {
  const { escapeHtml, formatDate, renderProductCard, bindProductCardActions } = window.Aurevia;

  // Categories
  try {
    const { categories } = await window.AureviaAPI.get("/api/categories");
    const catGrid = document.getElementById("home-categories");
    if (catGrid && categories.length) {
      catGrid.innerHTML = categories
        .map(
          (c) => `
          <a href="/shop?category=${encodeURIComponent(c.slug)}" class="group rounded-2xl border border-blush-200/70 bg-white p-3 text-center shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-luxe">
            <div class="aspect-square overflow-hidden rounded-xl bg-cream-100">
              <img src="${escapeHtml(c.image_url)}" alt="${escapeHtml(c.name)} skincare category" loading="lazy" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <h3 class="mt-3 font-serif text-lg font-semibold text-plum-900 group-hover:text-rosegold-500">${escapeHtml(c.name)}</h3>
            <p class="text-[11px] text-plum-700/60">${c.product_count} product${c.product_count === 1 ? "" : "s"}</p>
          </a>
        `
        )
        .join("");
    }
  } catch (_) {}

  // Featured products
  try {
    const { products } = await window.AureviaAPI.get("/api/products?featured=1&limit=6");
    const prodGrid = document.getElementById("home-featured-products");
    if (prodGrid) {
      prodGrid.innerHTML = products.length
        ? products.map(renderProductCard).join("")
        : `<p class="col-span-full text-center text-sm text-plum-700/70">No featured products yet.</p>`;
      bindProductCardActions(prodGrid);
    }
  } catch (_) {}

  // Blogs preview
  try {
    const { blogs } = await window.AureviaAPI.get("/api/blogs");
    const blogGrid = document.getElementById("home-blogs");
    if (blogGrid) {
      blogGrid.innerHTML = blogs
        .slice(0, 3)
        .map(
          (b) => `
          <article class="card-luxe flex flex-col overflow-hidden">
            <a href="/blog/${escapeHtml(b.slug)}" class="block aspect-[16/10] overflow-hidden bg-cream-100">
              <img src="${escapeHtml(b.image_url)}" alt="${escapeHtml(b.image_alt || b.title)}" loading="lazy" class="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
            </a>
            <div class="flex flex-1 flex-col p-6">
              <div class="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-rosegold-500">
                <span>${escapeHtml(b.category)}</span>
                <span class="text-blush-300">•</span>
                <span class="text-plum-700/60">${escapeHtml(b.read_time)}</span>
              </div>
              <a href="/blog/${escapeHtml(b.slug)}" class="mt-2 font-serif text-2xl font-semibold leading-snug text-plum-900 hover:text-rosegold-500">
                ${escapeHtml(b.title)}
              </a>
              <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-plum-700/75">${escapeHtml(b.excerpt)}</p>
              <div class="mt-auto pt-4 flex items-center justify-between text-xs text-plum-700/60">
                <span>${formatDate(b.published_at)}</span>
                <a href="/blog/${escapeHtml(b.slug)}" class="font-semibold text-rosegold-500 hover:underline">Read Guide &rarr;</a>
              </div>
            </div>
          </article>
        `
        )
        .join("");
    }
  } catch (_) {}
});
