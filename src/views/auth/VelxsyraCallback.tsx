'use client';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from '@/lib/router';
import { takeVelxsyraPkce } from '../../auth/AuthContext';
import { useTitle } from '../../hooks/useTitle';
import { api } from '../../services';
import { useAfterSignIn } from './SignIn';

/** Redirect URI for "Login with Velxsyra": checks state, exchanges the code (with the PKCE verifier) for a session. */
export default function VelxsyraCallback() {
  useTitle('Signing you in');
  const [q] = useSearchParams();
  const after = useAfterSignIn();
  const [err, setErr] = useState<string>();
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return; once.current = true;
    const saved = takeVelxsyraPkce();
    if (q.get('error')) return setErr('You cancelled signing in with Velxsyra.');
    if (!saved || saved.state !== q.get('state')) return setErr('This sign-in didn’t start here, so we stopped it to keep your account safe.');
    api.auth.exchangeVelxsyraCode(q.get('code') || '', saved.verifier).then((s) => after(s, saved.next)).catch((e) => setErr(e.message));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="vx-page">
      <main id="main" className="vx-card" aria-live="polite">
        <div className="vx-brand"><img src="/img/velxsyra-128.webp" alt="" width={48} height={48} /><span>Velxsyra</span></div>
        {err ? (<><h1>Couldn’t sign you in</h1><p>{err}</p><a className="vx-primary" href="/signin">Back to sign in</a></>) : (<h1>Signing you in to Pidol’s…</h1>)}
      </main>
    </div>
  );
}
