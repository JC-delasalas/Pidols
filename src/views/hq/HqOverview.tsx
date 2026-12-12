'use client';
// HQ portal · Network overview (PartnerPortal design canvas)
import { useMemo, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { HqShell } from '@/components/Shells';
import { BarChart, DataTable, Icon, KpiTile, LineChart, SegmentedControl, Skeleton } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/services';
import { SiteDecision, Timeline } from './common';
import '@/styles/pages/partnerportal.css';

export const BRANCH_COLS = [
  { key: 'name', header: 'Branch', width: 240, sortable: true, pin: 'left' },
  { key: 'franchisee', header: 'Franchisee', width: 240 },
  { key: 'type', header: 'Type', width: 110 },
  { key: 'status', header: 'Status', type: 'status', width: 140 },
  { key: 'sales', header: 'Net sales MTD', type: 'money', width: 150, sortable: true },
  { key: 'sellThrough', header: 'Sell-through', type: 'pct', width: 130, sortable: true },
  { key: 'wastage', header: 'Wastage', type: 'pct', width: 110, sortable: true },
  { key: 'audit', header: 'QA score', type: 'pct', width: 110, sortable: true },
];
const pts = (v: number) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(1) + ' pts';
const pct = (v: number) => (v * 100).toFixed(1) + '%';

export default function HqOverview() {
  useTitle('HQ overview');
  const { session } = useAuth();
  const { data: o } = useApi(() => api.hq.overview(), []);
  const { data: apps } = useApi(() => api.hq.applications(), []);
  const [region, setRegion] = useState('all');
  const br = useMemo(() => (o?.branches || []).filter((b) => region === 'all' || b.region === region), [o, region]);
  const open = br.filter((b) => b.status === 'open');
  const sales = br.reduce((a, b) => a + b.sales, 0);
  const avg = (k: 'sellThrough' | 'wastage') => (open.length ? open.reduce((a, b) => a + (b[k] || 0), 0) / open.length : 0);
  const pre = br.filter((b) => b.status === 'pre-opening').length;
  const max = Math.max(1, ...(o?.funnel || []).map((f) => f.n));
  const waiting = (apps || []).find((a) => a.stage === 'site' && a.siteStatus === 'waiting') || (apps || [])[0];
  const first = session?.user.name.split(' ')[0];
  const { data: comp } = useApi(() => api.compliance.network(), []);
  const { data: fees } = useApi(() => api.finance.allStatements(), []);
  const { data: supply } = useApi(() => api.supply.allOrders(), []);
  const { data: low } = useApi(() => api.supply.lowStock(), []);
  const { data: train } = useApi(() => api.training.network(), []);
  const { data: promos } = useApi(() => api.marketing.allPromos(), []);
  const { data: openings } = useApi(() => api.onboarding.summaries(), []);
  const { data: feedback } = useApi(() => api.comms.allFeedback(), []);
  const overdue = (fees || []).filter((f) => f.status === 'overdue');
  const health = [
    { href: '/hq/compliance', icon: 'clipboard-check', n: (comp || []).filter((c) => c.flag === 'non-compliant').length, label: 'branches non-compliant', sub: `${(comp || []).reduce((a, c) => a + c.inReview, 0)} documents waiting for review` },
    { href: '/hq/royalties', icon: 'hand-coins', n: overdue.length, label: 'royalty statements overdue', sub: overdue.length ? '₱' + Math.round(overdue.reduce((a, f) => a + f.total, 0)).toLocaleString('en-PH') + ' outstanding' : 'Everyone is paid up' },
    { href: '/hq/supply', icon: 'truck', n: (supply || []).filter((o) => o.status === 'submitted').length, label: 'supply orders to approve', sub: `${(low || []).length} branches low on core items` },
    { href: '/hq/training', icon: 'chef-hat', n: (train || []).reduce((a, t) => a + t.overdue, 0), label: 'overdue training assignments', sub: `${(train || []).filter((t) => t.completion < .8).length} branches under 80% complete` },
    { href: '/hq/marketing', icon: 'bookmark', n: (promos || []).filter((p) => p.status === 'submitted').length, label: 'local promos to approve', sub: ((n) => `${n} new message${n === 1 ? '' : 's'} from branches`)((feedback || []).filter((f) => f.status === 'new').length) },
    { href: '/hq/onboarding', icon: 'list-checks', n: (openings || []).length, label: 'branches getting ready to open', sub: ((n) => `${n} step${n === 1 ? '' : 's'} waiting for HQ`)((openings || []).reduce((a, o) => a + o.waiting, 0)) },
  ];
  const hour = new Date().getHours();

  return (
    <HqShell page="partnerportal" active="network" heading="Network overview">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22, padding: '8px 32px 40px' }} className="hq-pad">
        <section aria-labelledby="hq-h" style={{ position: 'relative', borderRadius: 30, overflow: 'hidden', minHeight: 230, display: 'flex', alignItems: 'flex-end', isolation: 'isolate', background: 'var(--oven)' }}>
          <img src="/img/bakeshop.webp" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 62%', zIndex: -2 }} />
          <div style={{ position: 'absolute', inset: 0, zIndex: -1, background: 'linear-gradient(90deg, rgba(20,10,6,.88) 0, rgba(20,10,6,.55) 45%, rgba(20,10,6,.1) 100%)' }} />
          <div style={{ padding: '32px 36px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--butter)' }}>Franchisor HQ, {new Date().toLocaleString('en-PH', { month: 'long' })} so far</p>
            <h1 id="hq-h" className="disp" style={{ fontSize: 'clamp(40px, 6vw, 64px)', color: 'var(--flour)' }}>Good {hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}, {first}.</h1>
            <p style={{ margin: 0, fontSize: 16, color: '#efe4da' }}>{open.length} branches baking today, {pre} getting ready to open. Figures are sample data.</p>
          </div>
        </section>
        <SegmentedControl tone="brand" label="Region" value={region} onChange={setRegion}
          options={[{ value: 'all', label: 'All regions' }, ...(o?.regions || []).map((r) => ({ value: r, label: r }))]} />
        {!o ? <Skeleton lines={8} /> : (
          <div className="bento">
            <div className="span-3"><KpiTile label="Net sales, MTD" value={'₱' + (sales / 1e6).toFixed(1) + 'M'} delta={0.064} /></div>
            <div className="span-3"><KpiTile label="Sell-through" value={pct(avg('sellThrough'))} delta={0.012} deltaFormat={pts} /></div>
            <div className="span-3"><KpiTile label="Wastage" value={pct(avg('wastage'))} delta={-0.004} goodWhen="down" deltaFormat={pts} /></div>
            <div className="span-3"><KpiTile label="Bread Club members" value={o.clubMembers.toLocaleString('en-PH')} delta={0.118} deltaLabel="vs last month" /></div>
            <section className="tile span-12" aria-labelledby="fh-h" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 id="fh-h" className="serif" style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>Franchise health</h2>
              <ul className="health">
                {health.map((h) => (
                  <li key={h.href}>
                    <a href={h.href}>
                      <span className="health__ico" aria-hidden="true"><Icon name={h.icon} size={20} /></span>
                      <span><b className="disp num">{h.n}</b> <span className="health__label">{h.label}</span></span>
                      <span className="health__sub">{h.sub}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            <div className="tile span-7">
              <LineChart title="Network net sales by month" subtitle="₱ millions" labels={o.monthly.labels} height={240}
                series={[{ id: 'ty', name: String(new Date().getFullYear()), data: o.monthly.thisYear }, { id: 'ly', name: String(new Date().getFullYear() - 1), data: o.monthly.lastYear, role: 'comparison' }]}
                yFormat={(v: number | null) => (v == null ? '—' : '₱' + v.toFixed(1) + 'M')} />
            </div>
            <div className="tile span-5">
              <BarChart title="Top branches, MTD" subtitle="Net sales" data={open.map((b) => ({ label: b.name, value: b.sales }))} valueFormat={(v: number) => '₱' + Math.round(v / 1000).toLocaleString('en-PH') + 'K'} maxRows={6} />
            </div>
            <section className="tile span-4" style={{ display: 'flex', flexDirection: 'column', gap: 16, background: 'var(--red)', color: '#fff' }} aria-labelledby="fp-h">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 16px', flexWrap: 'wrap' }}><h2 id="fp-h" className="serif" style={{ margin: 0, fontSize: 26, fontWeight: 800, whiteSpace: 'nowrap' }}>Franchise pipeline</h2><a className="lnk" href="/hq/pipeline" style={{ whiteSpace: 'nowrap' }}>Open pipeline</a></div>
              <ol className="funnel">
                {o.funnel.map((f) => <li key={f.stage}><span>{f.label}</span><span className="bar" style={{ width: Math.round((f.n / max) * 100) + '%' }} aria-hidden="true" /><b className="num" style={{ textAlign: 'right' }}>{f.n}</b></li>)}
              </ol>
              <p style={{ margin: 0, fontSize: 13, opacity: 0.92 }}>New this month: Counter {o.newThisMonth.counter}, Store {o.newThisMonth.store}, Depot {o.newThisMonth.depot}.</p>
            </section>
            <section className="tile span-4" style={{ display: 'flex', flexDirection: 'column', gap: 14 }} aria-labelledby="ap-h">
              <h2 id="ap-h" className="serif" style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>Waiting on you</h2>
              {waiting ? <><p style={{ margin: 0, fontSize: 14 }}><b>{waiting.name}</b>, {waiting.city} ({waiting.id})</p><Timeline app={waiting} /><SiteDecision app={waiting} onDecide={(d, n) => api.hq.decideSite(waiting.id, d, n)} /></> : <p>Nothing waiting.</p>}
            </section>
            <section className="tile span-4" style={{ padding: 0, overflow: 'hidden', background: 'var(--ube)', color: '#fff', display: 'flex', flexDirection: 'column' }} aria-labelledby="bc-h">
              <img src="/img/ube-ensaymada-640.webp" alt="" style={{ width: '100%', height: 150, objectFit: 'cover', objectPosition: '50% 45%', display: 'block', WebkitMaskImage: 'linear-gradient(180deg,#000 60%,transparent 100%)', maskImage: 'linear-gradient(180deg,#000 60%,transparent 100%)' }} />
              <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#ffd27a' }}>Premium Bread Club</p>
                <h2 id="bc-h" className="serif" style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{o.drop.name} drop</h2>
                <div style={{ display: 'flex', gap: 28 }}><div><span className="disp num" style={{ fontSize: 36 }}>{o.drop.preorders.toLocaleString('en-PH')}</span><p style={{ margin: '2px 0 0', fontSize: 13, color: '#e6dcf7' }}>pre-orders</p></div><div><span className="disp num" style={{ fontSize: 36 }}>{Math.round(o.drop.onTime * 100)}%</span><p style={{ margin: '2px 0 0', fontSize: 13, color: '#e6dcf7' }}>picked up on time</p></div></div>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45, color: '#ece3fa' }}>Busiest branch: {o.drop.busiest}.</p>
              </div>
            </section>
            <div className="tile span-12" style={{ padding: 10 }}>
              <DataTable caption="Branches" columns={BRANCH_COLS} rows={br.slice(0, 8)} selectable={false} />
              {br.length > 8 && <a className="lnk hq-more" href="/hq/branches">See all {br.length} branches</a>}
            </div>
          </div>
        )}
      </div>
    </HqShell>
  );
}
