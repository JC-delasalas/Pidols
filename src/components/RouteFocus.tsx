'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Single-page apps don't move focus on navigation. After each route change we move focus to the
 * page's main landmark (or the in-page target for #hash links) and announce the new title,
 * so keyboard and screen reader users land in the right place (WCAG 2.4.3, 4.1.3).
 */
export function RouteFocus() {
  // Pathname only: reading search params here would stop every page from rendering on the server.
  const pathname = usePathname() || '/';
  const first = useRef(true);
  const live = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => {
      const hash = window.location.hash;
      if (hash) {
        const el = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (el) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: false }); el.scrollIntoView(); return; }
      }
      window.scrollTo(0, 0);
      const main = document.getElementById('ph-main') || document.getElementById('main');
      main?.focus({ preventScroll: true });
      if (live.current) live.current.textContent = document.title;
    }, 60);
    return () => clearTimeout(t);
  }, [pathname]);
  return <div ref={live} className="sr-only" aria-live="polite" aria-atomic="true" />;
}
