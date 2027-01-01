document.addEventListener("DOMContentLoaded", async () => {
  const { escapeHtml } = window.Aurevia;
  const grid = document.getElementById("categories-grid");
  if (!grid) return;

  try {
    const { categories } = await window.AureviaAPI.get("/api/categories");
    grid.innerHTML = categories
      .map(
        (c) => `
        <a href="/shop?category=${encodeURIComponent(c.slug)}" class="card-luxe group flex flex-col overflow-hidden">
          <div class="aspect-[4/3] overflow-hidden bg-cream-100">
            <img src="${escapeHtml(c.image_url)}" alt="${escapeHtml(c.name)} collection by AUREVIA" loading="lazy" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </div>
          <div class="flex flex-1 flex-col p-6">
            <span class="text-[11px] font-semibold uppercase tracking-[0.14em] text-rosegold-500">${c.product_count} Product${c.product_count === 1 ? "" : "s"}</span>
            <h2 class="mt-1 font-serif text-3xl font-semibold text-plum-900 group-hover:text-rosegold-500 transition-colors">${escapeHtml(c.name)}</h2>
            <p class="mt-2 text-sm leading-relaxed text-plum-700/80">${escapeHtml(c.description)}</p>
            <span class="mt-auto pt-5 text-xs font-semibold uppercase tracking-wide text-rosegold-500">Explore ${escapeHtml(c.name)} &rarr;</span>
          </div>
        </a>
      `
      )
      .join("");
  } catch (err) {
    grid.innerHTML = `<p class="col-span-full text-center text-sm text-red-600">${escapeHtml(err.message)}</p>`;
  }
});
