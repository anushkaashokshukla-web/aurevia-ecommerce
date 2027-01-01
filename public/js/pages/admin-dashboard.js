document.addEventListener("DOMContentLoaded", async () => {
  const content = document.getElementById("admin-content");
  const titleEl = document.getElementById("admin-page-title");
  const toastEl = document.getElementById("admin-toast");
  const identityEl = document.getElementById("admin-identity");
  const navButtons = document.querySelectorAll(".admin-nav-btn");

  const productModal = document.getElementById("product-modal");
  const productForm = document.getElementById("admin-product-form");
  const ORDER_STATUSES = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];

  let categoriesCache = [];

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  const money = (v) => `$${Number(v || 0).toFixed(2)}`;
  const fmtDate = (d) => (d ? new Date(d.replace(" ", "T") + "Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");

  function toast(msg, isError = false) {
    toastEl.textContent = msg;
    toastEl.className = `rounded-full border px-4 py-2 text-xs font-semibold shadow-soft ${
      isError ? "border-red-200 bg-red-50 text-red-700" : "border-rosegold-200 bg-white text-rosegold-500"
    }`;
    toastEl.classList.remove("hidden");
    setTimeout(() => toastEl.classList.add("hidden"), 3200);
  }

  async function logout() {
    await window.AureviaAPI.post("/api/admin/logout");
    window.location.href = "/admin/login";
  }
  document.getElementById("admin-logout-btn")?.addEventListener("click", logout);
  document.getElementById("admin-logout-mobile")?.addEventListener("click", logout);

  // Verify session
  try {
    const me = await window.AureviaAPI.get("/api/admin/me");
    identityEl.textContent = `${me.admin.name} (${me.admin.email})`;
  } catch (_) {
    window.location.href = "/admin/login";
    return;
  }

  async function fetchCategories() {
    const res = await window.AureviaAPI.get("/api/admin/categories");
    categoriesCache = res.categories || [];
    const sel = document.getElementById("pm-category");
    if (sel) {
      sel.innerHTML = categoriesCache.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
    }
    return categoriesCache;
  }

  function setActiveNav(section) {
    navButtons.forEach((btn) => {
      const active = btn.dataset.section === section;
      btn.className = active
        ? "admin-nav-btn whitespace-nowrap rounded-xl px-4 py-2.5 text-left text-sm font-semibold bg-blush-100 text-rosegold-500"
        : "admin-nav-btn whitespace-nowrap rounded-xl px-4 py-2.5 text-left text-sm font-medium text-plum-700 hover:bg-blush-50";
    });
  }

  /* ---------------- OVERVIEW ---------------- */
  async function renderOverview() {
    titleEl.textContent = "Dashboard Overview";
    const { stats, recentOrders, lowStockProducts } = await window.AureviaAPI.get("/api/admin/stats");

    content.innerHTML = `
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-2xl border border-blush-200/70 bg-white p-5 shadow-soft">
          <p class="text-xs font-semibold uppercase tracking-wide text-rosegold-500">Total Revenue</p>
          <p class="mt-2 font-serif text-4xl font-bold text-plum-900">${money(stats.totalRevenue)}</p>
        </div>
        <div class="rounded-2xl border border-blush-200/70 bg-white p-5 shadow-soft">
          <p class="text-xs font-semibold uppercase tracking-wide text-rosegold-500">Total Orders</p>
          <p class="mt-2 font-serif text-4xl font-bold text-plum-900">${stats.totalOrders}</p>
        </div>
        <div class="rounded-2xl border border-blush-200/70 bg-white p-5 shadow-soft">
          <p class="text-xs font-semibold uppercase tracking-wide text-rosegold-500">Products</p>
          <p class="mt-2 font-serif text-4xl font-bold text-plum-900">${stats.totalProducts}</p>
        </div>
        <div class="rounded-2xl border border-blush-200/70 bg-white p-5 shadow-soft">
          <p class="text-xs font-semibold uppercase tracking-wide text-rosegold-500">Registered Users</p>
          <p class="mt-2 font-serif text-4xl font-bold text-plum-900">${stats.totalUsers}</p>
        </div>
      </div>

      <div class="grid gap-6 lg:grid-cols-12">
        <div class="rounded-3xl border border-blush-200/70 bg-white p-6 shadow-soft lg:col-span-7">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-serif text-2xl font-semibold text-plum-900">Recent Orders</h2>
            <span class="text-xs text-plum-700/60">${stats.unreadContacts} unread message(s)</span>
          </div>
          ${
            recentOrders.length
              ? `<div class="overflow-x-auto"><table class="w-full text-left text-xs">
                  <thead class="border-b border-blush-100 text-plum-700/60 uppercase"><tr><th class="py-2">Order</th><th class="py-2">Customer</th><th class="py-2">Total</th><th class="py-2">Status</th></tr></thead>
                  <tbody class="divide-y divide-blush-50">
                    ${recentOrders.map((o) => `<tr><td class="py-2.5 font-semibold text-plum-900">${esc(o.order_number)}</td><td class="py-2.5">${esc(o.shipping_name)}</td><td class="py-2.5 font-semibold">${money(o.total_amount)}</td><td class="py-2.5"><span class="rounded-full bg-blush-100 px-2.5 py-0.5 text-[11px] font-semibold text-rosegold-500">${esc(o.status)}</span></td></tr>`).join("")}
                  </tbody>
                </table></div>`
              : `<p class="text-sm text-plum-700/70">No orders placed yet.</p>`
          }
        </div>
        <div class="rounded-3xl border border-blush-200/70 bg-white p-6 shadow-soft lg:col-span-5">
          <h2 class="font-serif text-2xl font-semibold text-plum-900 mb-4">Quick Summary</h2>
          <ul class="space-y-3 text-sm text-plum-700/85">
            <li class="flex justify-between"><span>Product Categories</span><strong class="text-plum-900">${stats.totalCategories}</strong></li>
            <li class="flex justify-between"><span>Published Blog Articles</span><strong class="text-plum-900">${stats.totalBlogs}</strong></li>
            <li class="flex justify-between"><span>Unread Contact Messages</span><strong class="text-rosegold-500">${stats.unreadContacts}</strong></li>
            <li class="flex justify-between"><span>Low Stock Alerts (≤10)</span><strong class="text-plum-900">${lowStockProducts.length}</strong></li>
          </ul>
        </div>
      </div>
    `;
  }

  /* ---------------- PRODUCTS ---------------- */
  function openProductModal(product = null) {
    document.getElementById("product-modal-title").textContent = product ? "Edit Product" : "Add Product";
    document.getElementById("pm-id").value = product ? product.id : "";
    document.getElementById("pm-name").value = product ? product.name : "";
    document.getElementById("pm-category").value = product ? product.category_id : (categoriesCache[0]?.id || "");
    document.getElementById("pm-price").value = product ? product.price : "";
    document.getElementById("pm-compare").value = product?.compare_at_price ?? "";
    document.getElementById("pm-stock").value = product ? product.stock : 25;
    document.getElementById("pm-volume").value = product ? product.volume : "";
    document.getElementById("pm-skin-type").value = product ? product.skin_type : "All Skin Types";
    document.getElementById("pm-image").value = product ? product.image_url : "/assets/images/products/cat-face-serum.jpg";
    document.getElementById("pm-short").value = product ? product.short_description : "";
    document.getElementById("pm-desc").value = product ? product.description : "";
    document.getElementById("pm-ingredients").value = product ? product.ingredients : "";
    document.getElementById("pm-featured").checked = Boolean(product?.is_featured);
    document.getElementById("pm-active").checked = product ? Boolean(product.is_active) : true;
    productModal.classList.remove("hidden");
  }

  document.getElementById("close-product-modal")?.addEventListener("click", () => productModal.classList.add("hidden"));
  document.getElementById("cancel-product-modal")?.addEventListener("click", () => productModal.classList.add("hidden"));

  productForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("pm-id").value;
    const payload = {
      name: document.getElementById("pm-name").value.trim(),
      category_id: Number(document.getElementById("pm-category").value),
      price: Number(document.getElementById("pm-price").value),
      compare_at_price: document.getElementById("pm-compare").value ? Number(document.getElementById("pm-compare").value) : null,
      stock: Number(document.getElementById("pm-stock").value),
      volume: document.getElementById("pm-volume").value.trim(),
      skin_type: document.getElementById("pm-skin-type").value.trim(),
      image_url: document.getElementById("pm-image").value.trim(),
      short_description: document.getElementById("pm-short").value.trim(),
      description: document.getElementById("pm-desc").value.trim(),
      ingredients: document.getElementById("pm-ingredients").value.trim(),
      is_featured: document.getElementById("pm-featured").checked,
      is_active: document.getElementById("pm-active").checked
    };
    try {
      if (id) {
        await window.AureviaAPI.put(`/api/admin/products/${id}`, payload);
        toast("Product updated.");
      } else {
        await window.AureviaAPI.post("/api/admin/products", payload);
        toast("Product added.");
      }
      productModal.classList.add("hidden");
      renderProducts();
    } catch (err) {
      toast(err.message, true);
    }
  });

  async function renderProducts() {
    titleEl.textContent = "Manage Products";
    await fetchCategories();
    const { products } = await window.AureviaAPI.get("/api/admin/products");

    content.innerHTML = `
      <div class="flex justify-end">
        <button type="button" id="btn-new-product" class="btn-primary">+ Add Product</button>
      </div>
      <div class="overflow-x-auto rounded-3xl border border-blush-200/70 bg-white shadow-soft">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-blush-100 bg-cream-50 text-plum-700/70 uppercase">
            <tr><th class="p-4">Product</th><th class="p-4">Category</th><th class="p-4">Price</th><th class="p-4">Stock</th><th class="p-4">Actions</th></tr>
          </thead>
          <tbody class="divide-y divide-blush-50">
            ${products
              .map(
                (p) => `
                <tr>
                  <td class="p-4">
                    <div class="flex items-center gap-3">
                      <img src="${esc(p.image_url)}" alt="${esc(p.name)}" class="h-11 w-11 rounded-xl object-cover bg-cream-100" />
                      <div>
                        <p class="font-semibold text-plum-900">${esc(p.name)}</p>
                        <p class="text-[11px] text-plum-700/60">${p.is_featured ? "Featured" : "Standard"} • ${p.is_active ? "Active" : "Hidden"}</p>
                      </div>
                    </div>
                  </td>
                  <td class="p-4">${esc(p.category_name)}</td>
                  <td class="p-4 font-semibold">${money(p.price)}</td>
                  <td class="p-4"><span class="rounded-full px-2.5 py-0.5 font-semibold ${p.stock <= 5 ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}">${p.stock}</span></td>
                  <td class="p-4 space-x-2 whitespace-nowrap">
                    <button type="button" data-edit-prod="${p.id}" class="font-semibold text-rosegold-500 hover:underline">Edit</button>
                    <button type="button" data-del-prod="${p.id}" class="font-semibold text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("btn-new-product")?.addEventListener("click", () => openProductModal(null));
    content.querySelectorAll("[data-edit-prod]").forEach((b) =>
      b.addEventListener("click", () => {
        const prod = products.find((x) => x.id === Number(b.dataset.editProd));
        if (prod) openProductModal(prod);
      })
    );
    content.querySelectorAll("[data-del-prod]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("Delete this product?")) return;
        try {
          await window.AureviaAPI.delete(`/api/admin/products/${b.dataset.delProd}`);
          toast("Product deleted.");
          renderProducts();
        } catch (err) {
          toast(err.message, true);
        }
      })
    );
  }

  /* ---------------- CATEGORIES ---------------- */
  async function renderCategories() {
    titleEl.textContent = "Manage Categories";
    const categories = await fetchCategories();
    content.innerHTML = `
      <form id="admin-cat-form" class="grid gap-3 rounded-3xl border border-blush-200/70 bg-white p-5 shadow-soft sm:grid-cols-12 sm:items-end">
        <div class="sm:col-span-4">
          <label class="mb-1 block text-xs font-semibold uppercase text-plum-700">New Category Name</label>
          <input name="name" required class="input-luxe" placeholder="e.g. Eye Care" />
        </div>
        <div class="sm:col-span-6">
          <label class="mb-1 block text-xs font-semibold uppercase text-plum-700">Description</label>
          <input name="description" class="input-luxe" placeholder="Short description of this skincare line" />
        </div>
        <div class="sm:col-span-2">
          <button type="submit" class="btn-primary w-full">Add</button>
        </div>
      </form>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        ${categories
          .map(
            (c) => `
            <div class="rounded-2xl border border-blush-200/70 bg-white p-5 shadow-soft flex flex-col">
              <div class="flex items-start justify-between gap-2">
                <h3 class="font-serif text-2xl font-semibold text-plum-900">${esc(c.name)}</h3>
                <span class="badge-soft">${c.product_count} items</span>
              </div>
              <p class="mt-2 text-xs text-plum-700/75 flex-1">${esc(c.description)}</p>
              <button type="button" data-del-cat="${c.id}" class="mt-4 self-start text-xs font-semibold text-red-600 hover:underline">Delete Category</button>
            </div>
          `
          )
          .join("")}
      </div>
    `;
    document.getElementById("admin-cat-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await window.AureviaAPI.post("/api/admin/categories", {
          name: e.target.name.value.trim(),
          description: e.target.description.value.trim()
        });
        toast("Category added.");
        renderCategories();
      } catch (err) {
        toast(err.message, true);
      }
    });
    content.querySelectorAll("[data-del-cat]").forEach((b) =>
      b.addEventListener("click", async () => {
        try {
          await window.AureviaAPI.delete(`/api/admin/categories/${b.dataset.delCat}`);
          toast("Category deleted.");
          renderCategories();
        } catch (err) {
          toast(err.message, true);
        }
      })
    );
  }

  /* ---------------- ORDERS ---------------- */
  async function renderOrders() {
    titleEl.textContent = "Manage Orders";
    const { orders } = await window.AureviaAPI.get("/api/admin/orders");
    content.innerHTML = orders.length
      ? `<div class="space-y-4">
          ${orders
            .map(
              (o) => `
              <div class="rounded-3xl border border-blush-200/70 bg-white p-5 shadow-soft">
                <div class="flex flex-wrap items-center justify-between gap-3 border-b border-blush-100 pb-3">
                  <div>
                    <p class="text-sm font-bold text-plum-900">${esc(o.order_number)} • ${esc(o.shipping_name)}</p>
                    <p class="text-xs text-plum-700/65">${esc(o.shipping_email)} • ${esc(o.shipping_contact)} • ${fmtDate(o.created_at)}</p>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="font-bold text-plum-900">${money(o.total_amount)}</span>
                    <select data-order-status="${o.id}" class="rounded-full border border-blush-200 bg-cream-50 px-3 py-1.5 text-xs font-semibold text-plum-800 outline-none">
                      ${ORDER_STATUSES.map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}
                    </select>
                  </div>
                </div>
                <p class="mt-2 text-xs text-plum-700/80"><strong>Items:</strong> ${(o.items || []).map((i) => `${esc(i.product_name)} ×${i.quantity}`).join(", ")}</p>
                <p class="mt-1 text-xs text-plum-700/65"><strong>Address:</strong> ${esc(o.shipping_address)}, ${esc(o.city)} ${esc(o.postal_code)}</p>
              </div>
            `
            )
            .join("")}
        </div>`
      : `<div class="rounded-3xl border border-blush-200 bg-white p-10 text-center text-sm text-plum-700/70">No orders placed yet.</div>`;

    content.querySelectorAll("[data-order-status]").forEach((sel) =>
      sel.addEventListener("change", async () => {
        try {
          await window.AureviaAPI.patch(`/api/admin/orders/${sel.dataset.orderStatus}/status`, {
            status: sel.value
          });
          toast(`Order updated to ${sel.value}.`);
        } catch (err) {
          toast(err.message, true);
        }
      })
    );
  }

  /* ---------------- CUSTOMERS ---------------- */
  async function renderCustomers() {
    titleEl.textContent = "Registered Customers";
    const { customers } = await window.AureviaAPI.get("/api/admin/customers");
    content.innerHTML = `
      <div class="overflow-x-auto rounded-3xl border border-blush-200/70 bg-white shadow-soft">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-blush-100 bg-cream-50 uppercase text-plum-700/70">
            <tr><th class="p-4">Name</th><th class="p-4">Email</th><th class="p-4">Contact</th><th class="p-4">Orders</th><th class="p-4">Spent</th><th class="p-4">Action</th></tr>
          </thead>
          <tbody class="divide-y divide-blush-50">
            ${
              customers.length
                ? customers
                    .map(
                      (u) => `<tr>
                        <td class="p-4 font-semibold text-plum-900">${esc(u.name)}</td>
                        <td class="p-4">${esc(u.email)}</td>
                        <td class="p-4">${esc(u.contact)}</td>
                        <td class="p-4">${u.order_count}</td>
                        <td class="p-4 font-semibold">${money(u.total_spent)}</td>
                        <td class="p-4"><button type="button" data-del-user="${u.id}" class="font-semibold text-red-600 hover:underline">Remove</button></td>
                      </tr>`
                    )
                    .join("")
                : `<tr><td colspan="6" class="p-8 text-center text-plum-700/60">No registered customers yet.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    `;
    content.querySelectorAll("[data-del-user]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("Delete this customer account?")) return;
        try {
          await window.AureviaAPI.delete(`/api/admin/customers/${b.dataset.delUser}`);
          toast("Customer removed.");
          renderCustomers();
        } catch (err) {
          toast(err.message, true);
        }
      })
    );
  }

  /* ---------------- BLOGS ---------------- */
  async function renderBlogs() {
    titleEl.textContent = "Manage Blog Posts";
    const { blogs } = await window.AureviaAPI.get("/api/admin/blogs");
    content.innerHTML = `
      <form id="admin-blog-form" class="grid gap-3 rounded-3xl border border-blush-200/70 bg-white p-6 shadow-soft sm:grid-cols-2">
        <h2 class="sm:col-span-2 font-serif text-2xl font-semibold text-plum-900">Publish New Article</h2>
        <input name="title" required placeholder="Article Title" class="input-luxe" />
        <input name="category" placeholder="Category (e.g. Skincare Guide)" class="input-luxe" />
        <input name="excerpt" required placeholder="Short SEO Excerpt" class="input-luxe sm:col-span-2" />
        <textarea name="content" rows="4" required placeholder="Article HTML/text content..." class="input-luxe sm:col-span-2"></textarea>
        <div class="sm:col-span-2 flex justify-end"><button type="submit" class="btn-primary">Publish Post</button></div>
      </form>
      <div class="space-y-3">
        ${blogs
          .map(
            (b) => `
            <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blush-200/70 bg-white p-4 shadow-soft">
              <div>
                <a href="/blog/${esc(b.slug)}" target="_blank" class="font-serif text-xl font-semibold text-plum-900 hover:text-rosegold-500">${esc(b.title)}</a>
                <p class="text-xs text-plum-700/65">${esc(b.category)} • ${fmtDate(b.published_at)}</p>
              </div>
              <button type="button" data-del-blog="${b.id}" class="text-xs font-semibold text-red-600 hover:underline">Delete</button>
            </div>
          `
          )
          .join("")}
      </div>
    `;
    document.getElementById("admin-blog-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await window.AureviaAPI.post("/api/admin/blogs", {
          title: e.target.title.value.trim(),
          category: e.target.category.value.trim() || "Skincare Guide",
          excerpt: e.target.excerpt.value.trim(),
          content: e.target.content.value.trim()
        });
        toast("Blog post published.");
        renderBlogs();
      } catch (err) {
        toast(err.message, true);
      }
    });
    content.querySelectorAll("[data-del-blog]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("Delete this blog post?")) return;
        try {
          await window.AureviaAPI.delete(`/api/admin/blogs/${b.dataset.delBlog}`);
          toast("Blog deleted.");
          renderBlogs();
        } catch (err) {
          toast(err.message, true);
        }
      })
    );
  }

  /* ---------------- CONTACTS ---------------- */
  async function renderContacts() {
    titleEl.textContent = "Contact Messages";
    const { contacts } = await window.AureviaAPI.get("/api/admin/contacts");
    content.innerHTML = contacts.length
      ? `<div class="space-y-4">
          ${contacts
            .map(
              (m) => `
              <article class="rounded-3xl border border-blush-200/70 bg-white p-5 shadow-soft">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p class="font-semibold text-plum-900">${esc(m.subject)}</p>
                    <p class="text-xs text-plum-700/65">${esc(m.name)} (${esc(m.email)}) • ${fmtDate(m.created_at)}</p>
                  </div>
                  <div class="flex items-center gap-2">
                    <select data-msg-status="${m.id}" class="rounded-full border border-blush-200 bg-cream-50 px-3 py-1 text-xs font-semibold">
                      ${["New", "Reviewed", "Resolved"].map((s) => `<option value="${s}" ${m.status === s ? "selected" : ""}>${s}</option>`).join("")}
                    </select>
                    <button type="button" data-del-msg="${m.id}" class="text-xs font-semibold text-red-600 hover:underline">Delete</button>
                  </div>
                </div>
                <p class="mt-3 text-sm leading-relaxed text-plum-700/90">${esc(m.message)}</p>
              </article>
            `
            )
            .join("")}
        </div>`
      : `<div class="rounded-3xl border border-blush-200 bg-white p-10 text-center text-sm text-plum-700/70">No contact messages yet.</div>`;

    content.querySelectorAll("[data-msg-status]").forEach((s) =>
      s.addEventListener("change", async () => {
        await window.AureviaAPI.patch(`/api/admin/contacts/${s.dataset.msgStatus}/status`, { status: s.value });
        toast("Message status updated.");
      })
    );
    content.querySelectorAll("[data-del-msg]").forEach((b) =>
      b.addEventListener("click", async () => {
        await window.AureviaAPI.delete(`/api/admin/contacts/${b.dataset.delMsg}`);
        toast("Message deleted.");
        renderContacts();
      })
    );
  }

  const handlers = {
    overview: renderOverview,
    products: renderProducts,
    categories: renderCategories,
    orders: renderOrders,
    customers: renderCustomers,
    blogs: renderBlogs,
    contacts: renderContacts
  };

  navButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      const sec = btn.dataset.section;
      setActiveNav(sec);
      handlers[sec]?.();
    })
  );

  renderOverview();
});
