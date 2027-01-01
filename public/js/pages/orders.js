document.addEventListener("DOMContentLoaded", async () => {
  const { escapeHtml, formatPrice, formatDate, renderProductCard, bindProductCardActions } = window.Aurevia;

  const ordersPanel = document.getElementById("orders-panel");
  const wishlistPanel = document.getElementById("wishlist-panel");
  const tabOrders = document.getElementById("tab-orders");
  const tabWishlist = document.getElementById("tab-wishlist");

  const statusColor = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-emerald-50 text-emerald-700";
      case "Shipped":
        return "bg-blue-50 text-blue-700";
      case "Confirmed":
      case "Processing":
        return "bg-amber-50 text-amber-700";
      case "Cancelled":
        return "bg-red-50 text-red-700";
      default:
        return "bg-blush-100 text-rosegold-500";
    }
  };

  function switchTab(tab) {
    const isOrders = tab === "orders";
    ordersPanel.classList.toggle("hidden", !isOrders);
    wishlistPanel.classList.toggle("hidden", isOrders);
    tabOrders.className = isOrders
      ? "rounded-full bg-rosegold-400 px-5 py-2 text-xs font-semibold text-white"
      : "rounded-full border border-blush-200 bg-white px-5 py-2 text-xs font-semibold text-plum-800 hover:bg-blush-50";
    tabWishlist.className = !isOrders
      ? "rounded-full bg-rosegold-400 px-5 py-2 text-xs font-semibold text-white"
      : "rounded-full border border-blush-200 bg-white px-5 py-2 text-xs font-semibold text-plum-800 hover:bg-blush-50";
  }

  tabOrders.addEventListener("click", () => switchTab("orders"));
  tabWishlist.addEventListener("click", () => switchTab("wishlist"));

  // Load Orders
  try {
    const { orders } = await window.AureviaAPI.get("/api/orders");
    if (!orders.length) {
      ordersPanel.innerHTML = `
        <div class="rounded-3xl border border-blush-200 bg-white p-12 text-center shadow-soft">
          <h2 class="font-serif text-3xl font-semibold text-plum-900">No orders yet</h2>
          <p class="mt-2 text-sm text-plum-700/75">When you place an order, you can track its live status right here.</p>
          <a href="/shop" class="btn-primary mt-6">Explore Skincare</a>
        </div>
      `;
    } else {
      ordersPanel.innerHTML = orders
        .map(
          (o) => `
          <article class="rounded-3xl border border-blush-200/70 bg-white p-6 shadow-soft">
            <div class="flex flex-wrap items-center justify-between gap-4 border-b border-blush-100 pb-4">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wide text-rosegold-500">${escapeHtml(o.order_number)}</p>
                <p class="text-xs text-plum-700/65">Placed on ${formatDate(o.created_at)} • ${escapeHtml(o.payment_method)}</p>
              </div>
              <div class="flex items-center gap-3">
                <span class="rounded-full px-3 py-1 text-xs font-semibold ${statusColor(o.status)}">${escapeHtml(o.status)}</span>
                <span class="text-lg font-bold text-plum-900">${formatPrice(o.total_amount)}</span>
              </div>
            </div>
            <ul class="mt-4 divide-y divide-blush-50">
              ${(o.items || [])
                .map(
                  (i) => `
                  <li class="flex items-center gap-3 py-2.5 text-sm">
                    <img src="${escapeHtml(i.product_image || "/assets/images/products/placeholder.svg")}" alt="${escapeHtml(i.product_name)}" class="h-12 w-12 rounded-xl object-cover bg-cream-100" />
                    <div class="flex-1">
                      <p class="font-semibold text-plum-900">${escapeHtml(i.product_name)}</p>
                      <p class="text-xs text-plum-700/65">Qty: ${i.quantity} × ${formatPrice(i.unit_price)}</p>
                    </div>
                    <span class="font-semibold text-plum-900">${formatPrice(i.line_total)}</span>
                  </li>
                `
                )
                .join("")}
            </ul>
            <p class="mt-3 text-xs text-plum-700/70"><strong>Deliver to:</strong> ${escapeHtml(o.shipping_name)}, ${escapeHtml(o.shipping_address)}, ${escapeHtml(o.city)} ${escapeHtml(o.postal_code)}</p>
          </article>
        `
        )
        .join("");
    }
  } catch (err) {
    ordersPanel.innerHTML = `<p class="text-sm text-red-600">${escapeHtml(err.message)}</p>`;
  }

  // Load Wishlist
  try {
    const { items } = await window.AureviaAPI.get("/api/wishlist");
    if (!items.length) {
      wishlistPanel.innerHTML = `
        <div class="col-span-full rounded-3xl border border-blush-200 bg-white p-12 text-center shadow-soft">
          <h2 class="font-serif text-3xl font-semibold text-plum-900">Your wishlist is empty</h2>
          <p class="mt-2 text-sm text-plum-700/75">Tap the heart icon on any skincare product to save it here.</p>
          <a href="/shop" class="btn-primary mt-6">Browse Products</a>
        </div>
      `;
    } else {
      wishlistPanel.innerHTML = items
        .map((i) => renderProductCard({ ...i, id: i.product_id }))
        .join("");
      bindProductCardActions(wishlistPanel);
    }
  } catch (_) {}
});
