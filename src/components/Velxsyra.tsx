'use client';
import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';

/** "Login with Velxsyra": starts the OAuth 2.0 + PKCE flow (mock identity provider for now). */
export function VelxsyraButton({ next, label = 'Login with Velxsyra' }: { next?: string; label?: string }) {
  const { startVelxsyra } = useAuth();
  const [busy, setBusy] = useState(false);
  return (
    <button type="button" className="vx-btn" aria-busy={busy || undefined} disabled={busy}
      onClick={async () => { setBusy(true); await startVelxsyra(next); }}>
      <img src="/img/velxsyra-64.webp" alt="" width={28} height={28} />
      <span>{busy ? 'Opening Velxsyra…' : label}</span>
    </button>
  );
}

/** "Powered by Velxsyra" badge for footers. */
export function PoweredByVelxsyra({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <a className={`vx-badge vx-badge--${tone}`} href="https://velxsyra.com" target="_blank" rel="noopener noreferrer">
      <img src="/img/velxsyra-64.webp" alt="" width={20} height={20} />
      <span>Powered by <b>Velxsyra</b></span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
