'use client';
import { useState } from 'react';
import { useAfterSignIn } from '@/views/auth/SignIn';
import { Avatar } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { api, ROLE_LABEL, ROLE_SUMMARY } from '@/services';
import { useToast } from '@/components/feedback/Toasts';

/** One-tap demo sign-in for every role, so people can try each view of the app. */
export function DemoAccounts() {
  const { data: users, loading } = useApi(() => api.auth.listDemoAccounts(), []);
  const after = useAfterSignIn();
  const toast = useToast();
  const [busy, setBusy] = useState<string>();
  if (!loading && !users?.length) return null;
  return (
    <section className="demo" aria-labelledby="demo-h">
      <div className="demo__head">
        <h2 id="demo-h" className="serif">Try a demo account</h2>
        <p>Each one opens the app as a different role. Partner passwords are <b>pidols-demo</b>; the customer code is <b>123456</b>.</p>
      </div>
      <ul className="demo__list">
        {(users || []).map((u) => (
          <li key={u.id}>
            <button type="button" className="demo__acct" disabled={!!busy || !u.active} aria-busy={busy === u.id || undefined}
              onClick={async () => {
                setBusy(u.id);
                try { after(await api.auth.signInAsDemo(u.id)); }
                catch (e) { toast({ tone: 'danger', title: (e as Error).message }); setBusy(undefined); }
              }}>
              <Avatar name={u.name} size={40} />
              <span className="demo__who">
                <b>{u.name}</b>
                <span className={`role-chip role-chip--${u.role}`}>{ROLE_LABEL[u.role]}</span>
                <span className="demo__what">{u.active ? ROLE_SUMMARY[u.role] : 'Switched off by an HQ admin'}</span>
              </span>
              <span className="demo__go" aria-hidden="true">{busy === u.id ? '…' : '›'}</span>
              <span className="sr-only">, sign in as {u.name}</span>
            </button>
          </li>
        ))}
      </ul>
      {api.resetDemo && (
        <button type="button" className="linkish demo__reset" onClick={async () => { await api.resetDemo!(); toast({ tone: 'success', title: 'Demo data reset', description: 'Orders, plans and roles are back to how they started.' }); }}>
          Reset demo data
        </button>
      )}
    </section>
  );
}
