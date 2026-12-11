'use client';
import { SHOW_FRANCHISE_CTA } from '../../lib/flags';
import { useEffect, useRef, useState } from 'react';

const LINKS = [['/menu', 'Menu'], ['#story', 'Our story'], ['#club', 'Bread Club'], ['#brands', 'Our brands'], ['#stores', 'Find a store'], ...(SHOW_FRANCHISE_CTA ? [['/franchise', 'Become a franchisee']] : [])];

/** The design hides the section links on small screens; this disclosure menu brings them back. */
export function MobileMenu({ signedIn, home }: { signedIn: boolean; home: string }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    // Tapping anywhere outside the menu closes it.
    const away = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    addEventListener('keydown', esc); addEventListener('pointerdown', away);
    return () => { removeEventListener('keydown', esc); removeEventListener('pointerdown', away); };
  }, [open]);
  return (
    <div className="mnav" ref={box}>
      <button ref={btn} type="button" className="mnav__btn" aria-expanded={open} aria-controls="mnav-panel" onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path d={open ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
        <span>Menu</span>
      </button>
      {open && (
        <ul id="mnav-panel" className="mnav__panel">
          {LINKS.map(([href, label]) => <li key={href}><a href={href} onClick={() => setOpen(false)}>{label}</a></li>)}
          <li><a href={home} onClick={() => setOpen(false)}>{signedIn ? 'Open my app' : 'Sign in'}</a></li>
        </ul>
      )}
    </div>
  );
}
