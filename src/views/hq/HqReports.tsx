'use client';
// HQ portal · Unit reports: sales, cost and margin for every branch
import { useMemo, useState } from 'react';
import { HqShell } from '@/components/Shells';
import { BarChart, DataTable, EmptyState, KpiTile, SegmentedControl, Skeleton, TextField } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { pesoWhole } from '@/lib/format';
import { api, type UnitKpi } from '@/services';
import '@/styles/pages/partnerportal.css';
import '@/styles/pages/hqops.css';
import { LIMITS } from '@/lib/limits';

/** Ingredient cost (COGS) above this share of sales is flagged. */
const COST_TARGET = 0.42;
const pct = (v: number | null | undefined) => (v == null ? '—' : (v * 100).toFixed(1) + '%');
const signed = (v: number) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(1) + '%';

type Row = UnitKpi & { region: string; pace: number };

/** Share of the month gone, so month-to-date sales can be compared with a full last month. */
function monthShare() {
  const now = new Date();
  return now.getDate() / new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
}

function troubleReason(r: Row) {
  const out: string[] = [];
  if (r.cogsPct > COST_TARGET) out.push(`ingredient cost ${pct(r.cogsPct)}`);
  if (r.laborPct > 0.19) out.push(`labour ${pct(r.laborPct)}`);
  if ((r.wastagePct || 0) > 0.06) out.push(`wastage ${pct(r.wastagePct)}`);
  if (r.pace < -0.05) out.push(`sales ${signed(r.pace)} vs last month`);
  return out.length ? out.join(', ') : `margin ${pct(r.marginPct)}, the lowest in view`;
}
function winReason(r: Row) {
  const out = [`ingredient cost ${pct(r.cogsPct)}`];
  if (r.wastagePct != null) out.push(`wastage ${pct(r.wastagePct)}`);
  if (r.pace > 0.02) out.push(`sales ${signed(r.pace)} vs last month`);
  return out.join(', ');
}

const COLS = [
  { key: 'name', header: 'Branch', width: 220, sortable: true, pin: 'left' },
  { key: 'region', header: 'Region', width: 140, sortable: true },
  { key: 'sales', header: 'Sales MTD', type: 'money', width: 140, sortable: true },
  { key: 'pace', header: 'Pace vs last month', width: 160, sortable: true, align: 'right', sortValue: (r: Row) => r.pace,
    render: (r: Row) => <span style={{ color: r.pace < 0 ? '#a9090b' : '#1d6b35', fontWeight: 700 }}>{r.pace < 0 ? 'Down ' : 'Up '}{Math.abs(r.pace * 100).toFixed(1)}%</span> },
  { key: 'avgTicket', header: 'Avg ticket', type: 'money', width: 120, sortable: true },
  { key: 'cogsPct', header: 'Ingredient cost', type: 'pct', width: 140, sortable: true },
  { key: 'laborPct', header: 'Labour', type: 'pct', width: 110, sortable: true },
  { key: 'marginPct', header: 'Store margin', type: 'pct', width: 130, sortable: true },
  { key: 'wastagePct', header: 'Wastage', type: 'pct', width: 110, sortable: true },
  { key: 'sellThrough', header: 'Sell-through', type: 'pct', width: 130, sortable: true },
  { key: 'audit', header: 'QA score', type: 'pct', width: 110, sortable: true },
];

export default function HqReports() {
  useTitle('Unit reports');
  const { data: units, error } = useApi(() => api.finance.networkUnits(), []);
  const { data: o } = useApi(() => api.hq.overview(), []);
  const [region, setRegion] = useState('all');
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();

  const all: Row[] = useMemo(() => {
    const share = monthShare();
    const regionOf = new Map((o?.branches || []).map((b) => [b.id, b.region]));
    return (units || []).map((u) => ({ ...u, region: regionOf.get(u.branchId) || '—', pace: u.salesLastMonth ? u.sales / share / u.salesLastMonth - 1 : 0 }));
  }, [units, o]);
  const rows = all.filter((r) => (region === 'all' || r.region === region) && (!term || `${r.branchId} ${r.name}`.toLowerCase().includes(term)));

  const sales = rows.reduce((a, r) => a + r.sales, 0);
  const lastPace = rows.reduce((a, r) => a + r.salesLastMonth * monthShare(), 0);
  const avg = (k: 'marginPct' | 'cogsPct') => (rows.length ? rows.reduce((a, r) => a + r[k], 0) / rows.length : 0);
  const over = rows.filter((r) => r.cogsPct > COST_TARGET);
  const byMargin = [...rows].sort((a, b) => b.marginPct - a.marginPct);
  const winners = byMargin.slice(0, 3);
  const trouble = byMargin.length > 3 ? byMargin.slice(-3).reverse() : [];
  const bottom = byMargin[byMargin.length - 1];

  return (
    <HqShell page="partnerportal" active="reports" heading="Unit reports">
      <div className="hq-pad hq-ops" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44 }}>Unit reports</h1>
        <p className="note">How each open branch is doing this month: sales, costs and what is left after royalty and fees. Figures are sample data.</p>
        <div className="toolbar">
          <div className="grow">
            <TextField label="Search branches" maxLength={LIMITS.search} icon="search" type="search" value={q} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} hint="Name or code" />
          </div>
          <SegmentedControl tone="brand" label="Region" value={region} onChange={setRegion} options={[{ value: 'all', label: 'All regions' }, ...(o?.regions || []).map((r) => ({ value: r, label: r }))]} />
        </div>
        <p role="status" aria-live="polite" style={{ margin: 0, fontSize: 14 }}>{units ? `Showing ${rows.length} of ${all.length} branches` : ''}</p>

        {error ? <EmptyState kind="error" title="Couldn’t load unit reports" description={error.message} /> : !units ? <Skeleton lines={10} /> : !rows.length ? (
          <EmptyState kind="no-results" icon="search" title="No branches match" description="Try another region or clear the search." />
        ) : (
          <div className="bento">
            <div className="span-3"><KpiTile label="Network sales, MTD" value={'₱' + (sales / 1e6).toFixed(2) + 'M'} delta={lastPace ? sales / lastPace - 1 : undefined} deltaLabel="vs last month's pace" /></div>
            <div className="span-3"><KpiTile label="Average store margin" value={pct(avg('marginPct'))} footnote="After ingredients, labour, rent, royalty and fees" /></div>
            <div className="span-3"><KpiTile label="Average ingredient cost" value={pct(avg('cogsPct'))} goodWhen="down" footnote={`Target ${pct(COST_TARGET)} or less`} /></div>
            <div className="span-3"><KpiTile label="Branches over cost target" value={`${over.length} of ${rows.length}`} footnote={over.length ? over.map((r) => r.name).join(', ') : 'Every branch is on target'} /></div>

            <div className="tile span-7">
              <BarChart title="Store margin by branch" subtitle={`Highest highlighted${bottom ? `. Lowest: ${bottom.name}, ${pct(bottom.marginPct)}` : ''}`}
                data={byMargin.map((r) => ({ label: r.name, meta: r.branchId, value: Math.round(r.marginPct * 1000) / 10 }))}
                valueFormat={(v: number) => v.toFixed(1) + '%'} highlight={winners[0]?.name} maxRows={12} />
            </div>
            <div className="span-5" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <section className="tile" aria-labelledby="win-h" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 id="win-h" className="serif tile-h">Winners</h2>
                <ol className="rank">
                  {winners.map((r, i) => (
                    <li key={r.branchId}><span className="n" aria-hidden="true">{i + 1}</span><div><p><b>{r.name}</b>, margin {pct(r.marginPct)}</p><p className="muted">{winReason(r)}</p></div></li>
                  ))}
                </ol>
              </section>
              <section className="tile alert-card" aria-labelledby="trb-h" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 id="trb-h" className="serif tile-h">Trouble spots</h2>
                {trouble.length ? (
                  <ol className="rank">
                    {trouble.map((r, i) => (
                      <li key={r.branchId}><span className="n n--bad" aria-hidden="true">{i + 1}</span><div><p><b>{r.name}</b>, margin {pct(r.marginPct)}</p><p className="muted">{troubleReason(r)}</p></div></li>
                    ))}
                  </ol>
                ) : <p className="note">Not enough branches in view to compare. Pick “All regions”.</p>}
              </section>
            </div>

            <div className="tile span-12" style={{ padding: 10 }}>
              <DataTable caption="Unit results by branch" columns={COLS} rows={rows} getRowId={(r: Row) => r.branchId} selectable={false} height={520} />
            </div>
            <p className="note span-12 muted">Pace compares sales so far with last month’s sales over the same share of the month. Ingredient cost target is {pct(COST_TARGET)} of sales. Sales total: {pesoWhole(sales)}.</p>
          </div>
        )}
      </div>
    </HqShell>
  );
}
