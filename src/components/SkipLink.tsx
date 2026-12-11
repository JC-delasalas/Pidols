'use client';
export function SkipLink({ target = 'main' }: { target?: string }) {
  return <a className="skip-link" href={`#${target}`} onClick={(e) => { e.preventDefault(); const el = document.getElementById(target); el?.focus(); el?.scrollIntoView(); }}>Skip to main content</a>;
}
