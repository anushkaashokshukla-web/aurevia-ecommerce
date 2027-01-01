document.addEventListener("DOMContentLoaded", () => {
  const errBox = document.getElementById("auth-error");
  const params = new URLSearchParams(window.location.search);
  const redirectTarget = params.get("redirect");

  function showError(msg) {
    if (!errBox) return;
    errBox.textContent = msg;
    errBox.classList.remove("hidden");
  }

  function safeRedirect(fallback = "/orders") {
    if (redirectTarget && redirectTarget.startsWith("/") && !redirectTarget.startsWith("//")) {
      return redirectTarget;
    }
    return fallback;
  }

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      errBox?.classList.add("hidden");
      const btn = document.getElementById("login-submit");
      btn.disabled = true;
      btn.textContent = "Signing In...";
      try {
        await window.AureviaAPI.post("/api/auth/login", {
          email: loginForm.email.value.trim(),
          password: loginForm.password.value
        });
        window.location.href = safeRedirect("/");
      } catch (err) {
        showError(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = "Sign In";
      }
    });
  }

  const regForm = document.getElementById("register-form");
  if (regForm) {
    regForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      errBox?.classList.add("hidden");
      const btn = document.getElementById("register-submit");
      btn.disabled = true;
      btn.textContent = "Creating Account...";
      try {
        await window.AureviaAPI.post("/api/auth/register", {
          name: regForm.name.value.trim(),
          email: regForm.email.value.trim(),
          contact: regForm.contact.value.trim(),
          address: regForm.address.value.trim(),
          password: regForm.password.value
        });
        window.location.href = safeRedirect("/");
      } catch (err) {
        showError(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = "Create Account";
      }
    });
  }
});
