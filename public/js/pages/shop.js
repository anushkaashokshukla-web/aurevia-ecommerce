document.addEventListener("DOMContentLoaded", async () => {
  const { escapeHtml, renderProductCard, bindProductCardActions } = window.Aurevia;

  const form = document.getElementById("shop-filter-form");
  const qInput = document.getElementById("filter-q");
  const catSelect = document.getElementById("filter-category");
  const maxPriceInput = document.getElementById("filter-max-price");
  const sortSelect = document.getElementById("filter-sort");
  const resetBtn = document.getElementById("filter-reset");
  const pillsWrap = document.getElementById("shop-category-pills");
  const countEl = document.getElementById("shop-count");
  const grid = document.getElementById("shop-products-grid");

  const params = new URLSearchParams(window.location.search);
  let categoriesCache = [];

  function renderPills(activeSlug) {
    if (!pillsWrap) return;
    const allBtn = `<button type="button" data-pill="all" class="rounded-full px-4 py-2 text-xs font-semibold transition-all ${
      activeSlug === "all"
        ? "bg-rosegold-400 text-white shadow-sm"
        : "border border-blush-200 bg-white text-plum-800 hover:bg-blush-50"
    }">All Skincare</button>`;

    const catBtns = categoriesCache
      .map(
        (c) => `<button type="button" data-pill="${escapeHtml(c.slug)}" class="rounded-full px-4 py-2 text-xs font-semibold transition-all ${
          activeSlug === c.slug
            ? "bg-rosegold-400 text-white shadow-sm"
            : "border border-blush-200 bg-white text-plum-800 hover:bg-blush-50"
        }">${escapeHtml(c.name)}</button>`
      )
      .join("");

    pillsWrap.innerHTML = allBtn + catBtns;
    pillsWrap.querySelectorAll("[data-pill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        catSelect.value = btn.dataset.pill;
        loadProducts();
      });
    });
  }

  async function loadCategories() {
    try {
      const { categories } = await window.AureviaAPI.get("/api/categories");
      categoriesCache = categories;
      catSelect.innerHTML =
        `<option value="all">All Categories</option>` +
        categories.map((c) => `<option value="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</option>`).join("");

      if (params.get("category")) catSelect.value = params.get("category");
      if (params.get("q")) qInput.value = params.get("q");
      if (params.get("maxPrice")) maxPriceInput.value = params.get("maxPrice");
      if (params.get("sort")) sortSelect.value = params.get("sort");
      renderPills(catSelect.value || "all");
    } catch (_) {}
  }

  async function loadProducts() {
    const query = new URLSearchParams();
    if (qInput.value.trim()) query.set("q", qInput.value.trim());
    if (catSelect.value && catSelect.value !== "all") query.set("category", catSelect.value);
    if (maxPriceInput.value.trim()) query.set("maxPrice", maxPriceInput.value.trim());
    if (sortSelect.value && sortSelect.value !== "featured") query.set("sort", sortSelect.value);

    const urlQuery = query.toString();
    window.history.replaceState(null, "", urlQuery ? `/shop?${urlQuery}` : "/shop");
    renderPills(catSelect.value || "all");

    grid.innerHTML = `
      <div class="h-96 rounded-2xl shimmer-line"></div>
      <div class="h-96 rounded-2xl shimmer-line"></div>
      <div class="h-96 rounded-2xl shimmer-line"></div>
    `;

    try {
      const res = await window.AureviaAPI.get(`/api/products${urlQuery ? `?${urlQuery}` : ""}`);
      countEl.textContent = `Showing ${res.count} skincare product${res.count === 1 ? "" : "s"}`;
      if (!res.products.length) {
        grid.innerHTML = `
          <div class="col-span-full rounded-3xl border border-blush-200 bg-white p-12 text-center">
            <h2 class="font-serif text-3xl font-semibold text-plum-900">No products match your filter</h2>
            <p class="mt-2 text-sm text-plum-700/75">Try clearing your search keyword or adjusting the max price.</p>
          </div>
        `;
        return;
      }
      grid.innerHTML = res.products.map(renderProductCard).join("");
      bindProductCardActions(grid);
    } catch (err) {
      countEl.textContent = "Could not load products.";
      grid.innerHTML = `<p class="col-span-full text-center text-sm text-red-600">${escapeHtml(err.message)}</p>`;
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    loadProducts();
  });
  catSelect.addEventListener("change", loadProducts);
  sortSelect.addEventListener("change", loadProducts);
  resetBtn.addEventListener("click", () => {
    qInput.value = "";
    catSelect.value = "all";
    maxPriceInput.value = "";
    sortSelect.value = "featured";
    loadProducts();
  });

  await loadCategories();
  await loadProducts();
});
