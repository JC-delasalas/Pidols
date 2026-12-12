'use client';
import { AppDownloadLink } from '@/components/pwa/InstallPrompt';
import { SHOW_FRANCHISE_CTA } from '../../lib/flags';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const LINKS = [['/menu', 'Menu'], ['#story', 'Our story'], ['#club', 'Bread Club'], ['#brands', 'Our brands'], ['#stores', 'Find a store'], ...(SHOW_FRANCHISE_CTA ? [['/franchise', 'Become a franchisee']] : [])];

/** The design hides the section links on small screens; this disclosure menu brings them back. */
export function MobileMenu({ signedIn, home, links = LINKS, signInLabel = 'Sign in' }: { signedIn: boolean; home: string; links?: string[][]; signInLabel?: string }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLUListElement>(null);
  // Keep the panel inside the screen wherever the button sits (it opens right-aligned under the button).
  useLayoutEffect(() => {
    const el = panel.current;
    if (!open || !el) return;
    el.style.translate = '';
    const r = el.getBoundingClientRect();
    const shift = r.left < 12 ? 12 - r.left : r.right > innerWidth - 12 ? innerWidth - 12 - r.right : 0;
    if (shift) el.style.translate = `${shift}px 0`;
  }, [open]);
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
        <ul id="mnav-panel" className="mnav__panel" ref={panel}>
          {links.map(([href, label]) => <li key={href}><a href={href} onClick={() => setOpen(false)}>{label}</a></li>)}
          <li><a href={home} onClick={() => setOpen(false)}>{signedIn ? 'Open my app' : signInLabel}</a></li>
          <li className="mnav__app"><AppDownloadLink className="app-dl--menu" /></li>
        </ul>
      )}
    </div>
  );
}
