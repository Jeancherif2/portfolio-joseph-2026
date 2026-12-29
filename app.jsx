// app.jsx — Hero, Nav, Tweaks, Footer + App root

const { useState, useEffect, useRef } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "lang": "fr",
  "theme": "dark",
  "accent": "#d97331",
  "hero3d": "tree"
}/*EDITMODE-END*/;

const ACCENTS = [
  { name: 'Ember', value: '#d97331' },
  { name: 'Rust', value: '#c2421a' },
  { name: 'Gold', value: '#d9a62c' },
  { name: 'Clay', value: '#b85a3e' },
  { name: 'Sage', value: '#7a8a6a' },
];

function Nav({ lang, setLang, t }) {
  return (
    <nav className="nav">
      <a href="#top" className="nav__logo">
        <img src="assets/js-logo.png" alt="JS" />
        <img src="assets/logo-white.png" alt="Joseph Sarenhes" className="nav-logo-text" />
      </a>
      <div className="nav__links">
        {t.nav.map((n, i) => (
          <a key={i} href={`#${['bio', 'music', 'videos', 'tour', 'gallery', 'press', 'contact'][i]}`}>{n}</a>
        ))}
      </div>
      <div className="nav__right">
        <button className={`lang-btn ${lang === 'fr' ? 'is-active' : ''}`} onClick={() => setLang('fr')}>FR</button>
        <span className="lang-sep">/</span>
        <button className={`lang-btn ${lang === 'en' ? 'is-active' : ''}`} onClick={() => setLang('en')}>EN</button>
      </div>
    </nav>
  );
}

function Hero({ t }) {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => {
      const d = new Date();
      const opts = { timeZone: 'America/Montreal', hour: '2-digit', minute: '2-digit', hour12: false };
      setTime(d.toLocaleTimeString('fr-CA', opts) + ' MTL');
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="hero" className="hero" data-screen-label="01 Hero">
      <div id="hero-canvas" className="hero__canvas" />
      <div className="hero__vignette" />
      <div className="hero__grain" />
      <div className="hero__stage">
        <div className="hero__meta">
          <span><span className="dot" />{t.status}</span>
          <span>{time}</span>
          <span>N 46.85° / O 71.35°</span>
        </div>
        <div className="hero__title">
          <div className="hero__eyebrow">{t.eyebrow}</div>
          <h1 className="hero__name">
            Joseph<br />
            <span className="it">Sarenhes</span><span className="ac">.</span>
          </h1>
        </div>
        <div className="hero__foot">
          <p className="hero__tagline">{t.tagline}</p>
          <div className="hero__scroll">
            <span>{t.scroll}</span>
            <span className="line" />
            <span>01 / 09</span>
          </div>
          <div className="hero__stats">
            {t.stats.map(([v, l], i) => (
              <div key={i}>
                <b>{v}</b>
                <span>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer({ t }) {
  return (
    <footer>
      <div className="logo">
        <img src="assets/js-logo.png" alt="" />
        <span>Sarenhes</span>
      </div>
      <div className="mono">© 2026 · Joseph Sarenhes · {t.management}</div>
      <div className="socials">
        <a href="https://open.spotify.com/intl-fr/artist/4g7QLxX095oFoEkc88tpW1?si=sBWJaWHoT5iwJ5fzh_-4YQ" target="_blank" rel="noopener">Spotify</a>
        <a href="https://music.apple.com/ca/artist/joseph-sarenhes/1521718003" target="_blank" rel="noopener">Apple</a>
        <a href="https://www.youtube.com/@Josephsarenhestv" target="_blank" rel="noopener">YouTube</a>
        <a href="https://www.instagram.com/josephsarenhes/" target="_blank" rel="noopener">Instagram</a>
        <a href="https://www.tiktok.com/@josephsarenhes" target="_blank" rel="noopener">TikTok</a>
      </div>
    </footer>
  );
}

function Tweaks({ state, onChange, open, setOpen }) {
  if (!open) return null;
  return (
    <div className="tweaks open">
      <h5>
        <span>★ Tweaks</span>
        <button onClick={() => setOpen(false)}>×</button>
      </h5>
      <div className="row">
        <label>Language</label>
        <div className="opts">
          {['fr', 'en'].map(l => (
            <button key={l} className={state.lang === l ? 'on' : ''} onClick={() => onChange({ lang: l })}>{l.toUpperCase()}</button>
          ))}
        </div>
      </div>
      <div className="row">
        <label>Theme</label>
        <div className="opts">
          {['dark', 'light'].map(th => (
            <button key={th} className={state.theme === th ? 'on' : ''} onClick={() => onChange({ theme: th })}>{th}</button>
          ))}
        </div>
      </div>
      <div className="row">
        <label>Hero 3D object</label>
        <div className="opts">
          {[['tree', 'Tree'], ['drum', 'Drum'], ['sphere', 'Sphere']].map(([v, l]) => (
            <button key={v} className={state.hero3d === v ? 'on' : ''} onClick={() => onChange({ hero3d: v })}>{l}</button>
          ))}
        </div>
      </div>
      <div className="row">
        <label>Accent</label>
        <div className="swatches">
          {ACCENTS.map(a => (
            <div key={a.value}
              className={`sw ${state.accent === a.value ? 'on' : ''}`}
              style={{ background: a.value }}
              onClick={() => onChange({ accent: a.value })}
              title={a.name} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProgressBar() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const total = h.scrollHeight - h.clientHeight;
      setP(total > 0 ? (window.scrollY / total) * 100 : 0);
    };
    window.addEventListener('scroll', on, { passive: true });
    on();
    return () => window.removeEventListener('scroll', on);
  }, []);
  return <div className="topbar"><div className="topbar__fill" style={{ width: `${p}%` }} /></div>;
}

function CursorDot() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = (e) => {
      el.style.left = e.clientX + 'px';
      el.style.top = e.clientY + 'px';
    };
    const over = (e) => {
      const isBtn = e.target.closest('a, button, .btn, .track, .video-card, .show, .award, .gallery__item');
      el.style.transform = `translate(-50%,-50%) scale(${isBtn ? 3 : 1})`;
    };
    window.addEventListener('mousemove', on);
    window.addEventListener('mouseover', over);
    return () => { window.removeEventListener('mousemove', on); window.removeEventListener('mouseover', over); };
  }, []);
  return <div ref={ref} className="cursor-dot" />;
}

function App() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem('js_tweaks');
      if (saved) return { ...TWEAK_DEFAULTS, ...JSON.parse(saved) };
    } catch { }
    return TWEAK_DEFAULTS;
  });
  const [editOpen, setEditOpen] = useState(false);

  const updateState = (partial) => {
    setState(prev => {
      const next = { ...prev, ...partial };
      localStorage.setItem('js_tweaks', JSON.stringify(next));
      try {
        window.parent.postMessage({ type: '__edit_mode_set_keys', edits: partial }, '*');
      } catch { }
      return next;
    });
  };

  // Apply theme + accent
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.style.setProperty('--accent', state.accent);
    // derive darker version
    document.documentElement.style.setProperty('--accent-2', state.accent);
  }, [state.theme, state.accent]);

  // Hero 3D kind switch
  useEffect(() => {
    if (window.__setHero3D) window.__setHero3D(state.hero3d);
  }, [state.hero3d]);

  // Tweaks activation protocol
  useEffect(() => {
    const onMsg = (e) => {
      if (!e.data) return;
      if (e.data.type === '__activate_edit_mode') setEditOpen(true);
      if (e.data.type === '__deactivate_edit_mode') setEditOpen(false);
    };
    window.addEventListener('message', onMsg);
    try { window.parent.postMessage({ type: '__edit_mode_available' }, '*'); } catch { }
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // Lenis-style smooth scroll
  useEffect(() => {
    if (window.Lenis) {
      const lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, easing: (x) => 1 - Math.pow(1 - x, 3) });
      function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }
  }, []);

  // Init hero 3D once
  useEffect(() => {
    // Lazy-load tree3d after THREE is available
    const ensure = () => {
      if (!window.THREE) return setTimeout(ensure, 50);
      const s = document.createElement('script');
      s.src = 'tree3d.js';
      s.onload = () => { if (window.__setHero3D) window.__setHero3D(state.hero3d); };
      document.body.appendChild(s);
    };
    ensure();
  }, []);

  const t = COPY[state.lang];

  return (
    <>
      <ProgressBar />
      <Nav lang={state.lang} setLang={(l) => updateState({ lang: l })} t={t} />
      <CursorDot />
      <div id="top">
        <Hero t={t} />
        <Bio t={t} />
        <Marquee />
        <Featured t={t} />
        <Music t={t} />
        <Videos t={t} />
        <Tour t={t} />
        <Gallery t={t} />
        <Press t={t} />
        <Contact t={t} />
        <Footer t={t} />
      </div>
      <Tweaks state={state} onChange={updateState} open={editOpen} setOpen={setEditOpen} />
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
