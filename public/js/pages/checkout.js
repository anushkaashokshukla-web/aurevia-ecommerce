document.addEventListener("DOMContentLoaded", async () => {
  const { escapeHtml, formatPrice, refreshSession } = window.Aurevia;
  const wrapper = document.getElementById("checkout-wrapper");
  const form = document.getElementById("checkout-form");
  const summary = document.getElementById("checkout-summary");
  const errBox = document.getElementById("checkout-error");
  const placeBtn = document.getElementById("place-order-btn");

  try {
    const me = await window.AureviaAPI.get("/api/auth/me");
    if (me.authenticated && me.user) {
      form.shipping_name.value = me.user.name || "";
      form.shipping_email.value = me.user.email || "";
      form.shipping_contact.value = me.user.contact || "";
      form.shipping_address.value = me.user.address || "";
    }

    const cart = await window.AureviaAPI.get("/api/cart");
    if (!cart.items.length) {
      wrapper.innerHTML = `
        <div class="col-span-full rounded-3xl border border-blush-200 bg-white p-12 text-center shadow-soft">
          <h2 class="font-serif text-3xl font-semibold text-plum-900">Your bag is empty</h2>
          <p class="mt-2 text-sm text-plum-700/75">Add your favorite AUREVIA skincare before checking out.</p>
          <a href="/shop" class="btn-primary mt-6">Browse Shop</a>
        </div>
      `;
      return;
    }

    summary.innerHTML = `
      <h2 class="font-serif text-2xl font-semibold text-plum-900">Order Summary</h2>
      <ul class="mt-4 divide-y divide-blush-100">
        ${cart.items
          .map(
            (i) => `
            <li class="flex items-center gap-3 py-3">
              <img src="${escapeHtml(i.image_url)}" alt="${escapeHtml(i.name)}" class="h-14 w-14 rounded-xl object-cover bg-cream-100" />
              <div class="flex-1 min-w-0">
                <p class="truncate text-sm font-semibold text-plum-900">${escapeHtml(i.name)}</p>
                <p class="text-xs text-plum-700/65">Qty: ${i.quantity}</p>
              </div>
              <span class="text-sm font-semibold text-plum-900">${formatPrice(i.line_total)}</span>
            </li>
          `
          )
          .join("")}
      </ul>
      <dl class="mt-4 space-y-2 border-t border-blush-100 pt-4 text-sm">
        <div class="flex justify-between">
          <dt class="text-plum-700/75">Subtotal</dt>
          <dd class="font-semibold text-plum-900">${formatPrice(cart.subtotal)}</dd>
        </div>
        <div class="flex justify-between">
          <dt class="text-plum-700/75">Shipping</dt>
          <dd class="font-semibold text-plum-900">${cart.shippingFee === 0 ? "Free" : formatPrice(cart.shippingFee)}</dd>
        </div>
        <div class="flex justify-between border-t border-blush-100 pt-3 text-base">
          <dt class="font-serif font-semibold text-plum-900">Total Payable (COD)</dt>
          <dd class="font-bold text-rosegold-500">${formatPrice(cart.total)}</dd>
        </div>
      </dl>
    `;
  } catch (err) {
    summary.innerHTML = `<p class="text-sm text-red-600">${escapeHtml(err.message)}</p>`;
  }

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    errBox.classList.add("hidden");
    placeBtn.disabled = true;
    placeBtn.textContent = "Placing Order...";

    try {
      const res = await window.AureviaAPI.post("/api/orders", {
        shipping_name: form.shipping_name.value.trim(),
        shipping_email: form.shipping_email.value.trim(),
        shipping_contact: form.shipping_contact.value.trim(),
        shipping_address: form.shipping_address.value.trim(),
        city: form.city.value.trim(),
        postal_code: form.postal_code.value.trim(),
        notes: form.notes.value.trim(),
        payment_method: "Cash on Delivery"
      });

      await refreshSession();

      wrapper.innerHTML = `
        <div class="col-span-full mx-auto max-w-xl rounded-[2rem] border border-blush-200 bg-white p-8 text-center shadow-luxe sm:p-12">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blush-100 text-2xl text-rosegold-500">✓</div>
          <span class="badge-soft mt-5">Order Confirmed</span>
          <h2 class="mt-3 font-serif text-4xl font-semibold text-plum-900">Thank You for Your Order!</h2>
          <p class="mt-2 text-sm text-plum-700/80">Your skincare ritual is being prepared with care.</p>
          <div class="mt-6 rounded-2xl border border-blush-100 bg-cream-50 p-4 text-sm space-y-1">
            <p><span class="text-plum-700/70">Order Number:</span> <strong class="text-plum-900">${escapeHtml(res.order.order_number)}</strong></p>
            <p><span class="text-plum-700/70">Total Amount:</span> <strong class="text-rosegold-500">${formatPrice(res.order.total_amount)}</strong></p>
            <p><span class="text-plum-700/70">Payment:</span> <strong>${escapeHtml(res.order.payment_method)}</strong></p>
          </div>
          <div class="mt-7 flex flex-wrap justify-center gap-3">
            <a href="/orders" class="btn-primary">View My Orders</a>
            <a href="/shop" class="btn-secondary">Continue Shopping</a>
          </div>
        </div>
      `;
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove("hidden");
    } finally {
      placeBtn.disabled = false;
      placeBtn.textContent = "Place Order (Cash on Delivery)";
    }
  });
});
