'use client';
// Progressive disclosure for long lists: show a few, then "Show all N …".
// Usage: <ShowMore items={rows} phone={3} desktop={6} noun="rewards">{(shown) => <ul>{shown.map(...)}</ul>}</ShowMore>
// Expands in place, moves focus to the first newly shown item, and offers "Show fewer".
import { Children, useEffect, useId, useRef, useState, type ReactNode } from 'react';


export function useWide(query = '(min-width: 768px)') {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setWide(mq.matches); on();
    mq.addEventListener('change', on); return () => mq.removeEventListener('change', on);
  }, [query]);
  return wide;
}

export function ShowMore<T>({ items, phone = 3, desktop = 6, minShown = 0, noun = 'items', keepOpen = false, wideQuery, className, children }: {
  items: T[];
  /** How many to show before "Show all" on phones and from 768 px up. */
  phone?: number;
  desktop?: number;
  /** Never hide fewer than this many (for example every urgent item, sorted first). */
  minShown?: number;
  /** Plural word for the button: "Show all 7 rewards". */
  noun?: string;
  /** Show everything (for example while a search is active). */
  keepOpen?: boolean;
  /** Media query for the "desktop" count (default 768 px and up). */
  wideQuery?: string;
  className?: string;
  children: (shown: T[]) => ReactNode;
}) {
  const wide = useWide(wideQuery);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const id = 'sm' + useId().replace(/:/g, '');
  const limit = Math.max(wide ? desktop : phone, minShown);
  const collapsible = !keepOpen && items.length > limit + 1; // never hide a single item behind a button
  const expanded = open || !collapsible;
  const shown = expanded ? items : items.slice(0, limit);

  const toggle = () => {
    const opening = !open;
    setOpen(opening);
    if (opening) {
      requestAnimationFrame(() => {
        // The list's own items: direct children of the list element (not nested rows inside an item).
        const list = box.current?.querySelector('.sm__list > *');
        const all = list ? ([...list.children] as HTMLElement[]) : [];
        all.slice(limit).forEach((n) => n.classList.add('sm-new'));
        const el = all[limit];
        if (!el) return;
        const target = el.matches('a,button,input,select,textarea,[tabindex]') ? el : (el.querySelector<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])') ?? el);
        if (target === el && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: false });
      });
    } else {
      box.current?.scrollIntoView({ block: 'nearest' });
    }
  };

  return (
    <div ref={box} id={id} className={['sm', collapsible && !expanded && 'sm--collapsed', open && 'sm--open', className].filter(Boolean).join(' ')}>
      <div className="sm__list">{children(shown)}</div>
      {collapsible && (
        <button type="button" className="sm__btn" aria-expanded={expanded} aria-controls={id} onClick={toggle}>
          {expanded ? 'Show fewer' : `Show all ${items.length} ${noun}`}
          <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: expanded ? 'rotate(180deg)' : undefined }}><path d="m6 9 6 6 6-6" /></svg>
        </button>
      )}
    </div>
  );
}

/** Same, for hand-written children: <ShowMoreChildren className="grid" phone={3} noun="breads">…</ShowMoreChildren> */
export function ShowMoreChildren({ phone = 3, desktop = 99, noun = 'items', wideQuery, className, children }: {
  phone?: number; desktop?: number; noun?: string; wideQuery?: string; className?: string; children: ReactNode;
}) {
  const items = Children.toArray(children);
  return (
    <ShowMore items={items} phone={phone} desktop={desktop} noun={noun} wideQuery={wideQuery}>
      {(vis) => <div className={className}>{vis}</div>}
    </ShowMore>
  );
}
