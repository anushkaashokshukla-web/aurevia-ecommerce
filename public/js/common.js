/**
 * AUREVIA Shared UI, Navigation, Footer, Cart Helpers & GDPR Cookie Consent
 */
(function () {
  const state = {
    user: null,
    authenticated: false,
    cartCount: 0,
    wishlistIds: new Set(),
    consent: null
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(value) {
    const num = Number(value || 0);
    return `$${num.toFixed(2)}`;
  }

  function formatDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr.includes("T") ? dateStr : `${dateStr.replace(" ", "T")}Z`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  function showToast(message, type = "success") {
    let container = document.getElementById("aurevia-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "aurevia-toast-container";
      container.className = "fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    const colorClass =
      type === "error"
        ? "border-red-200 bg-red-50 text-red-900"
        : type === "info"
          ? "border-rosegold-200 bg-cream-100 text-plum-800"
          : "border-rosegold-200 bg-white text-plum-900";

    toast.className = `flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-luxe transition-all duration-300 translate-y-2 opacity-0 ${colorClass}`;
    toast.setAttribute("role", "status");
    toast.innerHTML = `
      <span class="h-2 w-2 rounded-full ${type === "error" ? "bg-red-500" : "bg-rosegold-400"} shrink-0"></span>
      <span>${escapeHtml(message)}</span>
    `;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove("translate-y-2", "opacity-0");
    });

    setTimeout(() => {
      toast.classList.add("opacity-0", "translate-y-2");
      setTimeout(() => toast.remove(), 300);
    }, 3400);
  }

  function renderHeader() {
    const headerHost = document.getElementById("site-header");
    if (!headerHost) return;

    const path = window.location.pathname;
    const isActive = (target) => {
      if (target === "/") return path === "/";
      return path === target || path.startsWith(`${target}/`);
    };

    const navLinks = [
      { href: "/", label: "Home" },
      { href: "/shop", label: "Shop" },
      { href: "/categories", label: "Categories" },
      { href: "/blog", label: "Blog" },
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" }
    ];

    headerHost.innerHTML = `
      <div class="bg-blush-100 text-plum-800 text-xs py-2 px-4 text-center border-b border-blush-200/70">
        <span>Complimentary shipping on orders over $50</span>
        <span class="mx-2 text-rosegold-400">•</span>
        <span>Cash on Delivery available on all orders</span>
      </div>
      <header class="sticky top-0 z-40 border-b border-blush-200/60 bg-cream-50/90 backdrop-blur-md">
        <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <!-- Brand Logo -->
          <a href="/" class="flex items-center gap-3 group" aria-label="AUREVIA Home">
            <img src="/assets/images/av-logo.svg" alt="AUREVIA AV Logo" class="h-11 w-11 transition-transform duration-300 group-hover:scale-105" />
            <div class="leading-tight">
              <span class="block font-serif text-2xl font-semibold tracking-[0.18em] text-plum-900">AUREVIA</span>
              <span class="block text-[10px] font-medium tracking-[0.16em] uppercase text-rosegold-500">Your Beauty, Your Confidence</span>
            </div>
          </a>

          <!-- Desktop Nav -->
          <nav class="hidden items-center gap-7 lg:flex" aria-label="Primary Navigation">
            ${navLinks
              .map(
                (l) =>
                  `<a href="${l.href}" class="nav-link ${isActive(l.href) ? "active text-rosegold-500" : ""}">${l.label}</a>`
              )
              .join("")}
          </nav>

          <!-- Actions -->
          <div class="flex items-center gap-2 sm:gap-3">
            <a href="/shop" class="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full text-plum-700 transition-colors hover:bg-blush-100 hover:text-rosegold-500" aria-label="Search Products" title="Search Products">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.7" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7"></circle>
                <path stroke-linecap="round" d="m20 20-3.5-3.5"></path>
              </svg>
            </a>

            <div id="nav-auth-slot" class="hidden sm:flex items-center gap-2">
              <a href="/login" class="btn-ghost text-sm">Sign In</a>
            </div>

            <a href="/cart" class="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-plum-700 transition-colors hover:bg-blush-100 hover:text-rosegold-500" aria-label="Shopping Bag" title="Shopping Bag">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.7" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 8h12l-1 12H7L6 8Z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 8a3 3 0 0 1 6 0"></path>
              </svg>
              <span id="nav-cart-badge" class="hidden absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] items-center justify-center rounded-full bg-rosegold-400 px-1 text-[10px] font-bold text-white">0</span>
            </a>

            <button id="mobile-menu-toggle" type="button" class="inline-flex h-10 w-10 items-center justify-center rounded-full text-plum-800 hover:bg-blush-100 lg:hidden" aria-label="Toggle Menu" aria-expanded="false">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.7" viewBox="0 0 24 24">
                <path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16"></path>
              </svg>
            </button>
          </div>
        </div>

        <!-- Mobile Drawer -->
        <div id="mobile-nav-drawer" class="hidden border-t border-blush-200/70 bg-white lg:hidden">
          <div class="mx-auto max-w-7xl space-y-1 px-4 py-4">
            ${navLinks
              .map(
                (l) =>
                  `<a href="${l.href}" class="block rounded-xl px-4 py-2.5 text-sm font-medium ${
                    isActive(l.href) ? "bg-blush-100 text-rosegold-500" : "text-plum-800 hover:bg-blush-50"
                  }">${l.label}</a>`
              )
              .join("")}
            <div id="mobile-auth-slot" class="mt-3 border-t border-blush-100 pt-3 flex flex-col gap-2">
              <a href="/login" class="btn-secondary w-full text-center">Sign In</a>
              <a href="/register" class="btn-primary w-full text-center">Create Account</a>
            </div>
          </div>
        </div>
      </header>
    `;

    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-nav-drawer");
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", () => {
        const isOpen = !drawer.classList.contains("hidden");
        drawer.classList.toggle("hidden");
        toggleBtn.setAttribute("aria-expanded", String(!isOpen));
      });
    }
  }

  function updateAuthUI() {
    const slot = document.getElementById("nav-auth-slot");
    const mobileSlot = document.getElementById("mobile-auth-slot");
    const badge = document.getElementById("nav-cart-badge");

    if (badge) {
      if (state.cartCount > 0) {
        badge.textContent = String(state.cartCount);
        badge.classList.remove("hidden");
        badge.classList.add("flex");
      } else {
        badge.classList.add("hidden");
        badge.classList.remove("flex");
      }
    }

    if (slot) {
      if (state.authenticated && state.user) {
        const firstName = escapeHtml(state.user.name.split(" ")[0]);
        slot.innerHTML = `
          <a href="/orders" class="btn-ghost text-sm" title="My Orders & Wishlist">Hi, ${firstName}</a>
          <button type="button" id="nav-logout-btn" class="text-xs font-semibold text-rosegold-500 hover:text-rosegold-600 px-2 py-1">Logout</button>
        `;
        document.getElementById("nav-logout-btn")?.addEventListener("click", handleLogout);
      } else {
        slot.innerHTML = `
          <a href="/login" class="btn-ghost text-sm">Sign In</a>
          <a href="/register" class="rounded-full bg-blush-100 px-4 py-2 text-xs font-semibold text-rosegold-500 transition-colors hover:bg-blush-200">Join</a>
        `;
      }
    }

    if (mobileSlot) {
      if (state.authenticated && state.user) {
        mobileSlot.innerHTML = `
          <a href="/orders" class="block rounded-xl px-4 py-2.5 text-sm font-medium text-plum-800 hover:bg-blush-50">My Orders &amp; Wishlist (${escapeHtml(state.user.name)})</a>
          <button type="button" id="mobile-logout-btn" class="btn-secondary w-full text-center">Sign Out</button>
        `;
        document.getElementById("mobile-logout-btn")?.addEventListener("click", handleLogout);
      } else {
        mobileSlot.innerHTML = `
          <a href="/login" class="btn-secondary w-full text-center">Sign In</a>
          <a href="/register" class="btn-primary w-full text-center">Create Account</a>
        `;
      }
    }
  }

  async function handleLogout() {
    try {
      await window.AureviaAPI.post("/api/auth/logout");
      state.user = null;
      state.authenticated = false;
      state.cartCount = 0;
      state.wishlistIds.clear();
      updateAuthUI();
      showToast("You have been signed out.");
      if (["/checkout", "/orders"].includes(window.location.pathname)) {
        window.location.href = "/";
      }
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function refreshSession() {
    try {
      const data = await window.AureviaAPI.get("/api/auth/me");
      state.authenticated = Boolean(data.authenticated);
      state.user = data.user || null;
      state.cartCount = Number(data.cartCount || 0);
      if (state.authenticated) {
        try {
          const wl = await window.AureviaAPI.get("/api/wishlist");
          state.wishlistIds = new Set((wl.items || []).map((i) => i.product_id));
        } catch (_) {
          // ignore
        }
      }
      updateAuthUI();
    } catch (_) {
      // ignore initial check error
    }
  }

  async function addToCart(productId, quantity = 1) {
    if (!state.authenticated) {
      showToast("Please sign in to add items to your bag.", "info");
      setTimeout(() => {
        window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
      }, 850);
      return null;
    }
    try {
      const res = await window.AureviaAPI.post("/api/cart", { product_id: productId, quantity });
      state.cartCount = Number(res.itemCount || 0);
      updateAuthUI();
      showToast(res.message || "Added to bag!");
      return res;
    } catch (err) {
      showToast(err.message, "error");
      return null;
    }
  }

  async function toggleWishlist(productId, buttonEl) {
    if (!state.authenticated) {
      showToast("Please sign in to save items to your wishlist.", "info");
      setTimeout(() => {
        window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
      }, 850);
      return null;
    }
    try {
      const res = await window.AureviaAPI.post("/api/wishlist", { product_id: productId });
      if (res.saved) {
        state.wishlistIds.add(productId);
      } else {
        state.wishlistIds.delete(productId);
      }
      if (buttonEl) {
        buttonEl.classList.toggle("text-rosegold-500", res.saved);
        buttonEl.classList.toggle("bg-blush-100", res.saved);
        const svg = buttonEl.querySelector("svg");
        if (svg) svg.setAttribute("fill", res.saved ? "currentColor" : "none");
      }
      showToast(res.message);
      return res;
    } catch (err) {
      showToast(err.message, "error");
      return null;
    }
  }

  function renderProductCard(product) {
    const saved = state.wishlistIds.has(product.id);
    const hasSale = product.compare_at_price && Number(product.compare_at_price) > Number(product.price);
    const outOfStock = Number(product.stock) <= 0;

    return `
      <article class="card-luxe group flex flex-col overflow-hidden">
        <div class="relative aspect-square overflow-hidden bg-cream-100">
          <a href="/product/${escapeHtml(product.slug)}" class="block h-full w-full">
            <img
              src="${escapeHtml(product.image_url)}"
              alt="${escapeHtml(product.image_alt || product.name)}"
              loading="lazy"
              class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </a>
          <div class="absolute top-3 left-3 flex flex-col gap-1.5">
            ${hasSale ? `<span class="rounded-full bg-rosegold-400 px-2.5 py-1 text-[11px] font-semibold text-white">Save</span>` : ""}
            ${outOfStock ? `<span class="rounded-full bg-plum-800/85 px-2.5 py-1 text-[11px] font-semibold text-white">Out of stock</span>` : ""}
          </div>
          <button
            type="button"
            data-wishlist-btn="${product.id}"
            aria-label="Save ${escapeHtml(product.name)} to wishlist"
            class="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-all hover:bg-blush-100 hover:text-rosegold-500 ${saved ? "text-rosegold-500 bg-blush-100" : "text-plum-700"}"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="${saved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
            </svg>
          </button>
        </div>

        <div class="flex flex-1 flex-col p-5">
          <span class="text-[11px] font-semibold uppercase tracking-[0.14em] text-rosegold-500">${escapeHtml(product.category_name || "Skincare")}</span>
          <a href="/product/${escapeHtml(product.slug)}" class="mt-1.5 font-serif text-xl font-semibold leading-snug text-plum-900 hover:text-rosegold-500 transition-colors">
            ${escapeHtml(product.name)}
          </a>
          <p class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-plum-700/75">${escapeHtml(product.short_description || "")}</p>

          <div class="mt-auto pt-4 flex items-center justify-between gap-2">
            <div class="flex items-baseline gap-2">
              <span class="text-base font-bold text-plum-900">${formatPrice(product.price)}</span>
              ${hasSale ? `<span class="text-xs text-plum-700/50 line-through">${formatPrice(product.compare_at_price)}</span>` : ""}
            </div>
            <button
              type="button"
              data-add-cart="${product.id}"
              ${outOfStock ? "disabled" : ""}
              class="rounded-full bg-blush-100 px-4 py-2 text-xs font-semibold text-rosegold-500 transition-all hover:bg-rosegold-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ${outOfStock ? "Sold Out" : "Add to Bag"}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function bindProductCardActions(root = document) {
    root.querySelectorAll("[data-add-cart]").forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.addCart);
        addToCart(id, 1);
      });
    });

    root.querySelectorAll("[data-wishlist-btn]").forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.wishlistBtn);
        toggleWishlist(id, btn);
      });
    });
  }

  function renderFooter() {
    const footerHost = document.getElementById("site-footer");
    if (!footerHost) return;

    const year = new Date().getFullYear();
    footerHost.innerHTML = `
      <footer class="mt-20 border-t border-blush-200/70 bg-gradient-to-b from-cream-100 to-blush-50">
        <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div class="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <!-- Brand -->
            <div>
              <a href="/" class="flex items-center gap-3">
                <img src="/assets/images/av-logo.svg" alt="AUREVIA AV Logo" class="h-12 w-12" />
                <div>
                  <span class="block font-serif text-2xl font-semibold tracking-[0.16em] text-plum-900">AUREVIA</span>
                  <span class="block text-[10px] uppercase tracking-[0.16em] text-rosegold-500">Your Beauty, Your Confidence.</span>
                </div>
              </a>
              <p class="mt-4 text-sm leading-relaxed text-plum-700/80">
                Thoughtfully formulated skincare designed to nurture your skin barrier and illuminate everyday confidence with gentle botanicals.
              </p>
            </div>

            <!-- Shop -->
            <div>
              <h3 class="font-serif text-lg font-semibold text-plum-900">Shop</h3>
              <ul class="mt-3 space-y-2 text-sm text-plum-700/80">
                <li><a href="/shop?category=face-wash" class="hover:text-rosegold-500">Face Wash</a></li>
                <li><a href="/shop?category=moisturizers" class="hover:text-rosegold-500">Moisturizers</a></li>
                <li><a href="/shop?category=face-serums" class="hover:text-rosegold-500">Face Serums</a></li>
                <li><a href="/shop?category=sunscreens" class="hover:text-rosegold-500">Sunscreens</a></li>
                <li><a href="/shop?category=lip-care" class="hover:text-rosegold-500">Lip Care</a></li>
                <li><a href="/shop?category=body-care" class="hover:text-rosegold-500">Body Care</a></li>
              </ul>
            </div>

            <!-- Explore -->
            <div>
              <h3 class="font-serif text-lg font-semibold text-plum-900">Explore</h3>
              <ul class="mt-3 space-y-2 text-sm text-plum-700/80">
                <li><a href="/about" class="hover:text-rosegold-500">About Us</a></li>
                <li><a href="/blog" class="hover:text-rosegold-500">Skincare Blog</a></li>
                <li><a href="/contact" class="hover:text-rosegold-500">Contact Care Team</a></li>
                <li><a href="/orders" class="hover:text-rosegold-500">My Orders</a></li>
                <li><a href="/cart" class="hover:text-rosegold-500">Shopping Bag</a></li>
                <li><a href="/admin/login" class="hover:text-rosegold-500">Admin Portal</a></li>
              </ul>
            </div>

            <!-- Legal & Privacy -->
            <div>
              <h3 class="font-serif text-lg font-semibold text-plum-900">Legal &amp; Privacy</h3>
              <ul class="mt-3 space-y-2 text-sm text-plum-700/80">
                <li><a href="/privacy-policy" class="hover:text-rosegold-500">Privacy Policy</a></li>
                <li><a href="/terms-and-conditions" class="hover:text-rosegold-500">Terms &amp; Conditions</a></li>
                <li><a href="/cookie-policy" class="hover:text-rosegold-500">Cookie Policy</a></li>
                <li><a href="/gdpr-compliance" class="hover:text-rosegold-500">GDPR Compliance</a></li>
                <li>
                  <button type="button" id="footer-cookie-prefs" class="text-left font-medium text-rosegold-500 hover:underline">
                    Manage Cookie Preferences
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div class="mt-12 flex flex-col items-center justify-between gap-4 border-t border-blush-200/70 pt-6 text-xs text-plum-700/70 sm:flex-row">
            <p>&copy; ${year} AUREVIA Beauty &amp; Skincare. All rights reserved.</p>
            <p>Simulated Cash on Delivery checkout for academic demonstration.</p>
          </div>
        </div>
      </footer>
    `;

    document.getElementById("footer-cookie-prefs")?.addEventListener("click", () => {
      openCookieModal(true);
    });
  }

  /* ---------------- GDPR COOKIE CONSENT ---------------- */
  function applyConsent(consent) {
    state.consent = consent;
    window.AureviaConsent = consent;
    // Optional tracking/analytics scripts MUST ONLY be loaded after explicit consent.
    if (consent && consent.analytics) {
      document.documentElement.dataset.analyticsConsent = "granted";
    } else {
      document.documentElement.dataset.analyticsConsent = "denied";
    }
    if (consent && consent.marketing) {
      document.documentElement.dataset.marketingConsent = "granted";
    } else {
      document.documentElement.dataset.marketingConsent = "denied";
    }
  }

  async function saveConsent({ analytics, marketing, preferences, action }) {
    try {
      const res = await window.AureviaAPI.post("/api/consent", {
        analytics,
        marketing,
        preferences,
        action
      });
      applyConsent(res.consent);
      localStorage.setItem("aurevia_cookie_consent_set", "1");
      document.getElementById("aurevia-cookie-banner")?.remove();
      document.getElementById("aurevia-cookie-modal")?.remove();
      showToast("Your cookie preferences have been saved.");
    } catch (err) {
      showToast(err.message || "Could not save cookie preferences.", "error");
    }
  }

  function openCookieBanner() {
    if (document.getElementById("aurevia-cookie-banner")) return;
    const banner = document.createElement("div");
    banner.id = "aurevia-cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Cookie Consent");
    banner.className =
      "fixed inset-x-0 bottom-0 z-50 border-t border-blush-200 bg-white/95 p-4 shadow-luxe backdrop-blur sm:p-6";
    banner.innerHTML = `
      <div class="mx-auto flex max-w-6xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div class="max-w-2xl">
          <h2 class="font-serif text-xl font-semibold text-plum-900">Your Privacy Matters at AUREVIA</h2>
          <p class="mt-1 text-xs leading-relaxed text-plum-700/80 sm:text-sm">
            We use essential cookies to keep your bag and account secure. Optional analytics, preference, and marketing cookies remain disabled until you consent. Read our <a href="/cookie-policy" class="font-medium text-rosegold-500 underline">Cookie Policy</a>.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button type="button" id="cc-reject-btn" class="rounded-full border border-blush-200 bg-cream-50 px-4 py-2 text-xs font-semibold text-plum-800 hover:bg-blush-50">Reject Non-Essential</button>
          <button type="button" id="cc-custom-btn" class="rounded-full border border-rosegold-300 bg-white px-4 py-2 text-xs font-semibold text-rosegold-500 hover:bg-blush-50">Customize Preferences</button>
          <button type="button" id="cc-accept-btn" class="rounded-full bg-rosegold-400 px-5 py-2 text-xs font-semibold text-white hover:bg-rosegold-500">Accept All</button>
        </div>
      </div>
    `;
    document.body.appendChild(banner);

    document.getElementById("cc-accept-btn")?.addEventListener("click", () =>
      saveConsent({ analytics: true, marketing: true, preferences: true, action: "accept_all" })
    );
    document.getElementById("cc-reject-btn")?.addEventListener("click", () =>
      saveConsent({ analytics: false, marketing: false, preferences: false, action: "reject_non_essential" })
    );
    document.getElementById("cc-custom-btn")?.addEventListener("click", () => openCookieModal(false));
  }

  function openCookieModal() {
    document.getElementById("aurevia-cookie-modal")?.remove();
    const current = state.consent || { analytics: false, marketing: false, preferences: false };

    const modal = document.createElement("div");
    modal.id = "aurevia-cookie-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.className = "fixed inset-0 z-[60] flex items-center justify-center bg-plum-900/45 p-4 backdrop-blur-sm";
    modal.innerHTML = `
      <div class="w-full max-w-lg rounded-3xl border border-blush-200 bg-white p-6 shadow-luxe sm:p-8">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 class="font-serif text-2xl font-semibold text-plum-900">Customize Cookie Preferences</h2>
            <p class="mt-1 text-xs text-plum-700/75">Choose which optional cookies AUREVIA may use. You can change these choices anytime from the footer.</p>
          </div>
          <button type="button" id="cm-close" aria-label="Close" class="rounded-full p-1.5 text-plum-700 hover:bg-blush-100">✕</button>
        </div>

        <div class="mt-5 space-y-3">
          <div class="flex items-center justify-between rounded-2xl border border-blush-100 bg-cream-50 p-4">
            <div>
              <p class="text-sm font-semibold text-plum-900">Strictly Necessary Cookies</p>
              <p class="text-xs text-plum-700/70">Required for login security, cart persistence, and storing consent choices.</p>
            </div>
            <span class="rounded-full bg-blush-100 px-3 py-1 text-[11px] font-semibold text-rosegold-500">Always On</span>
          </div>

          <label class="flex cursor-pointer items-center justify-between rounded-2xl border border-blush-100 bg-white p-4 hover:border-rosegold-200">
            <div class="pr-4">
              <p class="text-sm font-semibold text-plum-900">Preference Cookies</p>
              <p class="text-xs text-plum-700/70">Remember display preferences like saved filters and recently viewed items.</p>
            </div>
            <input id="cm-pref" type="checkbox" class="h-4 w-4 accent-rosegold-400" ${current.preferences ? "checked" : ""} />
          </label>

          <label class="flex cursor-pointer items-center justify-between rounded-2xl border border-blush-100 bg-white p-4 hover:border-rosegold-200">
            <div class="pr-4">
              <p class="text-sm font-semibold text-plum-900">Analytics Cookies</p>
              <p class="text-xs text-plum-700/70">Help us understand anonymous browsing trends to improve our skincare store.</p>
            </div>
            <input id="cm-analytics" type="checkbox" class="h-4 w-4 accent-rosegold-400" ${current.analytics ? "checked" : ""} />
          </label>

          <label class="flex cursor-pointer items-center justify-between rounded-2xl border border-blush-100 bg-white p-4 hover:border-rosegold-200">
            <div class="pr-4">
              <p class="text-sm font-semibold text-plum-900">Marketing Cookies</p>
              <p class="text-xs text-plum-700/70">Used only to show relevant beauty launches and skincare offers.</p>
            </div>
            <input id="cm-marketing" type="checkbox" class="h-4 w-4 accent-rosegold-400" ${current.marketing ? "checked" : ""} />
          </label>
        </div>

        <div class="mt-6 flex flex-wrap justify-end gap-2.5">
          <button type="button" id="cm-reject" class="rounded-full border border-blush-200 px-4 py-2 text-xs font-semibold text-plum-800 hover:bg-blush-50">Reject All</button>
          <button type="button" id="cm-save" class="rounded-full bg-rosegold-400 px-5 py-2 text-xs font-semibold text-white hover:bg-rosegold-500">Save Preferences</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById("cm-close")?.addEventListener("click", () => modal.remove());
    document.getElementById("cm-reject")?.addEventListener("click", () =>
      saveConsent({ analytics: false, marketing: false, preferences: false, action: "reject_non_essential" })
    );
    document.getElementById("cm-save")?.addEventListener("click", () =>
      saveConsent({
        preferences: Boolean(document.getElementById("cm-pref")?.checked),
        analytics: Boolean(document.getElementById("cm-analytics")?.checked),
        marketing: Boolean(document.getElementById("cm-marketing")?.checked),
        action: "custom"
      })
    );
  }

  async function initCookieConsent() {
    try {
      const res = await window.AureviaAPI.get("/api/consent");
      if (res.hasConsent && res.consent) {
        applyConsent(res.consent);
      } else {
        applyConsent({ necessary: true, analytics: false, marketing: false, preferences: false });
        openCookieBanner();
      }
    } catch (_) {
      // fail closed: no optional cookies before consent
      applyConsent({ necessary: true, analytics: false, marketing: false, preferences: false });
    }
  }

  function init() {
    renderHeader();
    renderFooter();
    refreshSession();
    initCookieConsent();
  }

  window.Aurevia = {
    state,
    escapeHtml,
    formatPrice,
    formatDate,
    showToast,
    refreshSession,
    addToCart,
    toggleWishlist,
    renderProductCard,
    bindProductCardActions,
    openCookieModal
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
