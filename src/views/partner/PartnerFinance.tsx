'use client';
// Partner app · Royalties and fees: this month's statement, recording a remittance, history and connected systems.
import { useState } from 'react';
import { PartnerShell } from '@/components/Shells';
import { useToast } from '@/components/Toasts';
import { Button, EmptyState, Modal, Select, Skeleton, StatusPill, TextField } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong, peso, pesoWhole, time } from '@/lib/format';
import { api, type FeeStatement, type Integration } from '@/services';
import { BranchSwitcher } from './BranchSwitcher';
import { useBranchId } from './common';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerbiz.css';
import { ShowMore } from '@/components/ShowMore';

const METHODS = ['Bank transfer', 'GCash for Business', 'Maya Business', 'Check deposit'].map((m) => ({ value: m, label: m }));

function StatementPill({ s }: { s: FeeStatement }) {
  if (s.status === 'upcoming') return <StatusPill tone="info" icon="calendar" size="sm">Upcoming</StatusPill>;
  return <StatusPill status={s.status} size="sm" />;
}

function IntegrationPill({ it }: { it: Integration }) {
  if (it.status === 'connected') return <StatusPill tone="success" icon="circle-check" size="sm">Connected</StatusPill>;
  if (it.status === 'error') return <StatusPill tone="danger" icon="triangle-alert" size="sm">Needs attention</StatusPill>;
  return <StatusPill tone="neutral" icon="cloud-off" size="sm">Not connected</StatusPill>;
}

export default function PartnerFinance() {
  useTitle('Royalties and fees');
  const toast = useToast();
  const branchId = useBranchId();
  const { data: statements } = useApi(() => api.finance.statements(branchId), [branchId]);
  const { data: integrations } = useApi(() => api.finance.integrations(branchId), [branchId]);
  const [paying, setPaying] = useState<FeeStatement | null>(null);
  const [method, setMethod] = useState(METHODS[0].value);
  const [reference, setReference] = useState('');
  const [refError, setRefError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const open = (statements || []).filter((s) => s.status === 'due' || s.status === 'overdue');
  const dueNow = open.reduce((a, s) => a + s.total, 0);
  const current = (statements || []).find((s) => s.status !== 'paid') || statements?.[0];
  const history = (statements || []).filter((s) => s !== current);

  function startPay(s: FeeStatement) {
    setPaying(s); setMethod(METHODS[0].value); setReference(''); setRefError(undefined);
  }
  async function savePayment() {
    if (!paying) return;
    if (!reference.trim()) { setRefError('Enter the reference number from your bank or e-wallet receipt.'); return; }
    setSaving(true);
    try {
      await api.finance.recordPayment(paying.id, { method, reference });
      toast({ tone: 'success', title: 'Payment recorded', description: 'HQ will match it with the bank. Salamat!' });
      setPaying(null);
    } catch (e) {
      toast({ tone: 'danger', title: (e as Error).message });
    } finally { setSaving(false); }
  }
  async function act(it: Integration, kind: 'connect' | 'disconnect' | 'sync') {
    setBusy(it.id + kind);
    try {
      if (kind === 'sync') await api.finance.syncIntegration(branchId, it.id);
      else await api.finance.setIntegration(branchId, it.id, kind === 'connect');
      toast({ tone: 'success', title: kind === 'sync' ? `${it.name} synced` : kind === 'connect' ? `${it.name} connected` : `${it.name} disconnected` });
    } catch (e) {
      toast({ tone: 'danger', title: (e as Error).message });
    } finally { setBusy(null); }
  }

  return (
    <PartnerShell page="partnertoday" active="more" title="Royalties and fees" subtitle="Statements and payments">
      <section aria-labelledby="fin-h" className="pb-hero">
        <h1 id="fin-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>Royalties and fees</h1>
        <BranchSwitcher tone="dark" />
        {statements ? (
          <div role="status">
            <p>Due now</p>
            <p className="pb-big" style={{ color: 'var(--butter)' }}>{pesoWhole(dueNow)}</p>
            <p>{open.length ? `${open.length} statement${open.length > 1 ? 's' : ''} to pay${open.some((s) => s.status === 'overdue') ? `, ${open.filter((s) => s.status === 'overdue').length} overdue` : ''}.` : 'Nothing to pay right now. Salamat!'}</p>
          </div>
        ) : <Skeleton lines={2} />}
      </section>

      <section className="card" aria-labelledby="cur-h">
        <h2 id="cur-h" className="serif pb-h2">Current statement</h2>
        {!statements ? <Skeleton lines={6} /> : !current ? (
          <EmptyState compact icon="receipt" title="No statements yet" description="Your first statement arrives after your first full month of sales." />
        ) : (
          <>
            <div className="pb-row">
              <span className="pb-grow"><b>{current.periodLabel}</b><br /><span className="pb-meta">Net sales {peso(current.netSales)}, {current.salesSource === 'pos' ? 'from your POS' : 'entered by hand'}</span></span>
              <StatementPill s={current} />
            </div>
            <div className="tbl-wrap" tabIndex={0} role="region" aria-label="Table, scroll sideways to see every column">
              <table className="tbl pb-tbl">
                <caption>What you owe for {current.periodLabel}</caption>
                <thead><tr><th scope="col">Fee</th><th scope="col" style={{ textAlign: 'right' }}>Amount</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Royalty ({Math.round(current.royaltyRate * 100)}% of net sales)</th><td style={{ textAlign: 'right' }}>{peso(current.royalty)}</td></tr>
                  <tr><th scope="row">Marketing fund ({Math.round(current.marketingRate * 100)}%)</th><td style={{ textAlign: 'right' }}>{peso(current.marketingFund)}</td></tr>
                  <tr><th scope="row">Technology fee</th><td style={{ textAlign: 'right' }}>{peso(current.techFee)}</td></tr>
                  <tr><th scope="row">Total</th><td style={{ textAlign: 'right', fontWeight: 800 }}>{peso(current.total)}</td></tr>
                </tbody>
              </table>
            </div>
            <dl className="kv">
              <dt>Due</dt><dd>{dayLong(current.dueAt)}{current.status === 'overdue' ? ' (overdue)' : ''}</dd>
              {current.paidAt && <><dt>Paid</dt><dd>{dayLong(current.paidAt)}, {current.method}, ref. {current.reference}</dd></>}
            </dl>
            {current.status !== 'paid' && (
              <>
                <p className="pb-note">Pay in your bank or e-wallet app first. Then record it here so HQ can match your payment.</p>
                <div className="pb-actions"><Button variant="primary" icon="hand-coins" onClick={() => startPay(current)}>Record payment</Button></div>
              </>
            )}
          </>
        )}
      </section>

      <section className="card" aria-labelledby="hist-h">
        <h2 id="hist-h" className="serif pb-h2">History</h2>
        {!statements ? <Skeleton lines={4} /> : !history.length ? <p className="pb-sub">No earlier statements.</p> : (
          <ShowMore items={history} phone={3} desktop={6} noun="statements">{(vis) => (
<ul className="list-rows">
            {vis.map((s) => (
              <li key={s.id} style={{ flexWrap: 'wrap' }}>
                <span className="grow"><b>{s.periodLabel}</b><br /><span className="pb-meta">{s.paidAt ? `Paid ${dayLong(s.paidAt)}${s.method ? `, ${s.method}` : ''}` : `Due ${dayLong(s.dueAt)}`}</span></span>
                <span className="num" style={{ fontWeight: 700 }}>{peso(s.total)}</span>
                <StatementPill s={s} />
                {(s.status === 'due' || s.status === 'overdue') && <Button size="sm" variant="secondary" onClick={() => startPay(s)}>Record payment<span className="sr-only"> for {s.periodLabel}</span></Button>}
              </li>
            ))}
          </ul>
)}</ShowMore>
        )}
      </section>

      <section className="card" aria-labelledby="int-h">
        <h2 id="int-h" className="serif pb-h2">Connected systems</h2>
        <p className="pb-sub">Connect your POS so net sales fill in by themselves, and your books so fees post automatically.</p>
        {!integrations ? <Skeleton lines={4} /> : !integrations.length ? <p className="pb-sub">No systems to connect for this branch yet.</p> : (
          <ul className="pb-list">
            {integrations.map((it) => (
              <li key={it.id} className="pb-box">
                <div className="pb-row">
                  <span className="pb-grow"><b>{it.name}</b><br /><span className="pb-meta">{it.description}</span></span>
                  <IntegrationPill it={it} />
                </div>
                {it.status === 'error' && it.detail && <p className="pb-err" role="note">{it.detail}</p>}
                <span className="pb-meta">{it.lastSync ? `Last synced ${dayLong(it.lastSync)}, ${time(it.lastSync)}` : 'Never synced'}</span>
                <div className="pb-actions">
                  {it.status === 'not-connected' ? (
                    <Button size="sm" variant="primary" loading={busy === it.id + 'connect'} onClick={() => act(it, 'connect')}>Connect<span className="sr-only"> {it.name}</span></Button>
                  ) : (
                    <>
                      <Button size="sm" variant="secondary" icon="refresh-cw" loading={busy === it.id + 'sync'} onClick={() => act(it, 'sync')}>Sync now<span className="sr-only"> {it.name}</span></Button>
                      <Button size="sm" variant="ghost" loading={busy === it.id + 'disconnect'} onClick={() => act(it, 'disconnect')}>Disconnect<span className="sr-only"> {it.name}</span></Button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal open={!!paying} onClose={() => setPaying(null)} title="Record payment"
        description={paying ? `${paying.periodLabel}: ${peso(paying.total)}. This records a payment you already made; it doesn’t move money.` : undefined}
        footer={<><Button variant="ghost" onClick={() => setPaying(null)}>Cancel</Button><Button variant="primary" loading={saving} onClick={savePayment}>Save payment</Button></>}>
        <div className="pb-stack">
          <Select label="How you paid" options={METHODS} value={method} onChange={(v: string) => setMethod(v)} />
          <TextField label="Reference number" hint="From your bank or e-wallet receipt" value={reference} error={refError}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setReference(e.target.value); setRefError(undefined); }} />
        </div>
      </Modal>
    </PartnerShell>
  );
}
