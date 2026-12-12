'use client';
// Partner app · Account: profile, branches, role and sign out
import { useAuth } from '@/auth/AuthContext';
import { InstallButton } from '@/components/pwa/InstallPrompt';
import { AndroidDownload } from '@/components/pwa/AndroidDownload';
import { PartnerShell } from '@/components/layout/Shells';
import { Avatar, Button } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { useNavigate } from '@/lib/router';
import { api, PERMISSIONS, ROLE_LABEL, ROLE_SUMMARY } from '@/services';
import '@/styles/pages/partnertoday.css';

const PERM_LABEL: Record<string, string> = {
  'branch:view': 'See branch screens', 'branch:operate': 'Run production, pack orders, log wastage', 'branch:finance': 'See sales and royalties',
  'hq:view': 'See the HQ portal', 'hq:approve': 'Approve franchise sites', 'hq:admin': 'Manage team access',
};

export default function PartnerAccount() {
  useTitle('Account');
  const nav = useNavigate();
  const { session, signOut } = useAuth();
  const { data: branches } = useApi(() => api.catalog.branches(), []);
  const u = session!.user;
  const mine = (branches || []).filter((b) => u.branchIds.includes('*') ? b.id === 'STB-01' : u.branchIds.includes(b.id));
  const perms = PERMISSIONS[u.role].filter((p) => PERM_LABEL[p]);

  return (
    <PartnerShell page="partnertoday" active="more" title="Account" subtitle={u.title}>
      <section aria-labelledby="me-h" style={{ background: 'var(--oven)', color: 'var(--flour)', borderRadius: 28, padding: 20, display: 'flex', gap: 14, alignItems: 'center' }}>
        <Avatar name={u.name} size={64} />
        <div>
          <h1 id="me-h" className="disp" style={{ fontSize: 30, color: 'var(--flour)' }}>{u.name}</h1>
          <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--flour-mute)' }}>{u.title}</p>
          <span className={`role-chip role-chip--${u.role}`} style={{ marginTop: 8 }}>{ROLE_LABEL[u.role]}</span>
        </div>
      </section>
      <section className="card" aria-labelledby="br-h">
        <h2 id="br-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{mine.length > 1 ? 'Your branches' : 'Your branch'}</h2>
        <ul className="list-rows">
          {mine.map((b) => <li key={b.id}><span className="grow"><b>Pidol’s {b.name}</b><br /><span style={{ fontSize: 13, color: 'var(--crust)' }}>{b.id}, {b.type}, {b.area}</span></span></li>)}
        </ul>
      </section>
      <section className="card" aria-labelledby="pm-h">
        <h2 id="pm-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>What you can do</h2>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--crust)' }}>{ROLE_SUMMARY[u.role]}</p>
        <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.6 }}>{perms.map((p) => <li key={p}>{PERM_LABEL[p]}</li>)}</ul>
        {u.role.startsWith('hq') && <Button variant="secondary" href="/hq">Open the HQ portal</Button>}
      </section>
      <section className="card" aria-labelledby="ap-h">
        <h2 id="ap-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>This device</h2>
        <p style={{ margin: 0, fontSize: 14 }}>Install the app on the branch tablet so the team can keep working when the internet drops.</p>
        <AndroidDownload />
        <InstallButton />
        <Button variant="danger" icon="log-out" onClick={async () => { await signOut(); nav('/signin', { replace: true }); }}>Sign out</Button>
      </section>
    </PartnerShell>
  );
}
