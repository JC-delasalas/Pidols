'use client';
// Progressive disclosure for long lists: show the first few, let the last one peek, then "Show all N".
// Keeps the list's own semantics (ul/ol/div + its class), so it drops into any screen.
import { Children, isValidElement, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  /** How many to show before "Show all". */
  initial?: number;
  /** What the items are, for the button: "Show all 12 rewards". */
  noun?: string;
  /** The list element and its class, as the list had before. */
  as?: 'ul' | 'ol' | 'div';
  className?: string;
  /** Extra props for the list element (aria-label, role, ...). */
  listProps?: Record<string, unknown>;
  /** Collapse only on screens narrower than this (px); wider screens always show everything. */
  below?: number;
  /** Tone of the toggle on dark grounds. */
  tone?: 'light' | 'dark';
};

function useNarrower(px?: number) {
  return useSyncExternalStore(
    (l) => { if (!px) return () => {}; const m = matchMedia(`(max-width: ${px - 1}px)`); m.addEventListener('change', l); return () => m.removeEventListener('change', l); },
    () => (px ? matchMedia(`(max-width: ${px - 1}px)`).matches : true),
    () => !px, // server: collapse only lists without a breakpoint
  );
}

export function ShowMore({ children, initial = 3, noun = 'items', as = 'ul', className, listProps, below, tone = 'light' }: Props) {
  const narrow = useNarrower(below);
  const items = Children.toArray(children).filter(isValidElement);
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLElement>(null);
  const id = 'sm' + useId().replace(/:/g, '');
  const firstNew = useRef(false);
  const total = items.length;
  // A list only one or two longer than the cut shows in full: "Show all 4" to reveal one item is noise.
  const collapsible = narrow && total > initial + 1;
  const shown = collapsible && !open ? items.slice(0, initial) : items;

  useEffect(() => {
    if (!open || !firstNew.current) return;
    firstNew.current = false;
    // Move focus to the first item that just appeared, so keyboard and screen-reader users continue from there.
    const kids = [...(listRef.current?.children || [])] as HTMLElement[];
    kids.slice(initial).forEach((k) => k.classList.add('sm-new'));
    const el = kids[initial];
    if (el) { if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: false }); }
  }, [open, initial]);

  const List = as as 'ul';
  return (
    <div className={`sm${collapsible && !open ? ' is-peek' : ''}${open ? ' is-open' : ''}${tone === 'dark' ? ' sm--dark' : ''}`}>
      <List id={id} ref={listRef as never} className={className} {...listProps}>
        {shown}
      </List>
      {collapsible && (
        <button type="button" className="sm__toggle" aria-expanded={open} aria-controls={id}
          onClick={() => { firstNew.current = !open; setOpen(!open); if (open) listRef.current?.scrollIntoView({ block: 'nearest' }); }}>
          {open ? `Show fewer ${noun}` : `Show all ${total} ${noun}`}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="sm__chev"><path d="m6 9 6 6 6-6" /></svg>
        </button>
      )}
    </div>
  );
}

/** The same pattern for table rows (a list wrapper can't go inside a table): render `rows`, then `toggle` after the table. */
export function useShowMore<T>(items: T[], initial: number, noun: string, controls?: string) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open || !controls) return;
    // Focus the first newly shown row, as the list version does.
    const row = document.querySelector<HTMLElement>(`#${controls} tbody tr:nth-child(${initial + 1})`);
    if (row) { row.setAttribute('tabindex', '-1'); row.focus(); }
  }, [open, controls, initial]);
  const collapsible = items.length > initial + 1;
  const rows = collapsible && !open ? items.slice(0, initial) : items;
  const toggle = collapsible ? (
    <div className="sm">
      <button type="button" className="sm__toggle" aria-expanded={open} aria-controls={controls} onClick={() => setOpen(!open)}>
        {open ? `Show fewer ${noun}` : `Show all ${items.length} ${noun}`}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="sm__chev"><path d="m6 9 6 6 6-6" /></svg>
      </button>
    </div>
  ) : null;
  return { rows, toggle };
}
