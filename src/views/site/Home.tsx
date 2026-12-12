'use client';
// Pidol's Bakeshop public home page. Markup and styling come from the design canvas (Main).
import { useAuth } from '../../auth/AuthContext';
import { ChipGroup, Logo } from '@/design-system';
import { useTitle } from '../../hooks/useTitle';
import { homeFor } from '../../services';
import { InstallButton } from '@/components/pwa/InstallPrompt';
import { AndroidDownload } from '@/components/pwa/AndroidDownload';
import { PoweredByVelxsyra } from '@/components/auth/Velxsyra';
import { SkipLink } from '@/components/layout/SkipLink';
import { MobileMenu } from './MobileMenu';
import { SHOW_FRANCHISE_CTA } from '../../lib/flags';
import { StoreFinderProvider, StoreFinder, StoreResults } from './StoreFinder';
import { useEffect, useRef, useState } from 'react';
import '../../styles/pages/main.css';
import '../../styles/pages/scrolly.css';
import '../../styles/pages/continuity.css';

/** A price that counts up once as it scrolls into view. Screen readers get the final price only. */
function Price({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = el.getBoundingClientRect();
    if (box.top < innerHeight) return; // already on screen: leave it alone
    setShown(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 900);
        setShown(value * (1 - Math.pow(1 - k, 3)));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span className="price num"><span className="sr-only">₱{value.toFixed(2)}</span><span aria-hidden="true" ref={ref}>₱{shown.toFixed(2)}</span></span>;
}

const CHAPTERS = [['breads', 'Breads'], ['story', 'Our story'], ['club', 'Bread Club'], ['franchise', 'Franchise'], ['brands', 'Our brands'], ['stores', 'Find a store']] as const;

/** A slim chapter rail on wide screens: shows where you are in the page and jumps between sections. */
function ChapterRail() {
  const [current, setCurrent] = useState<string>('');
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const visible = new Set<string>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) visible.add(e.target.id); else visible.delete(e.target.id); }
      const first = CHAPTERS.find(([id]) => visible.has(id));
      setCurrent(first ? first[0] : '');
    }, { rootMargin: '-45% 0px -54% 0px' });
    CHAPTERS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    const hero = document.querySelector('.hero');
    const ho = new IntersectionObserver(([e]) => setShown(!e.isIntersecting), { threshold: 0.15 });
    if (hero) ho.observe(hero);
    return () => { io.disconnect(); ho.disconnect(); };
  }, []);
  return (
    <nav className={`chapter-rail${shown ? ' is-shown' : ''}`} aria-label="Page sections">
      <ol>
        {CHAPTERS.map(([id, label], i) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={current === id ? 'location' : undefined} tabIndex={shown ? undefined : -1}>
              <span className="cr-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span className="cr-label">{label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** A puff of steam over a bread photo, played by scrolling (decorative). */
const Puff = () => (
  <svg className="puff" viewBox="0 0 200 330" aria-hidden="true"><path d="M100 330 C 60 270, 140 220, 100 160 S 70 60, 110 0" /><path d="M80 330 C 40 260, 120 230, 85 170 S 50 80, 90 10" /><path d="M120 330 C 160 270, 80 220, 125 150 S 150 70, 115 5" /></svg>
);

const CHIPS = [{ value: 'all', label: 'Everything' }, { value: 'breads', label: 'Breads' }, { value: 'pastries', label: 'Pastries' }, { value: 'cakes', label: 'Cakes' }];

export default function Home() {
  useTitle('Mainit pa. Fresh pandesal and Filipino breads');
  const { session } = useAuth();
  const [cat, setCat] = useState('all');
  const show = { breads: cat === 'all' || cat === 'breads', pastries: cat === 'all' || cat === 'pastries', cakes: cat === 'all' || cat === 'cakes' };
  return (
    <StoreFinderProvider>
    <div className="pg-main">
      <div className="pw" style={{width: '100%'}}>
        <SkipLink />
        {/* HERO: on tall desktop screens it holds for a moment while the bread zooms and the steam rises */}
        <div className="hero-track">
        <header className="hero">
          <img className="hero-img" src="/img/hero.webp" srcSet="/img/hero-640.webp 640w, /img/hero.webp 1920w" sizes="100vw" fetchPriority="high" width={1920} height={1080} alt="Freshly baked pandesal spilling out of a brown paper bag, one torn open and steaming" />
          <div className="hero-shade" />
          <svg className="steam" viewBox="0 0 200 330" aria-hidden="true"><path d="M100 330 C 60 270, 140 220, 100 160 S 70 60, 110 0" /><path d="M80 330 C 40 260, 120 230, 85 170 S 50 80, 90 10" /><path d="M120 330 C 160 270, 80 220, 125 150 S 150 70, 115 5" /></svg>
          <nav className="wrap" aria-label="Main" style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, paddingTop: 28, paddingBottom: 28}}>
            <div className="navlogo-slot" style={{display: 'inline-flex', alignItems: 'center', margin: '-12px 0 -60px'}}><Logo variant="badge" size="header" src="/img/logo/mascot-badge-320.webp" href="/" alt="Pidol's Bakeshop home" className="navlogo" /></div>
            <div className="navlinks" style={{display: 'flex', gap: 32, alignItems: 'center'}}>
              <a className="navl" href="/menu">Menu</a>
              <a className="navl" href="#story">Our story</a>
              <a className="navl" href="#club">Bread Club</a>
              <a className="navl" href="#brands">Our brands</a>
              <a className="navl" href="#stores">Find a store</a>
            </div>
            <div style={{display: 'flex', gap: 20, alignItems: 'center'}}>
              <MobileMenu signedIn={!!session} home={session ? homeFor(session.user.role) : '/signin'} />
              {session ? <a className="navl signin" href={homeFor(session.user.role)}>Open my app</a> : <a className="navl signin" href="/signin">Sign in</a>}
              {SHOW_FRANCHISE_CTA && <a className="btn btn-red navcta ph-sheen" href="/franchise" style={{height: 48, padding: '0 22px', fontSize: 15}}>Become a franchisee</a>}
            </div>
          </nav>
          <div className="wrap" style={{display: 'flex', justifyContent: 'flex-end'}}>
            <div className="hero-copy" style={{width: 620, marginRight: 8, paddingTop: 96, paddingBottom: 112, display: 'flex', flexDirection: 'column', gap: 24}}>
              <p className="hero-eyebrow" lang="fil">Ang tunay na pandesal</p>
              <h1 className="disp hl" lang="fil" style={{fontSize: 136, color: 'var(--flour)', paddingBottom: '0.1em'}}><span>Malaki.</span><span>Malaman.</span><span>Masarap!</span></h1>
              <p className="lede hero-lede" lang="fil" style={{color: 'var(--flour)', fontSize: 21}}>Ang pandesal noon, ang laki. Ngayon, ’singlaki ng hostia. Kaya sa Pidol’s, ibinalik namin ang tunay na pandesal.</p>
              <div className="size-compare" role="group" aria-label="Pandesal size: elsewhere today, and at Pidol’s">
                <div className="sc-item sc-item--now"><span className="sc-disc sc-disc--hostia" aria-hidden="true" /><span className="sc-cap" lang="fil"><b>Ngayon</b>’Singlaki ng hostia</span></div>
                <span className="sc-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
                <div className="sc-item sc-item--pidols"><img className="sc-disc sc-disc--pandesal" src="/img/menu/pandesal-640.webp" alt="" width={84} height={84} /><span className="sc-cap" lang="fil"><b>Sa Pidol’s</b>Malaki at malaman</span></div>
              </div>
              <div style={{display: 'flex', gap: 14, flexWrap: 'wrap'}}>
                <a className="btn btn-butter ph-sheen" href="/menu">See the menu</a>
                <a className="btn btn-ghost" href="#stores">Find a Pidol's near you</a>
              </div>
              <p className="hero-note">Out of the oven every few hours, at every branch.</p>
            </div>
          </div>
          <span className="hero-cue" aria-hidden="true">Scroll<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg></span>
        </header>
        </div>
        <main id="main" tabIndex={-1}>
        {/* BREADS */}
        <section id="breads" className="menu" aria-labelledby="breads-h">
          <div className="wrap" style={{display: 'flex', flexDirection: 'column', gap: 64}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 32, flexWrap: 'wrap'}}>
              <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
                <p className="sec-eyebrow"><span className="sec-num" aria-hidden="true">01</span><span lang="fil">Bagong luto</span><span className="sec-en">Today’s breads</span></p>
                <h2 id="breads-h" className="disp big ph-in-view ph-in-view--clip" style={{fontSize: 112}}>At the counter today</h2>
                <p className="lede" style={{color: 'var(--crust)'}}>Baked at the branch, sold by the bag. Pick up at the counter, or reserve a batch in the Bread Club app.</p>
              </div>
              <ChipGroup label="Show" value={cat} onChange={setCat} options={CHIPS} />
            </div>
            <div className="grid ph-stagger">
              {show.breads && (
                <article className="item feat" style={{gridColumn: '1 / span 7', gridRow: 'span 2'}}>
                  <Puff />
                  <img loading="lazy" decoding="async" srcSet="/img/menu/pandesal-640.webp 640w, /img/menu/pandesal.webp 1400w" sizes="(max-width: 900px) 100vw, 50vw" className="ph" src="/img/menu/pandesal.webp" alt="Pandesal spilling from a paper bag, one roll torn open" />
                  <div className="item-row"><h3 className="serif">Pandesal</h3><Price value={35} /></div>
                  <p>The morning roll. Soft and a little sweet inside, with a fine breadcrumb crust. A bag of about 20, best eaten while it&apos;s still warm.</p>
                  <a className="tlink" href="/club/menu" style={{alignSelf: 'flex-start', fontSize: 15}}>Reserve a warm bag</a>
                </article>
              )}
              {show.breads && (
                <article className="item" style={{gridColumn: '8 / span 5'}}>
                  <Puff />
                  <img loading="lazy" decoding="async" srcSet="/img/menu/spanish-640.webp 640w, /img/menu/spanish.webp 1400w" sizes="(max-width: 900px) 100vw, 50vw" className="ph" src="/img/menu/spanish.webp" alt="Spanish bread rolls, one cut open to show the butter filling" />
                  <div className="item-row"><h3 className="serif">Spanish Bread</h3><Price value={40} /></div>
                  <p>Rolled in breadcrumbs around a sweet butter filling. Pack of 4.</p>
                </article>
              )}
              {show.breads && (
                <article className="item" style={{gridColumn: '8 / span 5'}}>
                  <Puff />
                  <img loading="lazy" decoding="async" srcSet="/img/menu/double-cheese-bread-640.webp 640w, /img/menu/double-cheese-bread.webp 1400w" sizes="(max-width: 900px) 100vw, 50vw" className="ph" src="/img/menu/double-cheese-bread.webp" alt="Pull-apart double cheese bread, each bun crowned with grated cheese" />
                  <div className="item-row"><h3 className="serif">Double Cheese Bread</h3><Price value={120} /></div>
                  <p>Thirteen pull-apart buns, cheese inside and on top. A sharing pack.</p>
                </article>
              )}
              {show.pastries && (
                <article className="item" style={{gridColumn: 'span 4'}}>
                  <Puff />
                  <img loading="lazy" decoding="async" srcSet="/img/menu/cheese-ensaymada-cream-640.webp 640w, /img/menu/cheese-ensaymada-cream.webp 1400w" sizes="(max-width: 900px) 100vw, 50vw" className="ph" src="/img/menu/cheese-ensaymada-cream.webp" alt="Cheese ensaymada, one torn open to show the cream filling" />
                  <div className="item-row"><h3 className="serif">Cheese Ensaymada</h3><Price value={40} /></div>
                  <p>Coiled brioche, buttercream and a snowfall of cheese. ₱45.00 with cream filling.</p>
                </article>
              )}
              {show.cakes && (
                <article className="item" style={{gridColumn: 'span 4'}}>
                  <Puff />
                  <img loading="lazy" decoding="async" srcSet="/img/menu/mamon-with-cheese-640.webp 640w, /img/menu/mamon-with-cheese.webp 1400w" sizes="(max-width: 900px) 100vw, 50vw" className="ph" src="/img/menu/mamon-with-cheese.webp" alt="Mamon with grated cheese, one torn open" />
                  <div className="item-row"><h3 className="serif">Mamon with Cheese</h3><Price value={35} /></div>
                  <p>Feather-light chiffon, butter, sugar and grated cheese. ₱30.00 plain.</p>
                </article>
              )}
              {show.cakes && (
                <article className="item" style={{gridColumn: 'span 4'}}>
                  <Puff />
                  <img loading="lazy" decoding="async" srcSet="/img/menu/egg-pie-640.webp 640w, /img/menu/egg-pie.webp 1400w" sizes="(max-width: 900px) 100vw, 50vw" className="ph" src="/img/menu/egg-pie.webp" alt="Egg pie with a dark caramelised top, one slice cut out" />
                  <div className="item-row"><h3 className="serif">Egg Pie</h3><Price value={45} /></div>
                  <p>A slice of custard pie under a dark, caramelised top. ₱65.00 for a whole small pie.</p>
                </article>
              )}
              {show.cakes && (
                <article className="item" style={{gridColumn: 'span 6'}}>
                  <Puff />
                  <img loading="lazy" decoding="async" srcSet="/img/menu/pianono-rainbow-640.webp 640w, /img/menu/pianono-rainbow.webp 1400w" sizes="(max-width: 900px) 100vw, 50vw" className="ph" src="/img/menu/pianono-rainbow.webp" alt="Pianono rolls in classic, ube, pandan, strawberry and chocolate" />
                  <div className="item-row"><h3 className="serif">Pianono</h3><Price value={70} /></div>
                  <p>Rolled sponge in five flavours, 5 slices. Ube, pandan, strawberry and choco up to ₱80.00.</p>
                </article>
              )}
              {show.pastries && (
                <article className="item" style={{gridColumn: 'span 6'}}>
                  <Puff />
                  <img loading="lazy" decoding="async" srcSet="/img/menu/cinnamon-roll-640.webp 640w, /img/menu/cinnamon-roll.webp 1400w" sizes="(max-width: 900px) 100vw, 50vw" className="ph" src="/img/menu/cinnamon-roll.webp" alt="Glazed cinnamon rolls with raisins, one pulled apart" />
                  <div className="item-row"><h3 className="serif">Cinnamon Roll</h3><Price value={35} /></div>
                  <p>Raisins, cinnamon and a white glaze, by the piece.</p>
                </article>
              )}
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24, flexWrap: 'wrap', borderTop: '1.5px solid rgba(36,18,12,.85)', paddingTop: 22}}>
              <p style={{margin: 0, fontSize: 17}}><b>Over 50 breads, cakes and boxes, plus coffee.</b> Happy Boxes, cookie jars and sharing packs are on the full menu.</p>
              <div style={{display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap'}}><span className="note">Prices at Pidol’s Manila Depot. They can differ by branch.</span><a className="btn btn-ink ph-sheen" href="/menu" style={{height: 48, padding: '0 22px', fontSize: 15}}>See the full menu</a></div>
            </div>
          </div>
        </section>
        {/* STORY */}
        <section id="story" className="story" aria-labelledby="story-h">
          <div className="wrap" style={{display: 'flex', flexDirection: 'column', gap: 96}}>
            <div className="two" style={{display: 'grid', gridTemplateColumns: 'minmax(0,5fr) minmax(0,7fr)', gap: 72, alignItems: 'center'}}>
              <div className="story-photo" style={{width: '100%', aspectRatio: '4 / 5', borderRadius: 6, background: 'radial-gradient(120% 90% at 50% 30%, #5a3526 0%, #3b2219 70%)', overflow: 'hidden', display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
                <img loading="lazy" decoding="async" srcSet="/img/dolphy-640.webp 640w, /img/dolphy.webp 1200w" sizes="(max-width: 900px) 100vw, 42vw" src="/img/dolphy.webp" width={1200} height={1499} alt="Dolphy in an orange Pidol's Bakeshop chef's uniform, grinning as he hugs a basket of pandesal, ensaymada, ube cheese ensaymada, cheese bread and mamon" style={{width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%', display: 'block'}} />
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: 28}}>
                <p className="sec-eyebrow"><span className="sec-num" aria-hidden="true">02</span><span lang="fil">Ang aming kwento</span><span className="sec-en">Our story</span></p>
                <h2 id="story-h" className="disp big ph-in-view ph-in-view--clip" style={{fontSize: 88, color: 'var(--flour)'}}>It started with the bread Dolphy brought to the set.</h2>
                <p className="lede" style={{color: 'var(--flour-mute)'}}>Dolphy, Pidol to his family, made a habit of bringing bread for everyone at his tapings. His children kept the habit going as a small family bakeshop. Now, with franchise partners, they're bringing a Pidol's to towns across the country.</p>
                <figure style={{margin: '12px 0 0', display: 'flex', flexDirection: 'column', gap: 14}}>
                  <blockquote className="serif" style={{margin: 0, fontSize: 40, lineHeight: '1.15', fontWeight: 600, color: 'var(--butter)'}}>"Let's prolong his legacy."</blockquote>
                  <figcaption style={{fontSize: 15, color: 'var(--flour-mute)'}}>Eric Quizon, to PEP.ph, 2025</figcaption>
                </figure>
              </div>
            </div>
            <ol className="tl" aria-label="How Pidol's grew">
              <li><b>Family</b><span>Dolphy’s children open a small bakeshop in his honour, baking the pandesal he used to share on set.</span></li>
              <li><b>2024</b><span>Pidol’s opens to franchise partners through Global Franchise House, with Counter, Store and Depot packages.</span></li>
              <li><b>2025</b><span>Partner-owned branches open in Sto. Tomas, Davao, Zamboanga and Angeles, from Luzon to Mindanao.</span></li>
              <li><b>Today</b><span>Customers pre-order through the Premium Bread Club, and every branch runs on the same recipes, training and standards.</span></li>
            </ol>
            <div style={{display: 'flex', flexDirection: 'column', gap: 28}}>
            <h3 className="serif" style={{margin: 0, fontSize: 32, lineHeight: '1.1', fontWeight: 800, color: 'var(--flour)'}}>The family behind Pidol’s</h3>
            <div className="family">
              <div className="founder">
                <img loading="lazy" decoding="async" src="/img/eric-quizon-240.webp" width={120} height={120} alt="Eric Quizon" style={{width: 120, height: 120, flex: 'none', borderRadius: '50%', objectFit: 'cover', display: 'block', background: '#3b2219'}} />
                <div><p style={{margin: 0, fontSize: 13, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', color: 'var(--butter)'}}>Actor and director, Dolphy’s son</p><p className="serif" style={{margin: '4px 0 0', fontSize: 28, lineHeight: '1.1', fontWeight: 700, color: 'var(--flour)'}}>Eric Quizon</p><p style={{margin: '6px 0 0', color: 'var(--flour-mute)', fontSize: 16, lineHeight: '1.5'}}>Eric led the family’s decision to grow Pidol’s through franchising, so his father’s habit of feeding everyone around him can reach towns across the country. He looks after the brand and makes sure every branch carries the name with care.</p></div>
              </div>
              <div className="founder">
                <img loading="lazy" decoding="async" src="/img/epy-quizon-240.webp" width={120} height={120} alt="Epy Quizon" style={{width: 120, height: 120, flex: 'none', borderRadius: '50%', objectFit: 'cover', display: 'block', background: '#3b2219'}} />
                <div><p style={{margin: 0, fontSize: 13, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', color: 'var(--butter)'}}>Actor, Dolphy’s son</p><p className="serif" style={{margin: '4px 0 0', fontSize: 28, lineHeight: '1.1', fontWeight: 700, color: 'var(--flour)'}}>Epy Quizon</p><p style={{margin: '6px 0 0', color: 'var(--flour-mute)', fontSize: 16, lineHeight: '1.5'}}>Epy brings his father’s warmth to every new branch. He welcomes franchise partners on opening day and shares the story of Pidol’s, and of Dolphy, with the families who grew up watching him.</p></div>
              </div>
              <div className="founder">
                <img loading="lazy" decoding="async" src="/img/vandolph-quizon-240.webp" width={120} height={120} alt="Vandolph Quizon" style={{width: 120, height: 120, flex: 'none', borderRadius: '50%', objectFit: 'cover', display: 'block', background: '#3b2219'}} />
                <div><p style={{margin: 0, fontSize: 13, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', color: 'var(--butter)'}}>Actor, Dolphy’s son</p><p className="serif" style={{margin: '4px 0 0', fontSize: 28, lineHeight: '1.1', fontWeight: 700, color: 'var(--flour)'}}>Vandolph Quizon</p><p style={{margin: '6px 0 0', color: 'var(--flour-mute)', fontSize: 16, lineHeight: '1.5'}}>Vandolph keeps Pidol’s close to the people it serves. He meets customers at branch openings and on our page, and makes sure every new bakeshop feels like part of the family.</p></div>
              </div>
            </div>
            </div>
          </div>
        </section>
        {/* BREAD CLUB */}
        <section id="club" className="club" aria-labelledby="club-h">
          <div className="two" style={{display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', alignItems: 'center', minHeight: 780}}>
            <img loading="lazy" decoding="async" srcSet="/img/ube-ensaymada-640.webp 640w, /img/ube-ensaymada.webp 1400w" sizes="(max-width: 900px) 100vw, 50vw" className="club-img" src="/img/ube-ensaymada.webp" alt="Ube cheese ensaymada with purple ube glaze and grated cheese, on a speckled plate" style={{width: '100%', height: '100%', minHeight: 520, objectFit: 'cover', objectPosition: '50% 50%', display: 'block', WebkitMaskImage: 'linear-gradient(90deg,#000 70%,transparent 100%)', maskImage: 'linear-gradient(90deg,#000 70%,transparent 100%)'}} />
            <div className="club-copy" style={{padding: '96px 64px 96px 24px', maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 28}}>
              <p className="sec-eyebrow"><span className="sec-num" aria-hidden="true">03</span><span lang="fil">Para sa suki</span><span className="sec-en">Premium Bread Club</span></p>
              <h2 id="club-h" className="disp big ph-in-view ph-in-view--clip" style={{fontSize: 72, color: '#fff'}}>The Ube Cheese Ensaymada lives in the app.</h2>
              <p className="lede" style={{color: '#ece3fa'}}>Club members get each month's exclusive, reserve batches before they sell out, and choose pickup or delivery from their branch.</p>
              <ul className="feat-list">
                <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M3 9l2.5-5h13L21 9" /><path d="M10 13h4" /></svg><span><b>Bread plans</b>A box every week or every month.</span></li>
                <li><svg viewBox="0 0 24 24" aria-hidden="true"><rect x={3} y={4} width={18} height={17} rx={2} /><path d="M3 9h18M8 2v4M16 2v4" /><path d="M9 15l2 2 4-4" /></svg><span><b>Reserve ahead</b>Pick the batch and the time.</span></li>
                <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7" /><circle cx={7} cy={18} r={2} /><circle cx={17} cy={18} r={2} /></svg><span><b>Pickup or delivery</b>From the branch nearest you.</span></li>
                <li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx={12} cy={12} r={9} /><path d="M12 7v10M9.5 9.5h3.75a1.75 1.75 0 0 1 0 3.5h-2.5a1.75 1.75 0 0 0 0 3.5H14.5" /></svg><span><b>Rewards</b>Points on every order.</span></li>
              </ul>
              <div style={{display: 'flex', gap: 14, flexWrap: 'wrap', paddingTop: 8}}>
                <a className="btn btn-butter" href="/club">Open the Pidol's Bakeshop app</a>
                <a className="btn btn-ghost" href="/club/plans" style={{color: '#fff', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.6)'}}>See bread plans</a>
                <AndroidDownload tone="dark" />
              </div>
            </div>
          </div>
        </section>
        {/* FRANCHISE */}
        <section id="franchise" className="fr" aria-labelledby="fr-h">
          <div className="fr-copy" style={{padding: '112px 64px 112px max(48px, calc((100vw - 1320px) / 2 + 48px))', display: 'flex', flexDirection: 'column', gap: 32, justifyContent: 'center'}}>
            <p className="sec-eyebrow"><span className="sec-num" aria-hidden="true">04</span><span lang="fil">Magtayo ng Pidol’s</span><span className="sec-en">Franchise</span></p>
            <h2 id="fr-h" className="disp big ph-in-view ph-in-view--clip" style={{fontSize: 96, color: '#fff'}}>Open a Pidol's in your town.</h2>
            <p className="lede" style={{color: '#fff'}}>Three ways in, each with equipment, training and HQ support. Be the first Pidol's in your area.</p>
            <div>
              <a className="pk" href="/franchise"><span className="amt num">₱299K</span><span className="nm">Counter<small>A compact counter for malls, terminals and markets</small></span><span className="go">Details</span></a>
              <a className="pk" href="/franchise"><span className="amt num">₱500K</span><span className="nm">Store<small>Your own oven and storefront, 15 to 20 sqm</small></span><span className="go">Details</span></a>
              <a className="pk" href="/franchise"><span className="amt num">₱2.5M</span><span className="nm">Depot<small>Bakes for your municipality, with exclusive rights</small></span><span className="go">Details</span></a>
            </div>
            <div style={{display: 'flex', gap: 14, flexWrap: 'wrap'}}>
              <a className="btn btn-ink" href="/franchise">Compare packages</a>
              <a className="btn btn-ghost" href="/franchise" style={{color: '#fff', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.7)'}}>Book a discovery call</a>
            </div>
          </div>
          <div className="fr-img fr-frame"><img loading="lazy" decoding="async" srcSet="/img/bakeshop-640.webp 640w, /img/bakeshop.webp 1400w" sizes="(max-width: 900px) 100vw, 50vw" className="ph-parallax" src="/img/bakeshop.webp" alt="Inside a Pidol's-style bakeshop at dawn: wooden cases of pandesal under warm lamps" /></div>
        </section>
        {/* BRANDS */}
        <section id="brands" className="light" aria-labelledby="brands-h" style={{padding: '128px 0 96px'}}>
          <div className="wrap" style={{display: 'flex', flexDirection: 'column', gap: 48}}>
            <div className="two" style={{display: 'grid', gridTemplateColumns: 'minmax(0,7fr) minmax(0,5fr)', gap: 48, alignItems: 'end'}}>
              <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
                <p className="sec-eyebrow"><span className="sec-num" aria-hidden="true">05</span><span lang="fil">Iisang pamilya</span><span className="sec-en">Our brands</span></p>
                <h2 id="brands-h" className="disp big ph-in-view ph-in-view--clip" style={{fontSize: 96}}>From the same family</h2>
              </div>
              <p className="lede" style={{color: 'var(--crust)'}}>Pidol's is part of a small group of Filipino food and drink businesses. Here's where else you'll find us.</p>
            </div>
            <div>
              <a className="brand-row" href="#breads"><h3 className="serif">Pidol's Bakeshop</h3><p>Pandesal, ensaymada and classic breads, baked at every branch.</p><span className="tlink">You're here</span></a>
              <a className="brand-row" href="/club"><h3 className="serif">Premium Bread Club</h3><p>The app for bread plans, pre-orders, exclusives and rewards.</p><span className="tlink">Open the app</span></a>
              {/* Krispy Papi row removed until Pidol's confirms it belongs to the group (audit finding 2). */}
              <div className="brand-row"><h3 className="serif">Pidol's Banayad Whisky</h3><p>A smooth whisky inspired by the 1995 film Father en Son. For adults 18 and over.</p></div>
            </div>
          </div>
        </section>
        {/* STORES */}
        <section id="stores" className="light" aria-labelledby="stores-h" style={{padding: '32px 0 128px'}}>
          <div className="wrap two" style={{display: 'grid', gridTemplateColumns: 'minmax(0,5fr) minmax(0,7fr)', gap: 72, alignItems: 'start'}}>
            <div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
              <p className="sec-eyebrow"><span className="sec-num" aria-hidden="true">06</span><span lang="fil">Hanapin kami</span><span className="sec-en">Find a store</span></p>
              <h2 id="stores-h" className="disp big ph-in-view ph-in-view--clip" style={{fontSize: 96}}>Find a Pidol's</h2>
              <p className="lede" style={{color: 'var(--crust)'}}>Type your town or barangay and we'll list the branches closest to you, with their hours.</p>
              <StoreFinder />
            </div>
            <div className="two" style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', columnGap: 40}}>
              <StoreResults />
              <p className="note" style={{gridColumn: '1 / -1', margin: '12px 0 0'}}>No branch near you yet? <a href="/franchise" style={{color: 'var(--red-ink)', fontWeight: 700}}>Open the first one.</a></p>
            </div>
          </div>
        </section>
        </main>
        <ChapterRail />
        {/* FOOTER */}
        <footer className="foot">
          <div className="wrap" style={{display: 'flex', flexDirection: 'column', gap: 72}}>
            <div className="two" style={{display: 'grid', gridTemplateColumns: 'minmax(0,5fr) repeat(3, minmax(0,2fr))', gap: 40}}>
              <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
                <div style={{display: 'inline-flex', alignSelf: 'flex-start'}}><Logo variant="badge" size="footer" src="/img/logo/mascot-badge-320.webp" href="/" alt="Pidol's Bakeshop home" /></div>
                <p className="serif" style={{margin: 0, fontSize: 26, lineHeight: '1.25', color: 'var(--flour)', maxWidth: '16em'}}>Mainit pa. Every morning, in every branch.</p>
              </div>
              <div><h2 className="foot-h">Visit</h2><ul><li><a href="#stores">Find a store</a></li><li><a href="/menu">Full menu</a></li><li><a href="/club">Bread Club app</a></li></ul></div>
              <div><h2 className="foot-h">Franchise</h2><ul><li><a href="/franchise">Packages</a></li><li><a href="/franchise">Apply</a></li><li><a href="/signin">Partner sign in</a></li></ul></div>
              <div><h2 className="foot-h">Pidol's</h2><ul><li><a href="#story">Our story</a></li><li><a href="#brands">Our brands</a></li><li><a href="https://www.facebook.com/search/top?q=Pidol%27s%20Bakeshop" target="_blank" rel="noopener noreferrer">Facebook<span className="sr-only"> (opens in a new tab)</span></a></li></ul></div>
            </div>
            <div className="foot-legal">
              <p style={{margin: 0, fontSize: 13}}>© 2026 Pidol's Bakeshop. Food photos on this page are placeholders until the brand shoot. <a href="/privacy" style={{color: 'inherit', textDecoration: 'underline'}}>Privacy notice</a></p>
              <div className="foot-legal__end"><AndroidDownload tone="dark" className="apk-dl--compact" /><InstallButton className="install-btn install-btn--dark" /><PoweredByVelxsyra /></div>
            </div>
          </div>
        </footer>
      </div>
      
    </div>
    </StoreFinderProvider>
  );
}
