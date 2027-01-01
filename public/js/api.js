/**
 * AUREVIA API Helper
 * Uses credentials: "same-origin" so HTTP-only session cookies are sent securely.
 */
window.AureviaAPI = {
  async request(url, options = {}) {
    const config = {
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      ...options
    };

    if (config.body && typeof config.body === "object") {
      config.body = JSON.stringify(config.body);
    }

    const res = await fetch(url, config);
    const contentType = res.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await res.json()
      : { success: res.ok, message: await res.text() };

    if (!res.ok) {
      const err = new Error(data.message || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    return data;
  },

  get(url) {
    return this.request(url, { method: "GET" });
  },

  post(url, body) {
    return this.request(url, { method: "POST", body });
  },

  put(url, body) {
    return this.request(url, { method: "PUT", body });
  },

  patch(url, body) {
    return this.request(url, { method: "PATCH", body });
  },

  delete(url) {
    return this.request(url, { method: "DELETE" });
  }
};
