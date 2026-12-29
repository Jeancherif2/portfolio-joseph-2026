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
    titleEl.textContent = "";
    let typed = false;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting && !typed) {
          typed = true;
          form.classList.add("is-enter");
          let i = 0;
          const tick = () => {
            // Read the text at each step: the language may have been switched since page load.
            const text = titleEl.dataset.tw || "";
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
  // Error text in the current language (locales.js → booking.err*), French fallback if i18next is unavailable.
  function tr(key, fallback) {
    const full = "booking." + key;
    const val = window.i18next ? window.i18next.t(full) : "";
    return val && val !== full ? val : fallback;
  }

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

  // ========= Cloudflare Turnstile =========
  let tsWidgetId = null;

  function resetTurnstile() {
    if (tsWidgetId !== null && window.turnstile) window.turnstile.reset(tsWidgetId);
  }

  async function initTurnstile() {
    try {
      const res = await fetch("/api/turnstile");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { siteKey } = await res.json();
      if (!siteKey) throw new Error("site key manquante");

      window.__onTurnstileLoad = () => {
        tsWidgetId = window.turnstile.render("#f-captcha", {
          sitekey: siteKey,
          theme: "light",
          // Keep the form clean: the badge only shows when Cloudflare needs the visitor to interact.
          appearance: "interaction-only",
          callback: () => {
            const field = $("#f-captcha")?.closest("[data-field]");
            field?.classList.remove("has-error");
            field?.querySelector(".field-err")?.remove();
          },
        });
      };

      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__onTurnstileLoad";
      s.async = true;
      s.defer = true;
      document.head.appendChild(s);
    } catch (err) {
      console.error("Turnstile init error:", err);
    }
  }
  initTurnstile();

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
        name:    yup.string().trim().min(2, tr("errNameShort", "Nom trop court")).required(tr("errNameRequired", "Nom requis")),
        email:   yup.string().trim().email(tr("errEmailInvalid", "Email invalide")).required(tr("errEmailRequired", "Email requis")),
        message: yup.string().trim().min(10, tr("errMsgShort", "Message trop court (10 car. min)")).required(tr("errMsgRequired", "Message requis")),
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
      if (!data.name.trim())    { showFieldError("f-name",  tr("errNameRequired", "Nom requis"));      return; }
      if (!emailRe.test(data.email.trim())) { showFieldError("f-email", tr("errEmailInvalid", "Email invalide")); return; }
      if (!data.message.trim()) { showFieldError("f-msg",   tr("errMsgRequired", "Message requis"));  return; }
    }

    // ── Anti-bot token ──
    const token = tsWidgetId !== null && window.turnstile
      ? window.turnstile.getResponse(tsWidgetId)
      : "";
    if (!token) {
      showFieldError("f-captcha", tr("errCaptcha", "Vérification anti-robot requise — patientez ou rechargez la page."));
      return;
    }
    data.turnstileToken = token;

    // ── Send ──
    setBtnState("sending");

    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      // Tokens are single-use: always get a fresh one for the next attempt.
      resetTurnstile();

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setBtnState("success");
      if (stName) stName.textContent = data.name.trim().split(/\s+/)[0];
      if (success) {
        success.classList.add("is-visible");
        success.setAttribute("aria-hidden", "false");
      }
    } catch (err) {
      console.error("Booking send error:", err);
      if (!(err instanceof Error && /^HTTP /.test(err.message))) resetTurnstile();
      setBtnState("error");
      showFieldError("f-msg", tr("errSend", "Erreur d'envoi — réessayez ou écrivez directement."));
      // Reset button after 3s so user can retry
      setTimeout(() => setBtnState("idle"), 3000);
    }
  });

  // ========= Reset =========
  $("#st-reset")?.addEventListener("click", () => {
    form.reset();
    resetTurnstile();
    clearErrors();
    setBtnState("idle");
    if (msgCount) msgCount.textContent = "0";
    if (success) {
      success.classList.remove("is-visible");
      success.setAttribute("aria-hidden", "true");
    }
  });
})();
