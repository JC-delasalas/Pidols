'use client';
// Partner app · Unit reports: the franchisee's branches side by side, against the Pidol's targets.
import { PartnerShell } from '@/components/Shells';
import { EmptyState, Icon, LineChart, Skeleton } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { pesoWhole } from '@/lib/format';
import { api, type UnitKpi } from '@/services';
import { useMyBranchIds } from './common';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerbiz.css';

const pct = (v: number) => (v * 100).toFixed(1) + '%';
const signedPct = (v: number) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(1) + '%';

/** Where this month is heading at today's pace, compared with all of last month. */
function pace(u: UnitKpi) {
  const now = new Date();
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const projected = (u.sales / Math.max(now.getDate(), 1)) * days;
  return u.salesLastMonth ? projected / u.salesLastMonth - 1 : 0;
}

type Metric = {
  key: string;
  label: string;
  get: (u: UnitKpi) => number | null;
  fmt: (v: number, u: UnitKpi) => string;
  better: 'high' | 'low';
  target?: number; // flag when above
};

const METRICS: Metric[] = [
  { key: 'sales', label: 'Sales this month to date', get: (u) => u.sales, fmt: (v) => pesoWhole(v), better: 'high' },
  { key: 'pace', label: 'Pace vs last month', get: (u) => pace(u), fmt: (v, u) => `${signedPct(v)} (last month ${pesoWhole(u.salesLastMonth)})`, better: 'high' },
  { key: 'tx', label: 'Transactions', get: (u) => u.transactions, fmt: (v) => v.toLocaleString('en-PH'), better: 'high' },
  { key: 'ticket', label: 'Average ticket', get: (u) => u.avgTicket, fmt: (v) => pesoWhole(v), better: 'high' },
  { key: 'cogs', label: 'Ingredient cost', get: (u) => u.cogsPct, fmt: pct, better: 'low', target: 0.42 },
  { key: 'labor', label: 'Labour', get: (u) => u.laborPct, fmt: pct, better: 'low', target: 0.2 },
  { key: 'rent', label: 'Rent', get: (u) => u.rentPct, fmt: pct, better: 'low' },
  { key: 'margin', label: 'Store margin', get: (u) => u.marginPct, fmt: pct, better: 'high' },
  { key: 'waste', label: 'Wastage', get: (u) => u.wastagePct, fmt: pct, better: 'low', target: 0.04 },
  { key: 'sell', label: 'Sell-through', get: (u) => u.sellThrough, fmt: (v) => Math.round(v * 100) + '%', better: 'high' },
  { key: 'audit', label: 'Audit score', get: (u) => u.audit, fmt: (v) => Math.round(v * 100) + '%', better: 'high' },
];

function monthLabels() {
  const now = new Date();
  return Array.from({ length: 12 }, (_, k) => new Date(now.getFullYear(), now.getMonth() - 11 + k, 1).toLocaleDateString('en-PH', { month: 'short' }));
}

export default function PartnerReports() {
  useTitle('Unit reports');
  const ids = useMyBranchIds();
  const { data: units, error } = useApi(() => api.finance.units(ids), [ids.join(',')]);
  const many = (units?.length || 0) > 1;

  const ranked = METRICS.map((m) => {
    const vals = (units || []).map((u) => m.get(u)).filter((v): v is number => v != null);
    const best = vals.length > 1 ? (m.better === 'high' ? Math.max(...vals) : Math.min(...vals)) : null;
    const worst = vals.length > 1 ? (m.better === 'high' ? Math.min(...vals) : Math.max(...vals)) : null;
    return { m, best: best === worst ? null : best, worst: best === worst ? null : worst };
  });
  const flags = (units || []).flatMap((u) => METRICS.filter((m) => m.target != null && (m.get(u) ?? 0) > m.target!).map((m) => `${u.name}: ${m.label.toLowerCase()} is ${pct(m.get(u)!)}, above the ${Math.round(m.target! * 100)}% target.`));

  return (
    <PartnerShell page="partnertoday" active="more" title="Unit reports" subtitle="Your branches side by side">
      <section aria-labelledby="rep-h" className="pb-hero">
        <h1 id="rep-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>Unit reports</h1>
        <p>This month to date{many ? `, ${units!.length} branches side by side` : ''}. Targets: ingredient cost under 42%, labour under 20%, wastage under 4%.</p>
      </section>

      <section className="card" aria-labelledby="cmp-h">
        <h2 id="cmp-h" className="serif pb-h2">{many ? 'Compare your branches' : 'Your branch'}</h2>
        {error ? <EmptyState compact kind="error" title="Couldn’t load the reports" description={error.message} /> : !units ? <Skeleton lines={8} /> : !units.length ? (
          <EmptyState compact icon="trending-up" title="No sales yet" description="Reports start after your first day of sales." />
        ) : (
          <>{many && <p className="pb-note">“Best” and “Needs attention” compare your branches. Swipe the table sideways to see every branch.</p>}
          <div className="tbl-wrap" tabIndex={0} role="region" aria-labelledby="cmp-cap">
            <table className="tbl pb-tbl">
              <caption id="cmp-cap">Metrics as rows, branches as columns.</caption>
              <thead>
                <tr><th scope="col">Metric</th>{units.map((u) => <th key={u.branchId} scope="col">{u.name}</th>)}</tr>
              </thead>
              <tbody>
                {ranked.map(({ m, best, worst }) => (
                  <tr key={m.key}>
                    <th scope="row">{m.label}{m.target != null && <><br /><span className="pb-meta" style={{ fontWeight: 400 }}>Target under {Math.round(m.target * 100)}%</span></>}</th>
                    {units.map((u) => {
                      const v = m.get(u);
                      if (v == null) return <td key={u.branchId}><span className="pb-meta">No data</span></td>;
                      const over = m.target != null && v > m.target;
                      return (
                        <td key={u.branchId}>
                          <span style={{ fontWeight: 700 }}>{m.fmt(v, u)}</span>
                          {over && <span className="pb-tag pb-bad"><Icon name="triangle-alert" size={12} />Over target</span>}
                          {v === best && <span className="pb-tag pb-good"><Icon name="circle-check" size={12} />Best</span>}
                          {v === worst && !over && <span className="pb-tag pb-bad"><Icon name="circle-alert" size={12} />Needs attention</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div></>
        )}
      </section>

      {units && units.length > 0 && (
        <section className="card" aria-labelledby="trend-h">
          <h2 id="trend-h" className="serif pb-h2">Net sales, last 12 months</h2>
          <LineChart title="Net sales by month" subtitle="This month is to date" labels={monthLabels()} height={220}
            series={units.map((u, i) => ({ id: u.branchId, name: u.name, data: u.trend, slot: ((i % 8) + 1) as 1 }))}
            yFormat={(v: number | null) => (v == null ? '—' : '₱' + Math.round(v / 1000).toLocaleString('en-PH') + 'K')} />
        </section>
      )}

      <section className="card" aria-labelledby="tips-h">
        <h2 id="tips-h" className="serif pb-h2">What to look at</h2>
        {flags.length > 0 && (
          <div className="pb-stack" role="status">
            {flags.map((f) => <p key={f} className="pb-note"><span className="pb-tag pb-bad"><Icon name="triangle-alert" size={12} />Over target</span> {f}</p>)}
          </div>
        )}
        <ul className="pb-stack" style={{ margin: 0, paddingLeft: 20 }}>
          <li>High ingredient cost usually means wastage or portioning. Check the wastage log and the recipe weights.</li>
          <li>Labour over 20%? Match crew shifts to the morning and afternoon rush, not the whole day.</li>
          <li>Low sell-through means you bake more than you sell. Trim the last batch of the day.</li>
          <li>A falling average ticket is a cue to push bundles and Bread Club pre-orders.</li>
        </ul>
      </section>
    </PartnerShell>
  );
}
