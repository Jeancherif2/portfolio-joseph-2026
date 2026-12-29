/* =============================================================
   Booking form — Yup validation + Resend via /api/send
   ============================================================= */

(function () {
  const $ = (s, r = document) => r.querySelector(s);

  const form = $("#booking-form");
  if (!form) return;

  // ========= Slip number =========
  const slipNumEl = $("#slip-num");
  if (slipNumEl) slipNumEl.textContent = String(Math.floor(1000 + Math.random() * 8999));

  function pad(n) { return String(n).padStart(2, "0"); }

  // ========= Typewriter title =========
  const titleEl = $("#slip-title .slip-title-main");
  if (titleEl) {
    const text = titleEl.dataset.tw || "";
    titleEl.textContent = "";
    let typed = false;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting && !typed) {
          typed = true;
          form.classList.add("is-enter");
          let i = 0;
          const tick = () => {
            titleEl.textContent = text.slice(0, i);
            i++;
            if (i <= text.length) setTimeout(tick, 60 + Math.random() * 40);
            else titleEl.classList.add("is-typed");
          };
          setTimeout(tick, 300);
          io.disconnect();
        }
      });
    }, { threshold: 0.1 });
    io.observe($("#booking"));
  }

  // ========= Char counter =========
  const msg = $("#f-msg");
  const msgCount = $("#f-msg-c");
  if (msg && msgCount) {
    msg.addEventListener("input", () => { msgCount.textContent = msg.value.length; });
  }

  // ========= Aside clock =========
  const aclock = $("#aside-clock");
  function tickClock() {
    const d = new Date();
    if (aclock) aclock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }
  setInterval(tickClock, 1000); tickClock();

  // ========= Error helpers =========
  function showFieldError(fieldId, message) {
    const input = $(`#${fieldId}`);
    const field = input?.closest("[data-field]");
    if (!field) return;
    field.classList.add("has-error");
    let err = field.querySelector(".field-err");
    if (!err) {
      err = document.createElement("p");
      err.className = "field-err";
      field.appendChild(err);
    }
    err.textContent = message;
    input?.animate([
      { transform: "translateX(0)" }, { transform: "translateX(-6px)" },
      { transform: "translateX(6px)" }, { transform: "translateX(0)" }
    ], { duration: 300, easing: "ease-out" });
  }

  function clearErrors() {
    form.querySelectorAll("[data-field]").forEach(f => {
      f.classList.remove("has-error");
      f.querySelector(".field-err")?.remove();
    });
  }

  // ========= Button state =========
  const recBtn = $("#rec-btn");

  function setBtnState(state) {
    recBtn.classList.remove("is-sending", "is-success", "is-error");
    recBtn.disabled = false;
    if (state === "sending") {
      recBtn.classList.add("is-sending");
      recBtn.disabled = true;
    } else if (state === "success") {
      recBtn.classList.add("is-success");
    } else if (state === "error") {
      recBtn.classList.add("is-error");
    }
  }

  // ========= Submit =========
  const success = $("#slip-success");
  const stName  = $("#st-name");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();
    setBtnState("idle");

    const data = {
      name:    $("#f-name").value,
      email:   $("#f-email").value,
      message: $("#f-msg").value,
      org:     $("#f-org").value,
      when:    $("#f-when").value,
      purpose: form.querySelector("[name=purpose]:checked")?.value || "live",
    };

    // ── Yup validation (lazy — safe if CDN fails) ──
    if (window.yup) {
      const schema = yup.object({
        name:    yup.string().trim().min(2, "Nom trop court").required("Nom requis"),
        email:   yup.string().trim().email("Email invalide").required("Email requis"),
        message: yup.string().trim().min(10, "Message trop court (10 car. min)").required("Message requis"),
      });
      try {
        await schema.validate(data, { abortEarly: false });
      } catch (err) {
        const fieldMap = { name: "f-name", email: "f-email", message: "f-msg" };
        err.inner.forEach(ve => {
          if (fieldMap[ve.path]) showFieldError(fieldMap[ve.path], ve.message);
        });
        return;
      }
    } else {
      // Fallback si Yup CDN non chargé
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!data.name.trim())    { showFieldError("f-name",  "Nom requis");      return; }
      if (!emailRe.test(data.email.trim())) { showFieldError("f-email", "Email invalide"); return; }
      if (!data.message.trim()) { showFieldError("f-msg",   "Message requis");  return; }
    }

    // ── Send ──
    setBtnState("sending");

    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setBtnState("success");
      if (stName) stName.textContent = data.name.trim().split(/\s+/)[0];
      if (success) {
        success.classList.add("is-visible");
        success.setAttribute("aria-hidden", "false");
      }
    } catch (err) {
      console.error("Booking send error:", err);
      setBtnState("error");
      showFieldError("f-msg", "Erreur d'envoi — réessayez ou écrivez directement.");
      // Reset button after 3s so user can retry
      setTimeout(() => setBtnState("idle"), 3000);
    }
  });

  // ========= Reset =========
  $("#st-reset")?.addEventListener("click", () => {
    form.reset();
    clearErrors();
    setBtnState("idle");
    if (msgCount) msgCount.textContent = "0";
    if (success) {
      success.classList.remove("is-visible");
      success.setAttribute("aria-hidden", "true");
    }
  });
})();
