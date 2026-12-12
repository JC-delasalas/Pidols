'use client';
// HQ portal · Royalties and fees: monthly statements for every branch, collections and reminders
import { useMemo, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { HqShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, EmptyState, KpiTile, Select, Skeleton, StatusPill } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong, pesoWhole } from '@/lib/format';
import { api, type FeeStatement } from '@/services';
import '@/styles/pages/partnerportal.css';
import '@/styles/pages/hqops.css';

const daysLate = (s: FeeStatement) => Math.max(0, Math.floor((Date.now() - +new Date(s.dueAt)) / 864e5));

function RemindButton({ s, allowed }: { s: FeeStatement; allowed: boolean }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  if (s.status !== 'due' && s.status !== 'overdue') return null;
  const run = async () => {
    setBusy(true);
    try {
      await api.finance.remind(s.id);
      toast({ tone: 'success', title: `Reminder sent to ${s.branchName}`, description: `For ${s.periodLabel}, ${pesoWhole(s.total)}.` });
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(false);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
      <Button size="sm" variant="secondary" icon="bell" loading={busy} disabled={!allowed} aria-describedby={allowed ? undefined : 'roy-why'} onClick={run}
        aria-label={`Send reminder to ${s.branchName} for ${s.periodLabel}`}>Send reminder</Button>
      {s.remindedAt && <span style={{ fontSize: 13 }} className="muted">Reminded {dayLong(s.remindedAt)}</span>}
    </div>
  );
}

export default function HqRoyalties() {
  useTitle('Royalties and fees');
  const { can } = useAuth();
  const allowed = can('hq:approve');
  const { data: all, error } = useApi(() => api.finance.allStatements(), []);
  const periods = useMemo(() => {
    const m = new Map<string, string>();
    for (const s of all || []) if (!m.has(s.period)) m.set(s.period, s.periodLabel);
    return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [all]);
  const [picked, setPicked] = useState<string | undefined>();
  const period = picked ?? periods.find(([p]) => (all || []).some((s) => s.period === p && s.status !== 'upcoming'))?.[0] ?? periods[0]?.[0];
  const rows = (all || []).filter((s) => s.period === period);
  const billed = rows.reduce((a, s) => a + s.total, 0);
  const collected = rows.filter((s) => s.status === 'paid').reduce((a, s) => a + s.total, 0);
  const overdueHere = rows.filter((s) => s.status === 'overdue');
  const overdueAll = (all || []).filter((s) => s.status === 'overdue').sort((a, b) => +new Date(a.dueAt) - +new Date(b.dueAt));
  const label = periods.find(([p]) => p === period)?.[1] || '';

  return (
    <HqShell page="partnerportal" active="royalties" heading="Royalties and fees">
      <div className="hq-pad hq-ops" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44 }}>Royalties and fees</h1>
        {error ? <EmptyState kind="error" title="Couldn’t load statements" description={error.message} /> : !all ? <Skeleton lines={10} /> : !all.length ? (
          <EmptyState kind="first-use" icon="receipt" title="No statements yet" description="Statements are issued on the 1st of each month for the month before." />
        ) : (
          <>
            <div className="toolbar">
              <div style={{ flex: '0 1 280px', minWidth: 0 }}>
                <Select label="Sales month" value={period} onChange={(v: string) => setPicked(v)} options={periods.map(([value, l]) => ({ value, label: l }))} />
              </div>
            </div>
            {!allowed && <p id="roy-why" className="locked-note">Your role can see royalty statements but can’t send reminders. Ask an HQ manager.</p>}
            <div className="bento">
              <div className="span-3"><KpiTile label={`Billed for ${label}`} value={pesoWhole(billed)} footnote={`${rows.length} statements`} /></div>
              <div className="span-3"><KpiTile label="Collected" value={pesoWhole(collected)} footnote={billed ? `${Math.round((collected / billed) * 100)}% of billed` : undefined} /></div>
              <div className="span-3"><KpiTile label="Outstanding" value={pesoWhole(billed - collected)} footnote={`${rows.filter((s) => s.status !== 'paid').length} not paid yet`} /></div>
              <div className="span-3"><KpiTile label="Overdue, all months" value={String(overdueAll.length)} footnote={overdueAll.length ? `${overdueHere.length ? `${overdueHere.length} from this month. ` : ''}Past the 15th and not paid` : 'Everyone is paid up'} /></div>

              <section className="tile span-12" aria-labelledby="st-h" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 id="st-h" className="serif tile-h">Statements for {label}</h2>
                <div className="tbl-wrap" tabIndex={0} role="region" aria-label="Table, scroll sideways to see every column">
                  <table className="tbl">
                    <caption className="sr-only">Royalty and fee statements for {label}, one row per branch</caption>
                    <thead>
                      <tr><th scope="col">Branch</th><th scope="col">Net sales</th><th scope="col">Royalty</th><th scope="col">Marketing fund</th><th scope="col">Tech fee</th><th scope="col">Total</th><th scope="col">Due</th><th scope="col">Status</th><th scope="col">Paid</th><th scope="col"><span className="sr-only">Actions</span></th></tr>
                    </thead>
                    <tbody>
                      {rows.map((s) => (
                        <tr key={s.id}>
                          <th scope="row" style={{ textTransform: 'none', letterSpacing: 0, fontSize: 14, color: '#24120c' }}>{s.branchName}<br /><span className="muted" style={{ fontWeight: 400, fontSize: 13 }}>{s.id}</span></th>
                          <td className="num">{pesoWhole(s.netSales)}<br /><span className="muted" style={{ fontSize: 13 }}>{s.salesSource === 'pos' ? 'From POS' : 'Entered by hand'}</span></td>
                          <td className="num">{pesoWhole(s.royalty)}</td>
                          <td className="num">{pesoWhole(s.marketingFund)}</td>
                          <td className="num">{pesoWhole(s.techFee)}</td>
                          <td className="num"><b>{pesoWhole(s.total)}</b></td>
                          <td>{dayLong(s.dueAt)}</td>
                          <td>{s.status === 'upcoming' ? <StatusPill tone="neutral" icon="clock" size="sm">Upcoming</StatusPill> : <StatusPill status={s.status} size="sm" />}</td>
                          <td>{s.paidAt ? <>{dayLong(s.paidAt)}<br /><span className="muted" style={{ fontSize: 13 }}>{[s.method, s.reference].filter(Boolean).join(', ref ')}</span></> : '—'}</td>
                          <td><RemindButton s={s} allowed={allowed} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className={`tile span-7${overdueAll.length ? ' alert-card' : ''}`} aria-labelledby="od-h" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 id="od-h" className="serif tile-h">Overdue across all months</h2>
                {overdueAll.length ? (
                  <ul className="list-rows">
                    {overdueAll.map((s) => (
                      <li key={s.id} style={{ flexWrap: 'wrap' }}>
                        <div className="grow" style={{ flexBasis: 200 }}>
                          <p style={{ margin: 0 }}><b>{s.branchName}</b>, {s.periodLabel}</p>
                          <p className="muted" style={{ margin: 0, fontSize: 14 }}>{pesoWhole(s.total)}, {daysLate(s)} day{daysLate(s) === 1 ? '' : 's'} late (due {dayLong(s.dueAt)})</p>
                        </div>
                        <RemindButton s={s} allowed={allowed} />
                      </li>
                    ))}
                  </ul>
                ) : <p className="note">Nothing overdue. Salamat to every branch!</p>}
              </section>
              <section className="tile span-5" aria-labelledby="fr-h" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 id="fr-h" className="serif tile-h">How fees are worked out</h2>
                <dl className="kv">
                  <dt>Royalty</dt><dd>5% of net sales</dd>
                  <dt>Marketing fund</dt><dd>2% of net sales</dd>
                  <dt>Tech fee</dt><dd>₱2,500 a month, flat</dd>
                  <dt>Due</dt><dd>On the 15th of the next month</dd>
                </dl>
                <p className="note muted">Net sales come from the branch POS when it is connected, or from the figure the franchisee enters. A statement turns overdue the day after it is due.</p>
              </section>
            </div>
          </>
        )}
      </div>
    </HqShell>
  );
}
