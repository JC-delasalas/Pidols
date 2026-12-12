'use client';
// HQ portal · Team and access (HQ admins only): change roles and switch accounts on or off
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { HqShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Avatar, Skeleton, Switch } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { api, ROLE_LABEL, ROLE_SUMMARY, type Role } from '@/services';
import '@/styles/pages/partnerportal.css';

const ROLES = Object.keys(ROLE_LABEL) as Role[];

export default function HqTeam() {
  useTitle('Team and access');
  const { session } = useAuth();
  const toast = useToast();
  const { data: users } = useApi(() => api.hq.users(), []);
  const [busy, setBusy] = useState<string>();
  const run = async (id: string, fn: () => Promise<unknown>, msg: string) => {
    setBusy(id);
    try { await fn(); toast({ tone: 'success', title: msg }); } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(undefined);
  };
  return (
    <HqShell page="partnerportal" active="team" heading="Team and access">
      <div className="hq-pad" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44 }}>Team and access</h1>
        <p style={{ margin: 0, fontSize: 15, maxWidth: 720 }}>Change what each demo account can do. Changes take effect the next time that person opens a screen. You can’t change your own role or switch off your own account.</p>
        <div className="tile" style={{ padding: 0 }}>
          {!users ? <div style={{ padding: 20 }}><Skeleton lines={6} /></div> : (
            <div className="tbl-wrap" tabIndex={0} role="region" aria-label="Table, scroll sideways to see every column">
              <table className="tbl">
                <caption className="sr-only">Team members and their roles</caption>
                <thead><tr><th scope="col">Person</th><th scope="col">Role</th><th scope="col">What they can do</th><th scope="col">Account on</th></tr></thead>
                <tbody>
                  {users.map((u) => {
                    const me = u.id === session?.user.id;
                    return (
                      <tr key={u.id}>
                        <th scope="row" style={{ fontWeight: 400 }}><div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Avatar name={u.name} size={36} /><div><b>{u.name}</b>{me && ' (you)'}<br /><span style={{ fontSize: 13, color: 'var(--crust)' }}>{u.email}</span></div></div></th>
                        <td>
                          <label className="sr-only" htmlFor={`role-${u.id}`}>Role for {u.name}</label>
                          <select id={`role-${u.id}`} className="native-select" value={u.role} disabled={me || busy === u.id}
                            onChange={(e) => run(u.id, () => api.hq.setUserRole(u.id, e.target.value as Role), `${u.name} is now ${ROLE_LABEL[e.target.value as Role]}`)}>
                            {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                          </select>
                        </td>
                        <td style={{ maxWidth: 320 }}>{ROLE_SUMMARY[u.role]}</td>
                        <td><Switch label={`${u.name} can sign in`} checked={u.active} disabled={me || busy === u.id} onChange={(v: boolean) => run(u.id, () => api.hq.setUserActive(u.id, v), v ? `${u.name} can sign in again` : `${u.name} is switched off`)} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </HqShell>
  );
}
