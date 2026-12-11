'use client';
// HQ portal · Supply orders from branches to the commissary, plus branches running low
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { HqShell } from '@/components/Shells';
import { useToast } from '@/components/Toasts';
import { Button, EmptyState, Modal, SegmentedControl, Skeleton, StatusPill, TextField } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong, peso, pesoWhole, time } from '@/lib/format';
import { api, type SupplyOrder } from '@/services';
import '@/styles/pages/partnerportal.css';
import '@/styles/pages/hqops.css';
import { countHint, LIMITS } from '@/lib/limits';

type Filter = 'submitted' | 'approved' | 'dispatched' | 'delivered' | 'rejected' | 'all';
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'submitted', label: 'New' }, { value: 'approved', label: 'Approved' }, { value: 'dispatched', label: 'On the truck' },
  { value: 'delivered', label: 'Delivered' }, { value: 'rejected', label: 'Rejected' }, { value: 'all', label: 'All' },
];
const WORD: Record<SupplyOrder['status'], string> = { submitted: 'new', approved: 'approved', dispatched: 'on the truck', delivered: 'delivered', rejected: 'rejected' };

function OrderPill({ o }: { o: SupplyOrder }) {
  if (o.status === 'dispatched') return <StatusPill tone="info" icon="truck" size="sm">On the truck</StatusPill>;
  return <StatusPill status={o.status} size="sm" />;
}

function OrderCard({ o, allowed }: { o: SupplyOrder; allowed: boolean }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState<string | undefined>();
  const run = async (status: 'approved' | 'dispatched' | 'rejected', note?: string) => {
    setBusy(true);
    try {
      const r = await api.supply.advance(o.id, status, note);
      toast({
        tone: 'success',
        title: status === 'approved' ? `Order ${o.id} approved` : status === 'dispatched' ? `Order ${o.id} is on the truck` : `Order ${o.id} rejected`,
        description: status === 'approved' && r.eta ? `${o.branchName} expects it ${dayLong(r.eta)}.` : status === 'rejected' ? `${o.branchName} will see your reason.` : `${o.branchName} confirms when it arrives.`,
      });
      setOpen(false); setReason('');
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(false);
  };
  const reject = () => {
    if (!reason.trim()) { setErr('Say why, so the branch knows what to change.'); return; }
    setErr(undefined); run('rejected', reason.trim());
  };
  const why = `why-${o.id}`;
  return (
    <li className="tile order" aria-labelledby={`${o.id}-h`}>
      <div className="order__top">
        <div>
          <h3 id={`${o.id}-h`} className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{o.branchName} <span style={{ fontWeight: 600, fontSize: 15 }}>· {o.id}</span></h3>
          <p style={{ margin: '4px 0 0', fontSize: 14 }} className="muted">By {o.createdBy}, {dayLong(o.createdAt)} at {time(o.createdAt)}</p>
        </div>
        <OrderPill o={o} />
      </div>
      <ul className="order__lines" aria-label="Items">
        {o.lines.map((l) => <li key={l.itemId}><span>{l.name}</span><span className="num">{l.qty} {l.unit} × {peso(l.unitPrice)} = <b>{pesoWhole(l.qty * l.unitPrice)}</b></span></li>)}
      </ul>
      <p style={{ margin: 0, fontSize: 15 }}><b>Total {pesoWhole(o.total)}</b>{o.eta && o.status !== 'delivered' && o.status !== 'rejected' ? `. Arrives around ${dayLong(o.eta)}.` : '.'}</p>
      {o.note && <p style={{ margin: 0, fontSize: 14 }}><b>Note:</b> {o.note}</p>}
      <details>
        <summary style={{ cursor: 'pointer', fontSize: 14, fontWeight: 700, minHeight: 24 }}>History ({o.history.length})</summary>
        <ol className="order__hist" style={{ marginTop: 8 }}>
          {o.history.map((h, i) => <li key={i}>{dayLong(h.at)} {time(h.at)}: {h.label}{h.actor ? ` (${h.actor})` : ''}</li>)}
        </ol>
      </details>
      {(o.status === 'submitted' || o.status === 'approved') && (
        <>
          <div className="actions">
            {o.status === 'submitted' && <>
              <Button icon="circle-check" loading={busy} disabled={!allowed} aria-describedby={allowed ? undefined : why} onClick={() => run('approved')}>Approve order</Button>
              <Button variant="secondary" disabled={!allowed || busy} aria-describedby={allowed ? undefined : why} onClick={() => setOpen(true)}>Reject</Button>
            </>}
            {o.status === 'approved' && <Button icon="truck" loading={busy} disabled={!allowed} aria-describedby={allowed ? undefined : why} onClick={() => run('dispatched')}>Mark dispatched</Button>}
          </div>
          {!allowed && <p id={why} className="locked-note">Your role can see supply orders but can’t approve or dispatch them. Ask an HQ manager.</p>}
        </>
      )}
      <Modal open={open} title={`Reject order ${o.id}?`} description={`${o.branchName}, ${pesoWhole(o.total)}`} onClose={() => setOpen(false)}
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Keep order</Button><Button variant="danger" loading={busy} onClick={reject}>Reject order</Button></>}>
        <TextField label="Reason" maxLength={LIMITS.note} multiline rows={3} value={reason} error={err} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setReason(e.target.value)} hint={countHint(reason, LIMITS.note, "The branch sees this. For example: flour is on allocation this week, order 10 sacks or fewer.")} />
      </Modal>
    </li>
  );
}

export default function HqSupply() {
  useTitle('Supply orders');
  const { can } = useAuth();
  const allowed = can('hq:approve');
  const { data: orders, error } = useApi(() => api.supply.allOrders(), []);
  const { data: low } = useApi(() => api.supply.lowStock(), []);
  const [filter, setFilter] = useState<Filter>('submitted');
  const count = (f: Filter) => (orders || []).filter((o) => f === 'all' || o.status === f).length;
  const shown = (orders || []).filter((o) => filter === 'all' || o.status === filter).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  return (
    <HqShell page="partnerportal" active="supply" heading="Supply orders">
      <div className="hq-pad hq-ops" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44 }}>Supply orders</h1>
        <p className="note">Branches order flour, fillings and packaging from the commissary. Approve new orders, then mark them dispatched when the truck leaves.</p>
        <SegmentedControl tone="brand" label="Show orders" value={filter} onChange={(v: string) => setFilter(v as Filter)}
          options={FILTERS.map((f) => ({ value: f.value, label: orders ? `${f.label} (${count(f.value)})` : f.label }))} />
        <p role="status" aria-live="polite" style={{ margin: 0, fontSize: 14 }}>{orders ? `${shown.length} ${filter === 'all' ? '' : WORD[filter] + ' '}order${shown.length === 1 ? '' : 's'}` : ''}</p>
        <div className="split">
          <section aria-labelledby="ord-h" style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
            <h2 id="ord-h" className="sr-only">Orders</h2>
            {error ? <EmptyState kind="error" title="Couldn’t load orders" description={error.message} />
              : !orders ? <Skeleton lines={8} />
              : !shown.length ? <EmptyState kind={filter === 'submitted' ? 'done' : 'no-results'} icon="truck" title={filter === 'submitted' ? 'No new orders' : 'No orders here'} description={filter === 'submitted' ? 'Every order has been looked at. Nice one.' : 'Pick another filter to see more.'} />
              : <ul className="orders">{shown.map((o) => <OrderCard key={o.id} o={o} allowed={allowed} />)}</ul>}
          </section>
          <section className="tile warn-card" aria-labelledby="low-h" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 id="low-h" className="serif tile-h">Branches low on core items</h2>
            {!low ? <Skeleton lines={5} /> : !low.length ? <p className="note">Every open branch has enough core stock.</p> : (
              <ul className="list-rows">
                {low.map((b) => (
                  <li key={b.branchId} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                    <p style={{ margin: 0 }}><b>{b.name}</b> <span className="muted" style={{ fontSize: 13 }}>{b.branchId}</span></p>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {b.items.map((it) => (
                        <li key={it.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', fontSize: 14 }}>
                          <span>{it.name}: {it.onHand} on hand, reorder at {it.reorderPoint}</span>
                          {it.status === 'out' ? <StatusPill tone="danger" icon="circle-x" size="sm">Out</StatusPill> : <StatusPill tone="warning" icon="triangle-alert" size="sm">Low</StatusPill>}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </HqShell>
  );
}
