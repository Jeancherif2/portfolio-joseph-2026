// content.jsx — All content data (bilingual FR/EN) + components for each section

const COPY = {
  fr: {
    nav: ['Bio', 'Musique', 'Vidéos', 'Dates', 'Galerie', 'Presse', 'Contact'],
    eyebrow: '★ Artiste — Wendake / Québec',
    status: 'En studio — 2026',
    tagline: "« Sarenhes » — l'arbre à la plus haute couronne. Tradition et modernité, en résonance.",
    scroll: 'Descendre',
    stats: [
      ['4.9M+', 'Streams & vues'],
      ['2024', 'Révélation R-C'],
      ['08', 'Spectacles été'],
    ],
    bioKicker: '01 — Biographie',
    bioTitle: <>Une voix<br/><span className="it">afro-indigène</span><br/>en <span className="it">mouvement.</span></>,
    bioLead: <>Joseph Sarenhes est un artiste <span className="ac">versatile</span> de Wendake — chanteur, rappeur, auteur-compositeur, multi-instrumentiste et danseur.</>,
    bioBody: [
      "Né d'une mère autochtone (Nation Huronne-Wendat) et d'un père guinéen, Joseph a grandi dans un environnement où l'art et la musique étaient omniprésents. Dès l'âge de trois ans, il partageait la scène avec son père lors de spectacles de percussions à travers le Québec.",
      "Sa curiosité musicale l'a mené au piano, à la guitare, aux congas et au balafon. De ce métissage naît une identité forte — un mélange homogène et rafraîchissant entre tradition et modernité, qu'il fait voyager du hip-hop au R&B en passant par le rock.",
      "Chacun de ses projets porte un message distinct, mais tous convergent vers la même intention : faire de la musique un médium fédérateur qui inspire la jeunesse afro/autochtone et au-delà.",
    ],
    etym: ["Sarenhes", "n. wendat · signifie « l'arbre avec la plus haute couronne » — nom ancestral revendiqué comme symbole de fierté et de puissance."],
    featuredLabel: '02 — Nouveau single',
    featuredTitle: <>Wendigo<br/><span className="it">Hunt.</span></>,
    featuredDesc: "Inspiré par le Wendigo des récits autochtones du Nord — symbole de peur, de tragédie et du danger de se perdre — le titre inverse le récit : de proie à chasseur. Une énergie brute et spirituelle, des tambours pow-wow enregistrés pour l'occasion, une intensité moderne bâtie pour les plus grandes scènes.",
    featuredMeta: [['24 AVR', 'Sortie'], ['The Orchard', 'Distribution'], ['3:28', 'Durée']],
    listen: 'Écouter',
    preSave: 'Pré-sauvegarder',
    musicKicker: '03 — Discographie',
    musicTitle: <>Catalogue <span className="it">sélectif.</span></>,
    videosKicker: '04 — Vidéos',
    videosTitle: <>Clips <span className="it">& live sessions.</span></>,
    tourKicker: '05 — Tournée',
    tourTitle: <>Été <span className="it">2026.</span></>,
    galleryKicker: '06 — Galerie',
    galleryTitle: <>Sur <span className="it">scène.</span></>,
    pressKicker: '07 — Presse & distinctions',
    pressTitle: <>Les faits <span className="it">marquants.</span></>,
    contactKicker: '08 — Contact',
    contactTitle: <>Parlons<br/><span className="it">musique,</span> <span className="ac">scène,</span><br/>collaborations.</>,
    management: 'Gérance & Booking — Strut Entertainment',
    upcoming: 'À venir',
    past: 'Passé',
    details: 'Détails',
    watch: 'Voir',
  },
  en: {
    nav: ['Bio', 'Music', 'Videos', 'Dates', 'Gallery', 'Press', 'Contact'],
    eyebrow: '★ Artist — Wendake / Québec',
    status: 'In studio — 2026',
    tagline: "“Sarenhes” — the tree with the highest crown. Tradition and modernity, in resonance.",
    scroll: 'Scroll',
    stats: [
      ['4.9M+', 'Streams & views'],
      ['2023', 'CBC Revelation'],
      ['08', 'Summer shows'],
    ],
    bioKicker: '01 — Biography',
    bioTitle: <>An <span className="it">Afro-Indigenous</span><br/>voice in <span className="it">motion.</span></>,
    bioLead: <>Joseph Sarenhes is a <span className="ac">versatile</span> artist from Wendake — singer, rapper, songwriter, multi-instrumentalist & dancer.</>,
    bioBody: [
      "Born of an Indigenous mother (Huron-Wendat Nation) and a Guinean father, Joseph grew up surrounded by art and music. From the age of three, he shared the stage with his father, performing traditional African percussion across Québec.",
      "His curiosity led him to the piano, guitar, congas and balafon. From that mixture emerges an identity that fuses tradition and modernity — a sound that moves fluidly between hip-hop, rock and R&B.",
      "Each project carries a distinct message, but all share the same intent: music as a unifying medium that inspires Afro/Indigenous youth — and everyone else.",
    ],
    etym: ["Sarenhes", "n. Wendat · means “the tree with the highest crown” — an ancestral name reclaimed as a symbol of pride and power."],
    featuredLabel: '02 — New single',
    featuredTitle: <>Wendigo<br/><span className="it">Hunt.</span></>,
    featuredDesc: "Inspired by the Wendigo of Northern Indigenous stories — symbolizing fear, tragedy, and the danger of losing oneself — the track flips the narrative from prey to hunter. Raw spiritual energy, pow-wow and hand drums recorded for the project, modern intensity built for the biggest stages.",
    featuredMeta: [['APR 24', 'Release'], ['The Orchard', 'Distribution'], ['3:28', 'Length']],
    listen: 'Listen',
    preSave: 'Pre-save',
    musicKicker: '03 — Discography',
    musicTitle: <>Selected <span className="it">catalogue.</span></>,
    videosKicker: '04 — Videos',
    videosTitle: <>Clips <span className="it">& live sessions.</span></>,
    tourKicker: '05 — Tour',
    tourTitle: <>Summer <span className="it">2026.</span></>,
    galleryKicker: '06 — Gallery',
    galleryTitle: <>On <span className="it">stage.</span></>,
    pressKicker: '07 — Press & awards',
    pressTitle: <>Career <span className="it">highlights.</span></>,
    contactKicker: '08 — Contact',
    contactTitle: <>Let's talk<br/><span className="it">music,</span> <span className="ac">stage,</span><br/>collaborations.</>,
    management: 'Management & Booking — Strut Entertainment',
    upcoming: 'Upcoming',
    past: 'Past',
    details: 'Details',
    watch: 'Watch',
  },
};

const TRACKS = [
  { n: '01', title: <>Wendigo <span className="it">Hunt</span></>, meta: 'Single · Hip-hop × Pow-wow', year: '2026', len: '3:28' },
  { n: '02', title: <><span className="it">Stand</span> Up</>, meta: 'Single · Soul · Acoustic version', year: '2024', len: '3:52' },
  { n: '03', title: <>Racines <span className="it">d\'Or</span></>, meta: 'Single · Rap · Afrobeat', year: '2024', len: '3:14' },
  { n: '04', title: <>Shennondoah</>, meta: 'EP · R&B · 5 titres', year: '2023', len: '18:40' },
  { n: '05', title: <>Foulayo <span className="it">(feat. Mamani)</span></>, meta: 'Single · Guinean fusion', year: '2023', len: '3:58' },
  { n: '06', title: <>Black <span className="it">Wolf</span></>, meta: 'Single · Trap · Indigenous drums', year: '2022', len: '2:44' },
];

const VIDEOS = [
  { t: <>Wendigo <span className="it">Hunt</span></>, tag: 'OFFICIAL VIDEO', meta: '2026 · 4:12', vis: 'vis-1', size: 'lg' },
  { t: <><span className="it">Stand</span> Up — Acoustic</>, tag: 'LIVE SESSION', meta: '2024 · 3:52', vis: 'vis-3', size: 'sm' },
  { t: <>KWE Festival — Full Set</>, tag: 'LIVE · 2025', meta: '2025 · 42:18', vis: 'vis-2', size: 'md' },
  { t: <>Black Eyed Peas — <span className="it">opening</span></>, tag: 'BEHIND THE SCENES', meta: '2024 · 2:04', vis: 'vis-4', size: 'md' },
];

const SHOWS = [
  { d: '20', m: 'JUN', y: '2026', city: 'Montréal', venue: <><span className="it">Club Soda</span> · w/ Qualité Motel</>, status: 'upcoming', btn: 'TICKETS' },
  { d: '21', m: 'JUN', y: '2026', city: 'Québec', venue: <><span className="it">KWE Festival</span> · Parvis du Musée</>, status: 'upcoming', btn: 'TICKETS' },
  { d: '23', m: 'JUN', y: '2026', city: 'Québec', venue: <><span className="it">National Day Fest</span> · Plaines d'Abraham</>, status: 'upcoming', btn: 'TICKETS' },
  { d: '31', m: 'JUL', y: '2026', city: 'Rimouski', venue: <><span className="it">VSL 4th Edition</span></>, status: 'upcoming', btn: 'TICKETS' },
  { d: '02', m: 'AUG', y: '2026', city: 'Pessamit', venue: <><span className="it">VSL 4th Edition</span></>, status: 'upcoming', btn: 'TICKETS' },
  { d: '04', m: 'AUG', y: '2026', city: 'Baie-Comeau', venue: <><span className="it">VSL 4th Edition</span></>, status: 'upcoming', btn: 'TICKETS' },
  { d: '17', m: 'AUG', y: '2026', city: 'Québec', venue: <><span className="it">L'été de mes chansons</span></>, status: 'upcoming', btn: 'TICKETS' },
  { d: '14', m: 'SEP', y: '2024', city: 'Lévis', venue: <><span className="it">Festivent</span> · w/ Black Eyed Peas</>, status: 'past', btn: 'REPLAY' },
];

const AWARDS = [
  { y: '2024', t: <>Révélation <span className="it">Diaspora</span> Award</>, o: 'Victoires de la Musique Guinéenne — Africa' },
  { y: '2024', t: <>Black History Month <span className="it">Laureate</span></>, o: 'City of Montréal' },
  { y: '2024', t: <>Direct support — <span className="it">Black Eyed Peas</span> & Rick Ross</>, o: 'Festival tour 2024' },
  { y: '2024', t: <>Feature performance — <span className="it">Grand Gala Dynastie</span></>, o: 'Montréal' },
  { y: '2023', t: <>Révélation <span className="it">musicale</span> de l'année</>, o: 'Radio-Canada · 2023—2024' },
  { y: '2023', t: <>RBCxMusic <span className="it">First Up</span></>, o: 'Featured Artist' },
  { y: '—', t: <>Collaborations <span className="it">de marque</span></>, o: 'NBA · Canada Goose · Télé-Québec · Grand Théâtre de Québec' },
  { y: '—', t: <>Scène <span className="it">Black History Month</span></>, o: 'Canadian Museum of History · Gatineau' },
];

const STATS = [
  ['4.9M+', 'Streams & vues'],
  ['08', 'Prix & reconnaissances'],
  ['50+', 'Scènes jouées'],
  ['06', 'Instruments joués'],
];

const GALLERY = [
  { t: 'Festivent Lévis', y: '2024', vis: 'vis-1', wide: false },
  { t: 'KWE Festival', y: '2025', vis: 'vis-3', wide: true },
  { t: 'Club Soda · Montréal', y: '2024', vis: 'vis-2', wide: false },
  { t: 'Grand Théâtre de Québec', y: '2024', vis: 'vis-4', wide: false },
  { t: 'Black Eyed Peas Tour', y: '2024', vis: 'vis-5', wide: true },
  { t: 'Gala Dynastie', y: '2024', vis: 'vis-3', wide: false },
  { t: 'Studio — Wendigo Hunt', y: '2026', vis: 'vis-1', wide: false },
];

function useReveal() {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { el.classList.add('in'); io.unobserve(el); }
      });
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

function Reveal({ children, className = '', as: Tag = 'div', delay = 0 }) {
  const ref = useReveal();
  return <Tag ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</Tag>;
}

function SectionHead({ kicker, title }) {
  return (
    <div className="section__head">
      <Reveal className="section__kicker">{kicker}</Reveal>
      <Reveal className="section__title" delay={100}>{title}</Reveal>
    </div>
  );
}

const PlayIcon = () => (
  <svg viewBox="0 0 10 12" fill="none"><path d="M0 0L10 6L0 12V0Z" fill="currentColor"/></svg>
);

function Bio({ t }) {
  return (
    <section id="bio" className="bio" data-screen-label="02 Bio">
      <SectionHead kicker={t.bioKicker} title={t.bioTitle} />
      <div className="bio__grid">
        <Reveal className="bio__portrait" />
        <div>
          <Reveal className="bio__lead" as="p">{t.bioLead}</Reveal>
          <Reveal className="bio__body" delay={100}>
            {t.bioBody.map((p, i) => <p key={i}>{p}</p>)}
          </Reveal>
          <Reveal className="bio__etym" delay={200}>
            <b>†</b>
            <p><em style={{fontFamily:'Cormorant Garamond, serif', fontSize:16}}>{t.etym[0]}</em><br/>{t.etym[1]}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const content = (
    <span>
      <span>Sarenhes</span>
      <span className="star" />
      <span className="it">Wendake</span>
      <span className="star" />
      <span>Guinée</span>
      <span className="star" />
      <span className="it">Huron-Wendat</span>
      <span className="star" />
      <span>Hip-Hop</span>
      <span className="star" />
      <span className="it">Tradition</span>
      <span className="star" />
      <span>Modernité</span>
      <span className="star" />
    </span>
  );
  return (
    <div className="marquee">
      <div className="marquee__track">
        {content}{content}
      </div>
    </div>
  );
}

function Featured({ t }) {
  return (
    <section id="featured" className="featured" data-screen-label="03 Featured">
      <div className="featured__bg" />
      <div className="featured__inner">
        <div className="featured__grid">
          <Reveal className="featured__art">
            <div className="featured__art-label">
              Wendigo<br/>
              <span className="it">Hunt</span>
              <span className="small">APR 24 · 2026</span>
            </div>
          </Reveal>
          <div>
            <Reveal className="featured__label">{t.featuredLabel}</Reveal>
            <Reveal className="featured__title" delay={100}>{t.featuredTitle}</Reveal>
            <Reveal className="featured__desc" delay={150}>{t.featuredDesc}</Reveal>
            <Reveal className="featured__meta" delay={200}>
              {t.featuredMeta.map(([v, l], i) => (
                <div key={i}><b>{v}</b><span>{l}</span></div>
              ))}
            </Reveal>
            <Reveal delay={250} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a className="btn btn--solid"><span>{t.listen}</span><span className="arrow">↗</span></a>
              <a className="btn"><span>{t.preSave}</span><span className="arrow">→</span></a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function Music({ t }) {
  return (
    <section id="music" className="music" data-screen-label="04 Music">
      <SectionHead kicker={t.musicKicker} title={t.musicTitle} />
      <div className="track-list">
        {TRACKS.map((tr, i) => (
          <Reveal key={i} className="track" delay={i * 40}>
            <span className="track__idx">{tr.n}</span>
            <span className="track__title">{tr.title}</span>
            <span className="track__meta">{tr.meta}</span>
            <span className="track__year">{tr.year} · {tr.len}</span>
            <span className="track__play"><PlayIcon/></span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Videos({ t }) {
  return (
    <section id="videos" className="videos" data-screen-label="05 Videos">
      <SectionHead kicker={t.videosKicker} title={t.videosTitle} />
      <div className="videos__grid">
        {VIDEOS.map((v, i) => (
          <Reveal key={i} className={`video-card video-card--${v.size}`} delay={i * 60}>
            <div className={`video-card__vis ${v.vis}`}>
              <div className="vis-stripes" />
              <div className="vis-grain" />
            </div>
            <div className="video-card__tag">{v.tag}</div>
            <div className="video-card__body">
              <div>
                <div className="video-card__title">{v.t}</div>
                <div className="video-card__meta">{v.meta}</div>
              </div>
              <div className="video-card__play"><PlayIcon/></div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Tour({ t }) {
  return (
    <section id="tour" className="tour" data-screen-label="06 Tour">
      <SectionHead kicker={t.tourKicker} title={t.tourTitle} />
      <div className="tour__list">
        {SHOWS.map((s, i) => (
          <Reveal key={i} className="show" delay={i * 40}>
            <div className="show__date">
              <b>{s.d} {s.m}</b>
              <span>{s.y}</span>
            </div>
            <div className="show__city">{s.city}</div>
            <div className="show__venue">{s.venue}</div>
            <div className={`show__status ${s.status}`}>
              <span className="d" /> {s.status === 'upcoming' ? t.upcoming : t.past}
            </div>
            <div className="show__btn">{s.btn}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Gallery({ t }) {
  return (
    <section id="gallery" className="gallery" data-screen-label="07 Gallery">
      <div style={{padding: '0 32px', marginBottom: 80}}>
        <SectionHead kicker={t.galleryKicker} title={t.galleryTitle} />
      </div>
      <div className="gallery__strip">
        {GALLERY.map((g, i) => (
          <div key={i} className={`gallery__item ${g.wide ? 'gallery__item--wide' : ''}`}>
            <div className={`gallery__item__vis ${g.vis}`}>
              <div className="vis-stripes" />
              <div className="vis-grain" />
            </div>
            <div className="gallery__item__cap">
              <b>{g.t}</b>
              <span>{g.y}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Press({ t }) {
  return (
    <section id="press" className="press" data-screen-label="08 Press">
      <SectionHead kicker={t.pressKicker} title={t.pressTitle} />
      <div className="press__grid">
        {AWARDS.map((a, i) => (
          <Reveal key={i} className="award" delay={i * 40}>
            <div className="award__year">{a.y}</div>
            <div className="award__title">{a.t}</div>
            <div className="award__org">{a.o}</div>
          </Reveal>
        ))}
      </div>
      <div className="stats-row">
        {STATS.map(([v, l], i) => (
          <Reveal key={i} className="stat" delay={i * 80}>
            <b>{v}</b>
            <span>{l}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Contact({ t }) {
  return (
    <section id="contact" className="contact" data-screen-label="09 Contact">
      <div className="contact__inner">
        <div>
          <Reveal className="section__kicker" style={{marginBottom:24}}>{t.contactKicker}</Reveal>
          <Reveal className="contact__title" delay={100}>{t.contactTitle}</Reveal>
          <Reveal className="contact__cta" delay={200}>
            <a className="btn btn--solid"><span>Booking</span><span className="arrow">↗</span></a>
            <a className="btn"><span>Press kit · PDF</span><span className="arrow">↓</span></a>
          </Reveal>
        </div>
        <Reveal className="contact__card" delay={150}>
          <h4>{t.management}</h4>
          <div className="contact__person">
            <b>Samantha <em>Pickard</em></b>
            <a href="mailto:samantha@strutentertainment.com">samantha@strutentertainment.com</a>
            <span>Management · Booking</span>
          </div>
          <div className="contact__person">
            <b>Ashley <em>Sperling</em></b>
            <a href="mailto:ashley@strutentertainment.com">ashley@strutentertainment.com</a>
            <span>Management</span>
          </div>
          <div className="contact__person">
            <b>Live <em>configuration</em></b>
            <span style={{fontFamily:'Cormorant Garamond, serif', fontSize:14, letterSpacing:0, textTransform:'none', opacity:0.85, color:'var(--cream)', lineHeight:1.5}}>Duo · Trio · Full Band (4/5/6) — all with DJ · Indigenous and African dancers available.</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

Object.assign(window, { COPY, Bio, Marquee, Featured, Music, Videos, Tour, Gallery, Press, Contact });
