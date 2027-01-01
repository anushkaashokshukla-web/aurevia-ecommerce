document.addEventListener("DOMContentLoaded", async () => {
  const { escapeHtml, formatPrice, showToast, refreshSession } = window.Aurevia;
  const container = document.getElementById("cart-content");

  async function loadCart() {
    try {
      const data = await window.AureviaAPI.get("/api/cart");
      if (!data.items.length) {
        container.innerHTML = `
          <div class="rounded-3xl border border-blush-200 bg-white p-12 text-center shadow-soft">
            <img src="/assets/images/av-logo.svg" alt="AUREVIA Logo" class="mx-auto h-14 w-14 opacity-80" />
            <h2 class="mt-4 font-serif text-3xl font-semibold text-plum-900">Your shopping bag is empty</h2>
            <p class="mt-2 text-sm text-plum-700/75">Explore our gentle cleansers, serums, moisturizers, and sunscreens.</p>
            <a href="/shop" class="btn-primary mt-6">Start Shopping</a>
          </div>
        `;
        return;
      }

      const remainingForFree = Math.max(0, data.freeShippingThreshold - data.subtotal);
      container.innerHTML = `
        <div class="grid gap-8 lg:grid-cols-12">
          <div class="space-y-4 lg:col-span-8">
            ${data.items
              .map(
                (item) => `
                <article class="flex flex-col gap-4 rounded-2xl border border-blush-200/70 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:p-5">
                  <a href="/product/${escapeHtml(item.slug)}" class="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-cream-100">
                    <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.image_alt || item.name)}" class="h-full w-full object-cover" />
                  </a>
                  <div class="flex-1 min-w-0">
                    <span class="text-[11px] font-semibold uppercase tracking-wide text-rosegold-500">${escapeHtml(item.category_name)}</span>
                    <a href="/product/${escapeHtml(item.slug)}" class="block font-serif text-xl font-semibold text-plum-900 hover:text-rosegold-500 truncate">${escapeHtml(item.name)}</a>
                    <p class="text-xs text-plum-700/65">${formatPrice(item.price)} each ${item.volume ? `• ${escapeHtml(item.volume)}` : ""}</p>
                  </div>
                  <div class="flex items-center justify-between gap-4 sm:justify-end">
                    <div class="flex items-center rounded-full border border-blush-200 bg-cream-50">
                      <button type="button" data-qty-change="${item.id}" data-qty="${item.quantity - 1}" class="h-8 w-8 font-semibold text-plum-700 hover:text-rosegold-500">−</button>
                      <span class="w-8 text-center text-xs font-semibold text-plum-900">${item.quantity}</span>
                      <button type="button" data-qty-change="${item.id}" data-qty="${item.quantity + 1}" class="h-8 w-8 font-semibold text-plum-700 hover:text-rosegold-500">+</button>
                    </div>
                    <p class="w-20 text-right text-sm font-bold text-plum-900">${formatPrice(item.line_total)}</p>
                    <button type="button" data-remove-item="${item.id}" aria-label="Remove ${escapeHtml(item.name)}" class="rounded-full p-2 text-plum-700/60 hover:bg-red-50 hover:text-red-600">✕</button>
                  </div>
                </article>
              `
              )
              .join("")}
          </div>

          <aside class="lg:col-span-4">
            <div class="sticky top-24 rounded-3xl border border-blush-200/70 bg-white p-6 shadow-soft">
              <h2 class="font-serif text-2xl font-semibold text-plum-900">Order Summary</h2>
              ${
                remainingForFree > 0
                  ? `<p class="mt-3 rounded-xl bg-blush-50 px-3 py-2 text-xs text-rosegold-500">Add <strong>${formatPrice(remainingForFree)}</strong> more for complimentary shipping.</p>`
                  : `<p class="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700">You unlocked complimentary shipping!</p>`
              }
              <dl class="mt-5 space-y-3 border-t border-blush-100 pt-4 text-sm">
                <div class="flex justify-between">
                  <dt class="text-plum-700/75">Subtotal (${data.itemCount} items)</dt>
                  <dd class="font-semibold text-plum-900">${formatPrice(data.subtotal)}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-plum-700/75">Shipping</dt>
                  <dd class="font-semibold text-plum-900">${data.shippingFee === 0 ? "Free" : formatPrice(data.shippingFee)}</dd>
                </div>
                <div class="flex justify-between border-t border-blush-100 pt-3 text-base">
                  <dt class="font-serif font-semibold text-plum-900">Estimated Total</dt>
                  <dd class="font-bold text-plum-900">${formatPrice(data.total)}</dd>
                </div>
              </dl>
              <a href="/checkout" class="btn-primary mt-6 w-full text-center py-3.5">Proceed to Checkout</a>
              <p class="mt-3 text-center text-[11px] text-plum-700/60">Cash on Delivery available at checkout.</p>
            </div>
          </aside>
        </div>
      `;

      container.querySelectorAll("[data-qty-change]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          try {
            await window.AureviaAPI.patch(`/api/cart/${btn.dataset.qtyChange}`, {
              quantity: Number(btn.dataset.qty)
            });
            await refreshSession();
            await loadCart();
          } catch (err) {
            showToast(err.message, "error");
          }
        });
      });

      container.querySelectorAll("[data-remove-item]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          try {
            await window.AureviaAPI.delete(`/api/cart/${btn.dataset.removeItem}`);
            showToast("Item removed from bag.");
            await refreshSession();
            await loadCart();
          } catch (err) {
            showToast(err.message, "error");
          }
        });
      });
    } catch (err) {
      if (err.status === 401) {
        container.innerHTML = `
          <div class="rounded-3xl border border-blush-200 bg-white p-12 text-center shadow-soft">
            <h2 class="font-serif text-3xl font-semibold text-plum-900">Sign in to view your shopping bag</h2>
            <p class="mt-2 text-sm text-plum-700/75">Your cart is safely synced to your AUREVIA account.</p>
            <div class="mt-6 flex justify-center gap-3">
              <a href="/login?redirect=/cart" class="btn-primary">Sign In</a>
              <a href="/register?redirect=/cart" class="btn-secondary">Create Account</a>
            </div>
          </div>
        `;
      } else {
        container.innerHTML = `<p class="text-center text-red-600">${escapeHtml(err.message)}</p>`;
      }
    }
  }

  loadCart();
});
