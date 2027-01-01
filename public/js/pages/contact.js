document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("contact-feedback");
  const submitBtn = document.getElementById("contact-submit");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    feedback.classList.add("hidden");
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    try {
      const payload = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        subject: form.subject.value.trim(),
        message: form.message.value.trim()
      };
      const res = await window.AureviaAPI.post("/api/contact", payload);
      feedback.className = "rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800";
      feedback.textContent = res.message;
      feedback.classList.remove("hidden");
      form.reset();
      window.Aurevia.showToast("Message sent to AUREVIA Care!");
    } catch (err) {
      feedback.className = "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700";
      feedback.textContent = err.message;
      feedback.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send Message";
    }
  });
});
