'use client';
// Partner app · Order supplies from the Pidol's commissary, and track the orders already sent.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { PartnerShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { ApprovalTimeline, Button, EmptyState, QuantityStepper, Skeleton, StatusPill, TextField } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLabel, dayLong, peso, pesoWhole, time } from '@/lib/format';
import { useSearchParams } from '@/lib/router';
import { api, type InventoryLine, type SupplyCategory, type SupplyOrder } from '@/services';
import { BranchSwitcher } from './BranchSwitcher';
import { useBranchId } from './common';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerfranchise.css';
import { ShowMore } from '@/components/ui/ShowMore';

export const CATEGORY: Record<SupplyCategory, string> = { dry: 'Dry goods', dairy: 'Dairy and fats', fillings: 'Fillings', packaging: 'Packaging', cleaning: 'Cleaning' };
const CATS = Object.keys(CATEGORY) as SupplyCategory[];

/** "Low" / "Out" pill for a stock line (nothing when stock is fine). */
export function StockPill({ status }: { status: InventoryLine['status'] }) {
  if (status === 'out') return <StatusPill tone="danger" icon="circle-x" size="sm">Out</StatusPill>;
  if (status === 'low') return <StatusPill tone="warning" icon="triangle-alert" size="sm">Low</StatusPill>;
  return null;
}

function OrderPill({ status }: { status: SupplyOrder['status'] }) {
  if (status === 'dispatched') return <StatusPill tone="info" icon="truck" size="sm">On the truck</StatusPill>;
  return <StatusPill status={status} size="sm" />;
}

export default function PartnerSupplies() {
  useTitle('Order supplies');
  const { can } = useAuth();
  const toast = useToast();
  const branchId = useBranchId();
  const [params] = useSearchParams();
  const operate = can('branch:operate');
  const { data: inv } = useApi(() => api.supply.inventory(branchId), [branchId]);
  const { data: orders } = useApi(() => api.supply.orders(branchId), [branchId]);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [receiving, setReceiving] = useState<string | null>(null);
  const prefilled = useRef(false);

  // A new branch starts a new order.
  useEffect(() => { setQty({}); setNote(''); prefilled.current = false; }, [branchId]);

  const low = useMemo(() => (inv || []).filter((i) => i.status !== 'ok'), [inv]);
  const addLow = () => setQty((q) => { const n = { ...q }; for (const i of low) n[i.id] = Math.max(n[i.id] || 0, i.suggested); return n; });

  useEffect(() => {
    if (!inv || prefilled.current || params.get('prefill') !== 'low') return;
    prefilled.current = true;
    if (low.length) addLow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inv]);

  const chosen = (inv || []).filter((i) => (qty[i.id] || 0) > 0);
  const units = chosen.reduce((a, i) => a + qty[i.id], 0);
  const total = chosen.reduce((a, i) => a + qty[i.id] * i.price, 0);

  const send = async () => {
    setBusy(true);
    try {
      const o = await api.supply.placeOrder(branchId, chosen.map((i) => ({ itemId: i.id, qty: qty[i.id] })), note);
      toast({ tone: 'success', title: `Order ${o.id} sent to the commissary`, description: 'You’ll see it here once it’s approved. Salamat!' });
      setQty({}); setNote('');
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(false);
  };

  const receive = async (o: SupplyOrder) => {
    setReceiving(o.id);
    try {
      await api.supply.receive(o.id);
      toast({ tone: 'success', title: `Order ${o.id} received`, description: 'The items were added to your stock.' });
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setReceiving(null);
  };

  return (
    <PartnerShell page="partnertoday" active="stock" title="Order supplies" subtitle="From the commissary">
      <section aria-labelledby="sp-h" className="pf-hero">
        <h1 id="sp-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>Order supplies</h1>
        <p role="status">{inv ? (low.length ? `${low.length} ${low.length === 1 ? 'item is' : 'items are'} low or out at this branch.` : 'Everything is above its reorder point.') : 'Checking your stock…'}</p>
        <BranchSwitcher tone="dark" />
      </section>

      {!operate && <p className="locked-note">You can see stock and orders, but only the franchisee or branch team can place an order.</p>}

      {!inv ? <section className="card" aria-label="Loading items"><Skeleton lines={8} /></section> : (
        <>
          {operate && (
            <section className="card" aria-labelledby="quick-h">
              <h2 id="quick-h" className="serif pf-h2">Quick fill</h2>
              <p className="pf-sub">Adds the amount that brings each low or out item back up to its par level. You can change any of them after.</p>
              <div><Button variant="secondary" icon="plus" disabled={!low.length} onClick={addLow}>Add everything that’s low</Button></div>
            </section>
          )}
          {CATS.map((c) => {
            const items = inv.filter((i) => i.category === c);
            if (!items.length) return null;
            return (
              <section key={c} className="card" aria-labelledby={`cat-${c}`}>
                <h2 id={`cat-${c}`} className="serif pf-h2">{CATEGORY[c]}</h2>
                <ul className="pf-list">
                  {items.map((i) => (
                    <li key={i.id} className="pf-item">
                      <div className="pf-row pf-row--between">
                        <span className="pf-item__name">{i.name}</span>
                        <StockPill status={i.status} />
                      </div>
                      <p className="pf-sub num">{peso(i.price)} per {i.unit}. On hand <b>{i.onHand}</b> of {i.par} par{i.leadDays ? `, arrives in about ${i.leadDays} ${i.leadDays === 1 ? 'day' : 'days'}` : ''}.</p>
                      {operate && (
                        <div className="pf-row">
                          <QuantityStepper label={`${i.name} to order (${i.unit})`} labelHidden value={qty[i.id] || 0} min={0} max={99}
                            onChange={(v: number) => setQty((q) => ({ ...q, [i.id]: v }))} />
                          {i.suggested > 0 && <span className="pf-sub">Suggested: {i.suggested}</span>}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {operate && (
            <section className="card pf-summary" aria-labelledby="sum-h">
              <div className="pf-row pf-row--between">
                <h2 id="sum-h" className="serif pf-h2">Your order</h2>
                <div role="status" aria-live="polite" style={{ textAlign: 'right' }}>
                  <p className="pf-total">{pesoWhole(total)}</p>
                  <p className="pf-sub">{chosen.length} {chosen.length === 1 ? 'item' : 'items'}, {units} {units === 1 ? 'unit' : 'units'}</p>
                </div>
              </div>
              {chosen.length > 0 && (
                <>
                  <TextField label="Note for the commissary" optional hint="For example, a delivery time that works for you." value={note}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNote(e.target.value)} />
                  <div className="pf-row">
                    <Button icon="truck" loading={busy} onClick={send}>Send order to commissary</Button>
                    <Button variant="ghost" disabled={busy} onClick={() => setQty({})}>Clear</Button>
                  </div>
                </>
              )}
              {!chosen.length && <p className="pf-sub">Use the + buttons to add items. HQ approves the order, then it goes on the next truck.</p>}
            </section>
          )}
        </>
      )}

      <section className="card" aria-labelledby="ord-h">
        <h2 id="ord-h" className="serif pf-h2">Your orders</h2>
        {!orders ? <Skeleton lines={4} /> : !orders.length ? (
          <EmptyState compact kind="first-use" icon="truck" title="No orders yet" description="Orders you send to the commissary show up here." />
        ) : (
          <ShowMore as="ul" className="pf-list" initial={2} noun="orders">
            {orders.map((o) => (
              <li key={o.id} className="pf-item">
                <div className="pf-row pf-row--between">
                  <span className="pf-item__name">{o.id} <span className="num" style={{ fontWeight: 400 }}>· {pesoWhole(o.total)}</span></span>
                  <OrderPill status={o.status} />
                </div>
                <p className="pf-sub">
                  Sent {dayLabel(o.createdAt)}, {time(o.createdAt)} by {o.createdBy}.
                  {o.eta && o.status !== 'delivered' && o.status !== 'rejected' && <> Arrives around <b>{dayLong(o.eta)}</b>.</>}
                </p>
                <ul className="pf-lines">
                  {o.lines.map((l) => <li key={l.itemId} className="num">{l.qty} × {l.name} ({l.unit})</li>)}
                </ul>
                {o.status === 'rejected' && o.note && <p className="pf-note"><b>Why it was declined:</b> {o.note}</p>}
                {o.status !== 'rejected' && o.note && <p className="pf-note pf-note--info"><b>Your note:</b> {o.note}</p>}
                <details className="pf-details">
                  <summary>History ({o.history.length} {o.history.length === 1 ? 'step' : 'steps'})</summary>
                  <ApprovalTimeline label={`History of order ${o.id}`} steps={o.history.map((h, k) => ({
                    label: h.label, actor: h.actor, time: `${dayLabel(h.at)}, ${time(h.at)}`,
                    status: o.status === 'rejected' && k === o.history.length - 1 ? 'rejected' : 'done',
                  }))} />
                </details>
                {o.status === 'dispatched' && (operate
                  ? <div><Button icon="circle-check" loading={receiving === o.id} onClick={() => receive(o)}>Mark as received</Button></div>
                  : <p className="locked-note">The branch team marks deliveries as received.</p>)}
              </li>
            ))}
          </ShowMore>
        )}
      </section>
    </PartnerShell>
  );
}
