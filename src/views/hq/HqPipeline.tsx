'use client';
// HQ portal · Franchise pipeline: applications from the website form and site approvals
import { HqShell } from '@/components/layout/Shells';
import { EmptyState, Skeleton, StatusPill } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { api, type FranchiseApplication } from '@/services';
import { PKG, SiteDecision, Timeline } from './common';
import '@/styles/pages/partnerportal.css';

const SITE: Record<string, string> = { own: 'Owns a site', lease: 'Leasing a site', looking: 'Still looking for a site' };
const pill = (a: FranchiseApplication) =>
  a.stage === 'site' ? (a.siteStatus === 'changes_requested' ? 'needs-action' : 'pending') : a.stage === 'inquiry' ? 'submitted' : a.stage === 'opening' ? 'pre-opening' : 'approved';

export default function HqPipeline() {
  useTitle('Franchise pipeline');
  const { data: apps } = useApi(() => api.hq.applications(), []);
  const { data: o } = useApi(() => api.hq.overview(), []);
  return (
    <HqShell page="partnerportal" active="pipeline" heading="Franchise pipeline">
      <div className="hq-pad" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44 }}>Franchise pipeline</h1>
        {o && (
          <ol className="grid-4" style={{ listStyle: 'none', margin: 0, padding: 0, gridTemplateColumns: 'repeat(5, minmax(0,1fr))' }} aria-label="Applications by stage">
            {o.funnel.map((f) => <li key={f.stage} className="tile" style={{ padding: 16 }}><p style={{ margin: 0, fontSize: 13, fontWeight: 700 }}>{f.label}</p><p className="disp num" style={{ fontSize: 34, marginTop: 6 }}>{f.n}</p></li>)}
          </ol>
        )}
        <p style={{ margin: 0, fontSize: 14 }}>New applications from the <a href="/franchise#apply" style={{ color: 'var(--red-ink)', fontWeight: 700 }}>website form</a> show up here. Older pipeline numbers are sample data.</p>
        {!apps ? <Skeleton lines={6} /> : !apps.length ? <EmptyState kind="first-use" icon="users" title="No applications yet" description="Applications from the website franchise form will show here." /> : (
          <div className="bento">
            {apps.map((a) => (
              <section key={a.id} className="tile span-4" aria-labelledby={`${a.id}-h`} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
                  <div><h2 id={`${a.id}-h`} className="serif" style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{a.name}</h2><p style={{ margin: '4px 0 0', fontSize: 13 }}>{a.id} · {PKG[a.packageId]} · {a.city}</p></div>
                  <StatusPill status={pill(a)} size="sm" />
                </div>
                <p style={{ margin: 0, fontSize: 14 }}>{SITE[a.site]}. Applied {dayLong(a.createdAt)}. {a.mobile}{a.email ? `, ${a.email}` : ''}</p>
                <Timeline app={a} />
                <SiteDecision app={a} onDecide={(d, n) => api.hq.decideSite(a.id, d, n)} />
              </section>
            ))}
          </div>
        )}
      </div>
    </HqShell>
  );
}
