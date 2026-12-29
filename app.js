/* =============================================================
   Sarenhes — app logic
   Language switcher, HUD updates, scroll handling, work carousel,
   variant switcher, Tweaks edit mode.
   ============================================================= */

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // ========= LENIS SMOOTH SCROLL =========
  let lenis = null;
  if (window.Lenis && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo out
      smoothWheel: true,
      smoothTouch: false,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });
    function rafTick(time) { lenis.raf(time); requestAnimationFrame(rafTick); }
    requestAnimationFrame(rafTick);
    // Intercept anchor link clicks so Lenis handles the scroll smoothly
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute("href");
      if (href.length < 2) return;
      const el = document.querySelector(href);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -20, duration: 1.4 });
    });
  }

  const defaults = window.TWEAK_DEFAULTS || {};
  const state = {
    lang: defaults.lang || "fr",
    variant: defaults.variant || "tree",
    accent: defaults.accent || "#c67b3a",
    intensity: defaults.intensity ?? 70,
    grain: defaults.grain ?? 45,
  };

  // ========= i18NEXT INIT =========
  const _loc = window.LOCALES || {};
  i18next.init({
    lng: state.lang,
    fallbackLng: "fr",
    resources: _loc,
  });
  function t(key) { return i18next.t(key); }

  // ========= SPLIT TEXT =========
  $$("[data-split]").forEach(el => {
    const text = el.getAttribute("data-split") || el.textContent;
    el.textContent = "";
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "split-char" + (ch === " " ? " sp" : "");
      s.textContent = ch === " " ? "\u00A0" : ch;
      s.style.animationDelay = (0.3 + i * 0.07) + "s";
      el.appendChild(s);
    });
  });

  // ========= MORPHING WORD (cycles through meanings of Sarenhes) =========
  const morphEl = $("#morph-word");
  if (morphEl) {
    const words = ["arbre", "tree", "la cime", "the crown", "racine", "root", "son", "voix", "voice", "rythme"];
    let idx = 0;
    async function typeOut(text) {
      // erase
      const cur = morphEl.textContent;
      for (let i = cur.length; i >= 0; i--) {
        morphEl.textContent = cur.slice(0, i);
        await sleep(25);
      }
      // type
      for (let i = 0; i <= text.length; i++) {
        morphEl.textContent = text.slice(0, i);
        await sleep(55);
      }
    }
    function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
    async function loop() {
      while (true) {
        await sleep(1800);
        idx = (idx + 1) % words.length;
        await typeOut(words[idx]);
      }
    }
    loop();
  }

  // ========= LANGUAGE =========
  let _ready = false;
  function applyLang(lang) {
    state.lang = lang;
    i18next.changeLanguage(lang);
    // Keep the declared page language and the tab title in step with the chosen language
    document.documentElement.lang = lang;
    const pageTitle = t("hero.pageTitle");
    if (pageTitle && pageTitle !== "hero.pageTitle") document.title = pageTitle;
    $$(".lang-switch button").forEach(b => b.classList.toggle("is-active", b.dataset.lang === lang));
    $$("[data-i18n]").forEach(el => {
      const raw = el.dataset.i18n;
      const attrMatch = raw.match(/^\[([^\]]+)\](.+)$/);
      if (attrMatch) {
        const val = t(attrMatch[2]);
        if (val && val !== attrMatch[2]) el.setAttribute(attrMatch[1], val);
      } else {
        const val = t(raw);
        if (val && val !== raw) el.innerHTML = val;
      }
    });
    // Re-trigger typewriter if the booking section was already typed
    const twEl = document.querySelector("#slip-title .slip-title-main");
    if (twEl && twEl.classList.contains("is-typed")) {
      const text = twEl.dataset.tw || "";
      twEl.textContent = "";
      twEl.classList.remove("is-typed");
      let i = 0;
      const tick = () => {
        twEl.textContent = text.slice(0, i++);
        if (i <= text.length) setTimeout(tick, 60 + Math.random() * 40);
        else twEl.classList.add("is-typed");
      };
      setTimeout(tick, 100);
    }
    if (_ready) {
      loadTrack();
      renderGallery();
    }
  }
  $$(".lang-switch button").forEach(b => b.addEventListener("click", () => applyLang(b.dataset.lang)));
  applyLang(state.lang);

  // ========= VARIANT =========
  let userPickedVariant = false; // once user clicks a variant button, stop auto-switching
  function applyVariant(v, fromUser = false) {
    state.variant = v;
    if (fromUser) userPickedVariant = true;
    $$(".variant-switch button").forEach(b => b.classList.toggle("is-active", b.dataset.variant === v));
    const mn = $("#model-name");
    if (mn) mn.textContent = { tree: "SARENHES", drum: "POWER", wampum: "POWER", name: "POWER" }[v] || "—";
    if (window.__scene) window.__scene.setVariant(v);
    const twv = $("#tw-variant"); if (twv) twv.value = v;
  }
  $$(".variant-switch button").forEach(b => b.addEventListener("click", () => applyVariant(b.dataset.variant, true)));

  // ========= ACCENT =========
  function applyAccent(hex) {
    state.accent = hex;
    document.documentElement.style.setProperty("--ocre", hex);
    if (window.__scene) window.__scene.setAccent(hex);
    const twa = $("#tw-accent"); if (twa) twa.value = hex;
  }

  // ========= INTENSITY =========
  function applyIntensity(v) {
    state.intensity = v;
    if (window.__scene) window.__scene.setIntensity(v / 100);
    const ti = $("#tw-intensity"); if (ti) ti.value = v;
  }

  // ========= GRAIN =========
  function applyGrain(v) {
    state.grain = v;
    const el = document.querySelector(".grain");
    if (el) el.style.opacity = (v / 100).toString();
    const tg = $("#tw-grain"); if (tg) tg.value = v;
  }

  // apply defaults (once the scene is ready)
  function tryApplyDefaults() {
    if (!window.__scene) { setTimeout(tryApplyDefaults, 50); return; }
    applyAccent(state.accent);
    applyIntensity(state.intensity);
    applyVariant(state.variant);
    applyGrain(state.grain);
  }
  tryApplyDefaults();

  // ========= HUD =========
  const clockEl = $("#clock");
  function tickClock() {
    const d = new Date();
    const h = String(d.getHours()).padStart(2, "0");
    const m = String(d.getMinutes()).padStart(2, "0");
    const s = String(d.getSeconds()).padStart(2, "0");
    if (clockEl) clockEl.textContent = `${h}:${m}:${s}`;
  }
  setInterval(tickClock, 1000); tickClock();

  // ========= SCROLL =========
  const rail = $("#rail-fill");
  const scrollPctEl = $("#scroll-pct");
  const sectionIdxEl = $("#section-idx");
  const sections = $$("section[data-screen-label]");
  const total = sections.length;

  function onScroll() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? window.scrollY / h : 0;
    if (rail) rail.style.width = (pct * 100).toFixed(1) + "%";
    if (scrollPctEl) scrollPctEl.textContent = String(Math.round(pct * 99)).padStart(2, "0");

    // active section
    let activeIdx = 0;
    for (let i = 0; i < sections.length; i++) {
      const rect = sections[i].getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.4) activeIdx = i;
    }
    if (sectionIdxEl) sectionIdxEl.textContent = `${String(activeIdx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

    // section-driven variant change (disabled once user manually picks)
    if (!userPickedVariant) {
      const activeScene = sections[activeIdx]?.dataset.scene;
      if (activeScene && activeScene !== state.variant && ["tree","drum","wampum","name"].includes(activeScene)) {
        applyVariant(activeScene);
      }
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ========= MP3 PLAYER =========
  const TRACKS = [
    { title: "Wendigo Hunt", descKey: "tracks.t1_desc", tagsKey: "tracks.t1_tags", duration: "2:19", key: "D min", art: "assets/web/artwork-wendigo.webp", audio: "assets/Wendigo_Tease.wav", spotify: "https://open.spotify.com/intl-fr/artist/4g7QLxX095oFoEkc88tpW1", apple: "https://music.apple.com/ca/artist/joseph-sarenhes/1521718003", amazon: "https://music.amazon.ca/artists/B08C6X9D87?ref=dm_sh_EYcQm7svQt5FA6qEbZJf023lg", soundcloud: "https://soundcloud.com/joseph-sarenhes" },
  ];

  let mp3Idx = 0;
  let mp3Playing = false;
  let mp3Progress = 0;

  const audioEl = new Audio();
  audioEl.preload = "none";

  const waveCanvas = $("#wave-canvas");
  const waveProgress = $("#wave-progress");
  const waveformEl = $("#waveform");
  const tcPlay = $("#tc-play");
  const tcPrev = $("#tc-prev");
  const tcNext = $("#tc-next");
  const vinyl = $("#vinyl");
  const ttArm = $("#tt-arm");
  const vinylArt = $("#vinyl-art-img");
  const queueEl = $("#mp3-queue");
  const mp3Counter = $("#mp3-counter");

  // draw waveform (static bars, seeded per-track)
  function drawWaveform(seed) {
    if (!waveCanvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = waveCanvas.clientWidth;
    const h = waveCanvas.clientHeight;
    waveCanvas.width = w * dpr;
    waveCanvas.height = h * dpr;
    const ctx = waveCanvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    const barW = 3, gap = 2;
    const count = Math.floor(w / (barW + gap));
    // seeded prng
    let s = seed * 9301 + 49297;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    ctx.fillStyle = "rgba(244,241,234,0.32)";
    for (let i = 0; i < count; i++) {
      const base = 0.18 + Math.abs(Math.sin(i * 0.18 + seed)) * 0.5;
      const jitter = rnd() * 0.4;
      const amp = Math.min(0.98, base + jitter);
      const barH = amp * h * 0.9;
      ctx.fillRect(i * (barW + gap), (h - barH) / 2, barW, barH);
    }
  }

  function durToSec(s) {
    const [m, sec] = s.split(":").map(Number);
    return m * 60 + sec;
  }
  function fmtTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function renderQueue() {
    if (!queueEl) return;
    queueEl.innerHTML = TRACKS.map((trk, i) => `
      <li data-q="${i}" class="${i === mp3Idx ? "is-current" : ""}">
        <span class="q-n">${String(i + 1).padStart(2, "0")}</span>
        <span class="q-t">${trk.title}</span>
        <span class="q-d">${trk.duration}</span>
        <span class="q-eq"><span></span><span></span><span></span><span></span></span>
      </li>
    `).join("");
    queueEl.querySelectorAll("li").forEach(li => {
      li.addEventListener("click", () => {
        mp3Idx = +li.dataset.q;
        mp3Progress = 0;
        loadTrack();
        play();
      });
    });
  }

  function loadTrack() {
    const trk = TRACKS[mp3Idx];
    if (!trk) return;
    const trackWord = t("player.trackWord");
    $("#track-title").textContent = trk.title;
    $("#track-desc").textContent  = t(trk.descKey);
    $("#track-index").textContent = `${trackWord} ${String(mp3Idx + 1).padStart(2, "0")} / ${String(TRACKS.length).padStart(2, "0")}`;
    if (mp3Counter) mp3Counter.textContent = `${String(mp3Idx + 1).padStart(2, "0")} / ${String(TRACKS.length).padStart(2, "0")}`;
    $("#time-dur").textContent = trk.duration;
    $("#time-cur").textContent = "0:00";
    if (vinylArt) vinylArt.src = trk.art;
    $("#lnk-spotify").href = trk.spotify;
    $("#lnk-apple").href = trk.apple;
    $("#lnk-amazon").href = trk.amazon;
    $("#lnk-soundcloud").href = trk.soundcloud;
    if (trk.audio) { audioEl.src = trk.audio; audioEl.load(); }
    drawWaveform(mp3Idx + 1);
    renderQueue();
    if (waveProgress) waveProgress.style.width = "0%";
    mp3Progress = 0;
  }

  function setPlayUI(on) {
    tcPlay?.classList.toggle("is-playing", on);
    vinyl?.classList.toggle("is-playing", on);
    ttArm?.classList.toggle("is-playing", on);
  }
  function play() {
    mp3Playing = true;
    setPlayUI(true);
    audioEl.play().catch(() => { mp3Playing = false; setPlayUI(false); });
  }
  function pause() {
    mp3Playing = false;
    setPlayUI(false);
    audioEl.pause();
  }

  audioEl.addEventListener("timeupdate", () => {
    const dur = isFinite(audioEl.duration) ? audioEl.duration : durToSec(TRACKS[mp3Idx].duration);
    mp3Progress = dur > 0 ? audioEl.currentTime / dur : 0;
    if (waveProgress) waveProgress.style.width = (mp3Progress * 100) + "%";
    const tcEl = $("#time-cur");
    if (tcEl) tcEl.textContent = fmtTime(audioEl.currentTime);
  });
  audioEl.addEventListener("loadedmetadata", () => {
    const durEl = $("#time-dur");
    if (durEl) durEl.textContent = fmtTime(audioEl.duration);
  });
  audioEl.addEventListener("ended", () => {
    mp3Idx = (mp3Idx + 1) % TRACKS.length;
    mp3Progress = 0;
    loadTrack();
    if (mp3Playing) play();
    else setPlayUI(false);
  });

  tcPlay?.addEventListener("click", () => mp3Playing ? pause() : play());
  tcPrev?.addEventListener("click", () => {
    mp3Idx = (mp3Idx - 1 + TRACKS.length) % TRACKS.length;
    loadTrack();
    if (mp3Playing) play();
  });
  tcNext?.addEventListener("click", () => {
    mp3Idx = (mp3Idx + 1) % TRACKS.length;
    loadTrack();
    if (mp3Playing) play();
  });

  function seekTo(clientX) {
    if (!waveformEl) return;
    const r = waveformEl.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    const dur = isFinite(audioEl.duration) ? audioEl.duration : durToSec(TRACKS[mp3Idx].duration);
    audioEl.currentTime = p * dur;
    mp3Progress = p;
    if (waveProgress) waveProgress.style.width = (p * 100) + "%";
    const tcEl = $("#time-cur");
    if (tcEl) tcEl.textContent = fmtTime(p * dur);
  }

  let waveIsDragging = false;

  waveformEl?.addEventListener("mousedown", (e) => {
    waveIsDragging = true;
    seekTo(e.clientX);
  });
  window.addEventListener("mousemove", (e) => {
    if (waveIsDragging) seekTo(e.clientX);
  });
  window.addEventListener("mouseup", () => { waveIsDragging = false; });

  waveformEl?.addEventListener("touchstart", (e) => {
    waveIsDragging = true;
    seekTo(e.touches[0].clientX);
  }, { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (waveIsDragging) seekTo(e.touches[0].clientX);
  }, { passive: true });
  window.addEventListener("touchend", () => { waveIsDragging = false; });
  window.addEventListener("resize", () => drawWaveform(mp3Idx + 1));

  _ready = true;
  loadTrack();

  // ========= BURGER MENU =========
  const burger = $("#burger");
  const menuOverlay = $("#menu-overlay");
  const menuClose = $("#menu-close");
  function openMenu() {
    burger?.classList.add("is-open");
    menuOverlay?.classList.add("is-open");
    burger?.setAttribute("aria-expanded", "true");
    menuOverlay?.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lenis) lenis.stop();
  }
  function closeMenu() {
    burger?.classList.remove("is-open");
    menuOverlay?.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
    menuOverlay?.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lenis) lenis.start();
  }
  burger?.addEventListener("click", () => {
    if (burger.classList.contains("is-open")) closeMenu();
    else openMenu();
  });
  menuClose?.addEventListener("click", closeMenu);
  $$("[data-menu-link]").forEach(a => a.addEventListener("click", () => {
    closeMenu();
  }));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menuOverlay?.classList.contains("is-open")) closeMenu();
  });

  // ========= REVEAL ON SCROLL =========
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add("is-in");
    });
  }, { threshold: 0.1 });
  $$(".step, .stat, .proj, .jnl, .srv-list li, .press-list li, .pr-steps li, .cta-row, [data-reveal]").forEach(el => io.observe(el));

  // ========= TWEAKS EDIT MODE =========
  const tweaks = $("#tweaks");
  const twClose = $("#tw-close");
  window.addEventListener("message", (e) => {
    const d = e.data || {};
    if (d.type === "__activate_edit_mode") { tweaks.hidden = false; }
    if (d.type === "__deactivate_edit_mode") { tweaks.hidden = true; }
  });
  // announce availability AFTER listener is live
  try { window.parent.postMessage({ type: "__edit_mode_available" }, "*"); } catch(_) {}

  if (twClose) twClose.addEventListener("click", () => { tweaks.hidden = true; });

  function persist(edits) {
    try { window.parent.postMessage({ type: "__edit_mode_set_keys", edits }, "*"); } catch(_) {}
  }

  const twVariant = $("#tw-variant");
  const twAccent = $("#tw-accent");
  const twInten = $("#tw-intensity");
  const twGrain = $("#tw-grain");
  const twLang = $("#tw-lang");
  if (twVariant) { twVariant.value = state.variant; twVariant.addEventListener("change", () => { applyVariant(twVariant.value, true); persist({ variant: twVariant.value }); }); }
  if (twAccent) { twAccent.value = state.accent; twAccent.addEventListener("input", () => { applyAccent(twAccent.value); }); twAccent.addEventListener("change", () => persist({ accent: twAccent.value })); }
  if (twInten) { twInten.value = state.intensity; twInten.addEventListener("input", () => applyIntensity(+twInten.value)); twInten.addEventListener("change", () => persist({ intensity: +twInten.value })); }
  if (twGrain) { twGrain.value = state.grain; twGrain.addEventListener("input", () => applyGrain(+twGrain.value)); twGrain.addEventListener("change", () => persist({ grain: +twGrain.value })); }
  if (twLang) { twLang.value = state.lang; twLang.addEventListener("change", () => { applyLang(twLang.value); persist({ lang: twLang.value }); }); }

  // ========= INTRO CLEANUP =========
  // Remove intro overlay after animation finishes
  const intro = document.getElementById("intro");
  if (intro) {
    setTimeout(() => { intro.classList.add("is-done"); }, 2500);
  }

  // ========= GALLERY =========
    const GALLERY_DATA = [
    { label: "MONTREAL",      year: "2025", title: "En direct de l'univers",   desc: "",      src: "assets/web/mel-shot.webp" },
    { label: "AWARD",         year: "2024", title: "Diaspora guinean artist of the year ",         desc: "",                  src: "assets/web/vdmg2.webp" },
    { label: "TV PERFORMANCE",       year: "2025", title: "Je viens vers toi / Marc Labrèche",           desc: "",                       src: "assets/web/je-viens-vers.webp" },
    { label: "LIVE TV PERFORMANCE",     year: "2026", title: "Célébration / Loto-Québec",         desc: "",                            src: "assets/web/vero.webp" },
    { label: "GALA PERFORMANCE",      year: "2024", title: "Performance Gala Dynastie",        desc: "",                      src: "assets/web/dynastie.webp" },
    { label: "FESTIVAL",      year: "2024", title: "Festival KWE",   desc: "",                                         src: "assets/web/kwefest.webp" },
    { label: "TALK SHOW",         year: "2025", title: "Les temps fous / Édith Cochrane",     desc: "",       src: "assets/web/les-temps-fous.webp" },
    { label: "TV ANIMATION",     year: "2024", title: "MAMMOUTH Hebdo",          desc: "",                         src: "assets/web/mamouth.webp" },
    { label: "FESTIVAL",        year: "2024", title: "Summer Solstice",    desc: "",           src: "assets/web/fete-nat.webp" },
    { label: "LIVE TV PERFORMANCE",  year: "2025", title: "Téléthon Enfant Soleil",     desc: "",                             src: "assets/web/tele-shot.webp" },
  ];

  const galleryTrack = $("#gallery-track");
  const gallerySection = $("#gallery");
  const galBarFill = $("#gal-bar-fill");
  let galleryMaxX = 0;

  function renderGallery() {
    if (!galleryTrack) return;
    galleryTrack.innerHTML = "";
    GALLERY_DATA.forEach((p, i) => {
      const label = p.label;
      const title = p.title;
      const desc  = p.desc;
      const card = document.createElement("div");
      card.className = "gal-card " + (i % 2 === 0 ? "even" : "odd");
      card.innerHTML = `
        <div class="gal-thumb">
          <img src="${p.src}" alt="${title}" decoding="async" fetchpriority="low" />
          <span class="gal-idx">${String(i + 1).padStart(2, "0")}</span>
          <div class="gal-bar-accent"></div>
          <div class="gal-cap">
            <div class="gal-cap-top">
              <span class="gal-cap-loc">${label}</span>
              <span class="gal-cap-yr">${p.year}</span>
            </div>
            <hr/>
            <div class="gal-cap-t">${title}</div>
            <div class="gal-cap-d">${desc}</div>
          </div>
        </div>
      `;
      galleryTrack.appendChild(card);
    });
    // The photo count follows the real number of cards
    const galCount = $("#gal-count");
    if (galCount) galCount.textContent = `${GALLERY_DATA.length} PHOTOS`;
  }

  if (galleryTrack) {
    renderGallery();

    function recalcGalleryWidth() {
      const totalW = galleryTrack.scrollWidth;
      const viewW = gallerySection.querySelector(".gallery-sticky").clientWidth;
      galleryMaxX = Math.max(0, totalW - viewW + 80);
    }
    recalcGalleryWidth();
    window.addEventListener("resize", recalcGalleryWidth);
    setTimeout(recalcGalleryWidth, 300);
  }

  // Scroll-driven gallery transform (within its sticky container)
  function updateGallery() {
    if (!gallerySection || !galleryTrack) return;
    const rect = gallerySection.getBoundingClientRect();
    const h = gallerySection.offsetHeight - window.innerHeight;
    // progress 0..1 as the section scrolls through sticky range
    const prog = Math.max(0, Math.min(1, -rect.top / h));
    galleryTrack.style.transform = `translate3d(${-galleryMaxX * prog}px, 0, 0)`;
    if (galBarFill) galBarFill.style.width = (prog * 100).toFixed(1) + "%";
  }
  window.addEventListener("scroll", updateGallery, { passive: true });
  window.addEventListener("resize", updateGallery);
  setTimeout(updateGallery, 100);

  // ========= FAN — spring-like hover + staggered entry =========
  const fan = $("#fan");
  if (fan) {
    const cards = $$(".fan-card", fan);
    // Final resting positions (matches reference FooterSection.tsx)
    // Scales down on mobile
    function getFanData() {
      const w = window.innerWidth;
      const scale = w < 480 ? 0.45 : w < 768 ? 0.6 : w < 1024 ? 0.8 : 1;
      return [
        { rot: -20, x: -210 * scale },
        { rot: -10, x: -105 * scale },
        { rot:   0, x:    0 },
        { rot:  10, x:  105 * scale },
        { rot:  20, x:  210 * scale },
      ];
    }
    let fanData = getFanData();
    window.addEventListener("resize", () => { fanData = getFanData(); applyFan(); });
    let hovered = null;

    function applyFan() {
      cards.forEach((c, i) => {
        const d = fanData[i];
        const isH = hovered === i;
        const isAdj = hovered !== null && Math.abs(hovered - i) === 1;
        const isOther = hovered !== null && !isH && !isAdj;
        const shift = isAdj ? (i < hovered ? -28 : 28) : 0;
        const rot = isH ? 0 : (isAdj ? d.rot * 0.6 : d.rot);
        const scale = isH ? 1.4 : isAdj ? 0.9 : isOther ? 0.85 : 1;
        const y = isH ? -50 : 0;
        const opacity = isOther ? 0.55 : 1;
        const z = isH ? 100 : isAdj ? 30 : 5 - Math.abs(i - 2);
        const shadow = isH
          ? "drop-shadow(0 24px 48px rgba(22,13,6,0.55))"
          : "drop-shadow(0 8px 20px rgba(22,13,6,0.28))";
        c.style.transform = `translate3d(${d.x + shift}px, ${y}px, 0) rotate(${rot}deg) scale(${scale})`;
        c.style.opacity = opacity;
        c.style.zIndex = z;
        c.style.filter = shadow;
        const shine = c.querySelector(".fan-shine");
        if (shine) shine.style.opacity = isH ? 1 : 0;
      });
    }

    cards.forEach((c, i) => {
      c.addEventListener("mouseenter", () => { hovered = i; applyFan(); });
      c.addEventListener("mouseleave", () => { hovered = null; applyFan(); });
    });

    // Staggered entry — triggered on first in-view
    const fanIO = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        // Stagger: each card springs out to its resting position after 100ms + i*90ms
        cards.forEach((c, i) => {
          setTimeout(() => {
            const d = fanData[i];
            c.style.transform = `translate3d(${d.x}px, 0, 0) rotate(${d.rot}deg) scale(1)`;
            c.style.opacity = 1;
            c.style.zIndex = 5 - Math.abs(i - 2);
          }, 100 + i * 90);
        });
        // Switch to hover-physics transition after entry completes
        setTimeout(() => fan.classList.add("is-in"), 100 + cards.length * 90 + 700);
        fanIO.disconnect();
      });
    }, { threshold: 0.25, rootMargin: "0px 0px -80px 0px" });
    fanIO.observe(fan);
  }

})();
