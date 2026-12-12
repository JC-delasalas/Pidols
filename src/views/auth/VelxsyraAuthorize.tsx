'use client';
// Stand-in for Velxsyra's hosted sign-in and consent page (mock identity provider).
// In production the "Login with Velxsyra" button sends people to Velxsyra's real authorize URL instead.
import { useState } from 'react';
import { useSearchParams } from '@/lib/router';
import { useApi } from '../../hooks/useApi';
import { useTitle } from '../../hooks/useTitle';
import { api } from '../../services';

export default function VelxsyraAuthorize() {
  useTitle('Sign in with Velxsyra');
  const [q] = useSearchParams();
  const { data: ids } = useApi(() => api.auth.velxsyraIdentities(), []);
  const [pick, setPick] = useState<string>();
  const [busy, setBusy] = useState(false);
  const state = q.get('state') || '', challenge = q.get('code_challenge') || '', redirect = '/auth/velxsyra/callback'; // never the redirect_uri parameter: it would be an open redirect
  const back = (params: Record<string, string>) => {
    const u = new URL(redirect, location.origin);
    Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
    location.assign(u.pathname + u.search);
  };
  const asked = q.get('redirect_uri');
  const valid = state && challenge && q.get('client_id') === 'pidols-web' && (!asked || asked === location.origin + redirect || asked === redirect);
  return (
    <div className="vx-page">
      <main id="main" className="vx-card" aria-labelledby="vx-h">
        <div className="vx-brand"><img src="/img/velxsyra-128.webp" alt="" width={48} height={48} /><span>Velxsyra</span></div>
        {!valid ? (
          <>
            <h1 id="vx-h">This sign-in link isn’t valid</h1>
            <p>Go back to Pidol’s and choose Login with Velxsyra again.</p>
            <a className="vx-primary" href="/signin">Back to Pidol’s</a>
          </>
        ) : (
          <form onSubmit={async (e) => { e.preventDefault(); if (!pick) return; setBusy(true); back({ code: await api.auth.velxsyraIssueCode(pick, challenge), state }); }}>
            <h1 id="vx-h">Sign in to Pidol’s Bakeshop</h1>
            <p className="vx-sub">Pidol’s Bakeshop will get your name, email and profile picture. You can remove its access any time in your Velxsyra account.</p>
            <fieldset className="vx-ids">
              <legend>Choose a Velxsyra account <span className="vx-demo">Demo</span></legend>
              {(ids || []).map((i) => (
                <label key={i.sub} className="vx-id">
                  <input type="radio" name="vx" value={i.sub} checked={pick === i.sub} onChange={() => setPick(i.sub)} />
                  <span className="vx-av" aria-hidden="true">{i.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
                  <span><b>{i.name}</b><span>{i.email}</span></span>
                </label>
              ))}
            </fieldset>
            <div className="vx-actions">
              <button type="button" className="vx-secondary" onClick={() => back({ error: 'access_denied', state })}>Cancel</button>
              <button type="submit" className="vx-primary" disabled={!pick || busy} aria-busy={busy || undefined}>{busy ? 'Signing in…' : 'Continue'}</button>
            </div>
            <p className="vx-fine">This is a mock of Velxsyra’s sign-in for the demo. No password is needed.</p>
          </form>
        )}
      </main>
    </div>
  );
}
