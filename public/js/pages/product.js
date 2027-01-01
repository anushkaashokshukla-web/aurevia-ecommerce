document.addEventListener("DOMContentLoaded", async () => {
  const { escapeHtml, formatPrice, addToCart, toggleWishlist, renderProductCard, bindProductCardActions, state } =
    window.Aurevia;

  const container = document.getElementById("product-detail-container");
  const relatedGrid = document.getElementById("related-products-grid");
  const crumbName = document.getElementById("crumb-name");

  const slug = window.location.pathname.split("/").filter(Boolean).pop();
  if (!slug) {
    container.innerHTML = `<p class="col-span-full text-center text-plum-700">Product not found.</p>`;
    return;
  }

  try {
    const { product, related } = await window.AureviaAPI.get(`/api/products/${encodeURIComponent(slug)}`);
    if (crumbName) crumbName.textContent = product.name;

    const hasSale = product.compare_at_price && Number(product.compare_at_price) > Number(product.price);
    const outOfStock = Number(product.stock) <= 0;
    const saved = state.wishlistIds.has(product.id);

    container.innerHTML = `
      <div class="lg:col-span-6">
        <div class="overflow-hidden rounded-[2rem] border border-blush-200/70 bg-white p-3 shadow-soft">
          <img
            src="${escapeHtml(product.image_url)}"
            alt="${escapeHtml(product.image_alt || product.name)}"
            class="aspect-square w-full rounded-[1.5rem] object-cover"
          />
        </div>
      </div>

      <div class="lg:col-span-6 flex flex-col">
        <a href="/shop?category=${encodeURIComponent(product.category_slug)}" class="text-xs font-semibold uppercase tracking-[0.16em] text-rosegold-500 hover:underline">
          ${escapeHtml(product.category_name)}
        </a>
        <h1 class="mt-2 font-serif text-4xl font-semibold leading-tight text-plum-900 sm:text-5xl">
          ${escapeHtml(product.name)}
        </h1>

        <div class="mt-4 flex flex-wrap items-center gap-3">
          <span class="text-3xl font-bold text-plum-900">${formatPrice(product.price)}</span>
          ${hasSale ? `<span class="text-lg text-plum-700/50 line-through">${formatPrice(product.compare_at_price)}</span>` : ""}
          <span class="ml-auto rounded-full px-3 py-1 text-xs font-semibold ${
            outOfStock ? "bg-red-100 text-red-700" : "bg-emerald-50 text-emerald-700"
          }">
            ${outOfStock ? "Out of Stock" : `In Stock (${product.stock} available)`}
          </span>
        </div>

        <p class="mt-5 text-sm leading-7 text-plum-700/90 sm:text-[15px]">
          ${escapeHtml(product.description)}
        </p>

        <div class="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-blush-100 bg-white p-4 text-xs">
          <div>
            <span class="block uppercase tracking-wide text-plum-700/55">Skin Type</span>
            <span class="mt-0.5 block font-semibold text-plum-900">${escapeHtml(product.skin_type || "All Skin Types")}</span>
          </div>
          <div>
            <span class="block uppercase tracking-wide text-plum-700/55">Size / Volume</span>
            <span class="mt-0.5 block font-semibold text-plum-900">${escapeHtml(product.volume || "Standard")}</span>
          </div>
        </div>

        <!-- Quantity & Actions -->
        <div class="mt-6 flex flex-wrap items-center gap-3">
          <div class="flex items-center rounded-full border border-blush-200 bg-white px-2">
            <button type="button" id="qty-dec" class="h-10 w-9 text-lg font-semibold text-plum-700 hover:text-rosegold-500">−</button>
            <input id="detail-qty" type="number" min="1" max="${Math.max(1, product.stock)}" value="1" class="w-12 text-center text-sm font-semibold text-plum-900 outline-none bg-transparent" />
            <button type="button" id="qty-inc" class="h-10 w-9 text-lg font-semibold text-plum-700 hover:text-rosegold-500">+</button>
          </div>
          <button type="button" id="detail-add-cart" ${outOfStock ? "disabled" : ""} class="btn-primary flex-1 py-3.5">
            ${outOfStock ? "Currently Sold Out" : "Add to Shopping Bag"}
          </button>
          <button type="button" id="detail-wishlist-btn" aria-label="Save to Wishlist" class="flex h-12 w-12 items-center justify-center rounded-full border border-blush-200 bg-white transition-colors hover:bg-blush-100 hover:text-rosegold-500 ${saved ? "text-rosegold-500 bg-blush-100" : "text-plum-700"}">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="${saved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
            </svg>
          </button>
        </div>

        <!-- Ingredients & How To Use -->
        <div class="mt-8 space-y-4">
          <div class="rounded-2xl border border-blush-100 bg-white p-5">
            <h2 class="font-serif text-xl font-semibold text-plum-900">Key Ingredients</h2>
            <p class="mt-2 text-xs leading-6 text-plum-700/80">${escapeHtml(product.ingredients || "Crafted with gentle botanicals and skin-loving actives.")}</p>
          </div>
          ${
            product.how_to_use
              ? `<div class="rounded-2xl border border-blush-100 bg-white p-5">
                   <h2 class="font-serif text-xl font-semibold text-plum-900">How to Use</h2>
                   <p class="mt-2 text-xs leading-6 text-plum-700/80">${escapeHtml(product.how_to_use)}</p>
                 </div>`
              : ""
          }
        </div>
      </div>
    `;

    const qtyInput = document.getElementById("detail-qty");
    document.getElementById("qty-dec")?.addEventListener("click", () => {
      qtyInput.value = String(Math.max(1, Number(qtyInput.value || 1) - 1));
    });
    document.getElementById("qty-inc")?.addEventListener("click", () => {
      qtyInput.value = String(Math.min(Math.max(1, product.stock), Number(qtyInput.value || 1) + 1));
    });
    document.getElementById("detail-add-cart")?.addEventListener("click", () => {
      addToCart(product.id, Number(qtyInput.value || 1));
    });
    document.getElementById("detail-wishlist-btn")?.addEventListener("click", function () {
      toggleWishlist(product.id, this);
    });

    if (relatedGrid && related.length) {
      relatedGrid.innerHTML = related.map(renderProductCard).join("");
      bindProductCardActions(relatedGrid);
    }
  } catch (err) {
    container.innerHTML = `
      <div class="col-span-full rounded-3xl border border-blush-200 bg-white p-12 text-center">
        <h1 class="font-serif text-3xl font-semibold text-plum-900">Product Not Found</h1>
        <p class="mt-2 text-sm text-plum-700/75">${escapeHtml(err.message)}</p>
        <a href="/shop" class="btn-primary mt-6">Back to Shop</a>
      </div>
    `;
  }
});
