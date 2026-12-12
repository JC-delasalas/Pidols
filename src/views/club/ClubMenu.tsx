'use client';
// Premium Bread Club · Menu: search, a sticky section bar, the Club exclusive and every section of the Pidol's menu.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ClubShell } from '../../components/Shells';
import { Button, EmptyState, Icon, Skeleton, TextField } from '../../ds';
import { useApi } from '../../hooks/useApi';
import { useTitle } from '../../hooks/useTitle';
import { peso } from '../../lib/format';
import { api, SECTIONS, type Product } from '../../services';
import { BagBar, Photo, ProductRow, ProductSheet, useBag } from './parts';
import '../../styles/pages/clubmenu.css';
import { ShowMore } from '@/components/ShowMore';

const BRANCH_SHORT: Record<string, string> = { 'STB-01': 'Pidol’s Sto. Tomas', 'ANG-23': 'Pidol’s Angeles', 'DVO-20': 'Pidol’s Davao' };
type Group = { id: string; label: string; short: string; items: Product[] };

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const matches = (p: Product, q: string) => norm(`${p.name} ${p.description} ${p.unit} ${(p.variants || []).map((v) => v.label).join(' ')}`).includes(q);
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function ClubMenu() {
  useTitle('Menu');
  const bag = useBag();
  const { data: m } = useApi(() => api.club.membership(), []);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Product | null>(null);
  const [active, setActive] = useState('');
  const navRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState(60); // height of the app bar, so the section bar sits right under it
  const lockUntil = useRef(0);
  const arrived = useRef(false);

  const products = bag.products;
  const query = norm(q.trim());
  const exclusive = products.find((p) => p.clubOnly);
  const groups: Group[] = useMemo(() => {
    if (!products.length) return [];
    const list = query ? products.filter((p) => matches(p, query)) : products;
    const out: Group[] = [];
    if (!query) {
      const saved = (m?.favourites || []).map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
      if (saved.length) out.push({ id: 'saved', label: 'Saved', short: 'Saved', items: saved });
    }
    for (const s of SECTIONS) {
      const items = list.filter((p) => p.section === s.id && (query || !p.clubOnly));
      if (items.length) out.push({ id: s.id, label: s.label, short: s.short, items });
    }
    return out;
  }, [products, query, m?.favourites]);
  const found = groups.reduce((a, g) => a + (g.id === 'saved' ? 0 : g.items.length), 0);
  const chips = [...(!query && exclusive ? [{ id: 'exclusive', short: 'Club exclusive' }] : []), ...groups.map((g) => ({ id: g.id, short: g.short }))];
  const chipKey = chips.map((c) => c.id).join(',');

  // Measure the app bar so the sticky section bar and the jump targets clear it.
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>('.ph-shell__mbar');
    if (!bar) return;
    const measure = () => setOffset(bar.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure); ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  // Highlight the section in view.
  useEffect(() => {
    if (!chips.length) return;
    const navH = navRef.current?.offsetHeight || 56;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
      if (Date.now() < lockUntil.current) return;
      const first = chips.find((c) => seen.get(c.id));
      if (first) setActive(first.id);
    }, { rootMargin: `-${offset + navH + 4}px 0px -55% 0px` });
    chips.forEach((c) => { const el = document.getElementById(c.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [chipKey, offset]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the active chip visible in the bar.
  useEffect(() => {
    const bar = navRef.current?.querySelector<HTMLElement>('.cm-chips');
    const chip = bar?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (bar && chip) bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.offsetWidth / 2, behavior: reduced() ? 'auto' : 'smooth' });
  }, [active]);

  const jump = (id: string, smooth = true) => {
    const el = document.getElementById(id);
    if (!el) return;
    lockUntil.current = Date.now() + 900;
    setActive(id);
    el.scrollIntoView({ behavior: smooth && !reduced() ? 'smooth' : 'auto', block: 'start' });
    el.querySelector<HTMLElement>('[data-jump]')?.focus({ preventScroll: true });
  };

  // Arriving with /club/menu#boxes (or the hash changing later): go to that section.
  useEffect(() => {
    if (!bag.ready || !chips.length) return;
    const go = () => { const h = decodeURIComponent(window.location.hash.slice(1)); if (!h || !chips.some((c) => c.id === h)) return false; jump(h, false); return true; };
    if (!arrived.current) requestAnimationFrame(() => { if (go()) arrived.current = true; });
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, [bag.ready, chipKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const branch = BRANCH_SHORT[bag.cart?.branchId || ''] || 'Pidol’s Sto. Tomas';
  const shell = (body: React.ReactNode) => (
    <ClubShell page="clubmenu" active="menu" title="Menu" subtitle={branch}>
      <h1 className="disp cm-h1">Ano ang gusto mo ngayon?</h1>
      {body}
    </ClubShell>
  );
  if (!bag.ready) return shell(<Skeleton lines={8} />);

  return shell(<>
    <div className="cm-search" role="search">
      <TextField label="Search the menu" size="touch" type="search" icon="search" placeholder="Pandesal, ensaymada, kape…" value={q} autoComplete="off"
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)}
        suffix={q ? <button type="button" className="cm-clear" onClick={() => setQ('')} aria-label="Clear search"><Icon name="x" size={18} /></button> : undefined} />
      <p role="status" className={query ? 'cm-count' : 'sr-only'}>{query ? (found ? `${found} ${found === 1 ? 'item matches' : 'items match'} “${q.trim()}”` : `Nothing matches “${q.trim()}”`) : ''}</p>
    </div>

    {chips.length > 0 && (
      <nav ref={navRef} className="cm-nav" aria-label="Menu sections" style={{ top: offset, ['--cm-offset' as string]: `${offset}px` }}>
        <ul className="cm-chips">
          {chips.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`} data-id={c.id} className="cm-chip" aria-current={active === c.id ? 'location' : undefined}
                onClick={(e) => { e.preventDefault(); window.history.replaceState(null, '', `#${c.id}`); jump(c.id); }}>
                {c.id === 'saved' && <Icon name="bookmark" size={16} />}{c.short}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    )}

    <div className="cm-body" style={{ ['--cm-jump' as string]: `${offset + 72}px` }}>
      {!query && exclusive && (
        <section id="exclusive" className="cm-sec" aria-labelledby="exclusive-h">
          <div className="cm-promo">
            <Photo base={exclusive.image} alt={exclusive.alt || ''} className="cm-promo__img" sizes="(max-width: 480px) 100vw, 444px" eager />
            <div className="cm-promo__text">
              <p className="cm-promo__label">Club exclusive</p>
              <h2 id="exclusive-h" className="serif cm-promo__title" data-jump tabIndex={-1}>{exclusive.name}</h2>
              <p className="cm-promo__body">Only in the Bread Club this December.</p>
              <button type="button" className="cm-promo__cta" onClick={() => setSelected(exclusive)}>
                Add to bag · <span className="num">{peso(exclusive.price)}</span><span className="sr-only"> for {exclusive.name}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {groups.map((g) => (
        <section key={g.id} id={g.id} className="cm-sec" aria-labelledby={`${g.id}-h`}>
          <h2 id={`${g.id}-h`} className="serif cm-sec__h" data-jump tabIndex={-1}>
            {g.label} <span className="cm-sec__n">{g.items.length} {g.items.length === 1 ? 'item' : 'items'}</span>
          </h2>
          <ShowMore items={g.items} phone={6} desktop={10} noun={`items in ${g.label}`} keepOpen={!!query}>{(vis) => (
<ul className="clx-rows">
            {vis.map((p) => <ProductRow key={p.id} product={p} onOpen={setSelected} />)}
          </ul>
)}</ShowMore>
        </section>
      ))}

      {query && !found && (
        <EmptyState kind="no-results" title={`No “${q.trim()}” on the menu`} description="Try pandesal, ensaymada, ube or kape."
          action={<Button variant="secondary" onClick={() => setQ('')}>Clear search</Button>} />
      )}
    </div>

    <ProductSheet product={selected} onClose={() => setSelected(null)} />
    <BagBar />
  </>);
}
