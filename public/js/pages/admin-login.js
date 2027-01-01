document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("admin-login-form");
  const errBox = document.getElementById("admin-auth-error");
  const btn = document.getElementById("admin-login-btn");

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    errBox.classList.add("hidden");
    btn.disabled = true;
    btn.textContent = "Verifying...";

    try {
      await window.AureviaAPI.post("/api/admin/login", {
        email: form.email.value.trim(),
        password: form.password.value
      });
      window.location.href = "/admin";
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove("hidden");
    } finally {
      btn.disabled = false;
      btn.textContent = "Access Dashboard";
    }
  });
});
