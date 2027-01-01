document.addEventListener("DOMContentLoaded", async () => {
  const { escapeHtml, formatDate } = window.Aurevia;

  // Blog listing page
  const blogGrid = document.getElementById("blog-grid");
  if (blogGrid) {
    try {
      const { blogs } = await window.AureviaAPI.get("/api/blogs");
      blogGrid.innerHTML = blogs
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
              <h2 class="mt-2 font-serif text-2xl font-semibold leading-snug text-plum-900">
                <a href="/blog/${escapeHtml(b.slug)}" class="hover:text-rosegold-500">${escapeHtml(b.title)}</a>
              </h2>
              <p class="mt-2 text-sm leading-relaxed text-plum-700/80">${escapeHtml(b.excerpt)}</p>
              <div class="mt-auto pt-5 flex items-center justify-between text-xs text-plum-700/60">
                <span>${escapeHtml(b.author)}</span>
                <span>${formatDate(b.published_at)}</span>
              </div>
            </div>
          </article>
        `
        )
        .join("");
    } catch (err) {
      blogGrid.innerHTML = `<p class="col-span-full text-center text-sm text-red-600">${escapeHtml(err.message)}</p>`;
    }
    return;
  }

  // Single blog article page
  const articleEl = document.getElementById("blog-article");
  const relatedEl = document.getElementById("related-blogs");
  const crumbEl = document.getElementById("post-crumb");
  if (articleEl) {
    const slug = window.location.pathname.split("/").filter(Boolean).pop();
    try {
      const { blog, related } = await window.AureviaAPI.get(`/api/blogs/${encodeURIComponent(slug)}`);
      if (crumbEl) crumbEl.textContent = blog.title;

      articleEl.innerHTML = `
        <header class="mb-8 text-center">
          <span class="badge-soft">${escapeHtml(blog.category)} • ${escapeHtml(blog.read_time)}</span>
          <h1 class="mt-4 font-serif text-4xl font-semibold leading-tight text-plum-900 sm:text-5xl">${escapeHtml(blog.title)}</h1>
          <p class="mt-3 text-sm text-plum-700/70">By ${escapeHtml(blog.author)} • Published ${formatDate(blog.published_at)}</p>
        </header>
        <div class="mb-8 overflow-hidden rounded-[2rem] border border-blush-200/70 bg-white p-2 shadow-soft">
          <img src="${escapeHtml(blog.image_url)}" alt="${escapeHtml(blog.image_alt || blog.title)}" class="aspect-[16/9] w-full rounded-[1.5rem] object-cover" />
        </div>
        <div class="prose-aurevia rounded-3xl border border-blush-200/70 bg-white p-6 shadow-soft sm:p-10">
          ${blog.content}
        </div>
      `;

      if (relatedEl && related.length) {
        relatedEl.innerHTML = related
          .map(
            (r) => `
            <a href="/blog/${escapeHtml(r.slug)}" class="card-luxe overflow-hidden p-4 block">
              <span class="text-[10px] font-semibold uppercase tracking-wide text-rosegold-500">${escapeHtml(r.category)}</span>
              <h3 class="mt-1 font-serif text-xl font-semibold text-plum-900 hover:text-rosegold-500">${escapeHtml(r.title)}</h3>
              <p class="mt-1 line-clamp-2 text-xs text-plum-700/75">${escapeHtml(r.excerpt)}</p>
            </a>
          `
          )
          .join("");
      }
    } catch (err) {
      articleEl.innerHTML = `<p class="text-center text-red-600">${escapeHtml(err.message)}</p>`;
    }
  }
});
