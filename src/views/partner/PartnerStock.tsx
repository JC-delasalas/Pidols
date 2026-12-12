'use client';
// Partner app · Shelf stock and wastage log (built from the design system's WastageLogger)
import { useAuth } from '@/auth/AuthContext';
import { PartnerShell } from '@/components/Shells';
import { useToast } from '@/components/Toasts';
import { useState } from 'react';
import { Button, EmptyState, FreshnessTimer, Modal, SegmentedControl, Skeleton, StatusPill, TextField, WastageLogger } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLabel, peso, pesoWhole, time } from '@/lib/format';
import { api, type InventoryLine } from '@/services';
import { BranchSwitcher } from './BranchSwitcher';
import { useBranchId, useClock } from './common';
import { StockPill } from './PartnerSupplies';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerfranchise.css';
import { ShowMore } from '@/components/ShowMore';

// Out and low items first, so the collapsed list is the useful one.
const RANK: Record<string, number> = { out: 0, low: 1, reorder: 1 };

const daysLeftText = (i: InventoryLine) => (i.onHand <= 0 ? 'None left' : i.dailyUse <= 0 ? 'Barely used' : i.daysLeft < 1 ? 'Runs out today' : `About ${i.daysLeft} ${i.daysLeft === 1 ? 'day' : 'days'} left`);
const countedWhen = (iso: string) => (new Date(iso).toDateString() === new Date().toDateString() ? `today, ${time(iso)}` : `${dayLabel(iso)}, ${time(iso)}`);

const REASON: Record<string, string> = { unsold: 'Unsold day-old', burnt: 'Burnt', damaged: 'Damaged', 'bad-order': 'Bad order', expired: 'Past shelf life', qa: 'QA hold' };

export default function PartnerStock() {
  useTitle('Stock and wastage');
  const { can } = useAuth();
  const toast = useToast();
  const branchId = useBranchId();
  const now = useClock();
  const { data: shelf } = useApi(() => api.partner.shelf(branchId), [branchId]);
  const { data: wastage } = useApi(() => api.partner.wastage(branchId), [branchId]);
  const operate = can('branch:operate');
  const total = (wastage || []).reduce((a, w) => a + w.value, 0);
  const online = typeof navigator === 'undefined' ? true : navigator.onLine;
  const { data: inv } = useApi(() => api.supply.inventory(branchId), [branchId]);
  const restock = (inv || []).filter((i) => i.status !== 'ok');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState<InventoryLine | null>(null);
  const [count, setCount] = useState('');
  const [countErr, setCountErr] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const shown = (inv || []).filter((i) => (filter === 'core' ? i.core : filter === 'low' ? i.status !== 'ok' : true));

  const openCount = (i: InventoryLine) => { setEditing(i); setCount(String(i.onHand)); setCountErr(undefined); };
  const saveCount = async () => {
    if (!editing) return;
    const n = Number(count);
    if (count.trim() === '' || !Number.isFinite(n) || n < 0) { setCountErr('Enter a count of 0 or more.'); return; }
    setSaving(true);
    try {
      const line = await api.supply.updateCount(branchId, editing.id, n);
      toast({ tone: 'success', title: `${line.name} counted: ${line.onHand}`, description: line.status === 'ok' ? undefined : 'It’s at or below the reorder point. Add it to your next supply order.' });
      setEditing(null);
    } catch (e) { setCountErr((e as Error).message); }
    setSaving(false);
  };

  return (
    <PartnerShell page="partnertoday" active="stock" title="Stock" subtitle="Shelf and wastage">
      <section aria-labelledby="st-h" style={{ background: 'var(--oven)', color: 'var(--flour)', borderRadius: 28, padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h1 id="st-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>Shelf and wastage</h1>
        <p style={{ margin: 0, color: 'var(--flour-mute)', fontSize: 15 }}>Wastage logged today: <b className="num" style={{ color: 'var(--butter)' }}>{pesoWhole(total)}</b> at cost.</p>
        <p role="status" style={{ margin: 0, color: 'var(--flour-mute)', fontSize: 15 }}>{inv ? (restock.length ? <><b className="num" style={{ color: 'var(--butter)' }}>{restock.length}</b> {restock.length === 1 ? 'item needs' : 'items need'} restocking.</> : 'No supplies need restocking.') : 'Checking supplies…'}</p>
        <BranchSwitcher tone="dark" />
      </section>
      <section className="card" aria-labelledby="rs-h">
        <h2 id="rs-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Needs restocking</h2>
        {!inv ? <Skeleton lines={3} /> : !restock.length ? (
          <EmptyState compact kind="done" icon="circle-check" title="All stocked up" description="Every supply is above its reorder point." />
        ) : (
          <>
            <ShowMore items={restock} phone={99} desktop={99} noun="items">{(vis) => (
<ul className="pf-list">
              {vis.map((i) => (
                <li key={i.id} className="pf-item">
                  <div className="pf-row pf-row--between"><span className="pf-item__name">{i.name}</span><StockPill status={i.status} /></div>
                  <p className="pf-sub num">On hand <b>{i.onHand}</b>, reorder at {i.reorderPoint} ({i.unit}). {daysLeftText(i)} at current use.</p>
                </li>
              ))}
            </ul>
)}</ShowMore>
            <div><Button href="/partner/supplies?prefill=low" icon="truck">Order what’s low</Button></div>
          </>
        )}
      </section>
      <section className="card" aria-labelledby="sc-h">
        <h2 id="sc-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Stock count</h2>
        <SegmentedControl label="Show" value={filter} onChange={setFilter} size="touch"
          options={[{ value: 'all', label: 'All' }, { value: 'core', label: 'Core' }, { value: 'low', label: 'Low' }]} />
        <p className="pf-sub" role="status">{inv ? `Showing ${shown.length} ${shown.length === 1 ? 'item' : 'items'}` : 'Loading…'}</p>
        {!inv ? <Skeleton lines={5} /> : (
          <ShowMore items={[...shown].sort((a, b) => (RANK[a.status] ?? 9) - (RANK[b.status] ?? 9))} phone={6} desktop={10} noun="items">{(vis) => (
<ul className="pf-list">
            {vis.map((i) => (
              <li key={i.id} className="pf-item">
                <div className="pf-row pf-row--between">
                  <span className="pf-item__name">{i.name}{i.core && <span className="pf-sub" style={{ fontWeight: 400 }}> · core</span>}</span>
                  <StockPill status={i.status} />
                </div>
                <div className="pf-row pf-row--between">
                  <span className="pf-sub num" title={i.countedBy ? `Counted by ${i.countedBy}` : undefined}><b>{i.onHand}</b> {i.unit} on hand · par {i.par} · counted {countedWhen(i.countedAt)}</span>
                  {operate && <Button variant="secondary" size="sm" icon="pencil" aria-label={`Count ${i.name}`} onClick={() => openCount(i)}>Count</Button>}
                </div>
              </li>
            ))}
          </ul>
)}</ShowMore>
        )}
        {!operate && <p className="locked-note">Only the branch team or franchisee can record a stock count.</p>}
      </section>
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing ? `Count ${editing.name}` : 'Count'}
        description={editing ? `Enter how many ${editing.unit} you have now.` : undefined}
        footer={<><Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button><Button loading={saving} onClick={saveCount}>Save count</Button></>}>
        <TextField label="Counted quantity" type="number" inputMode="decimal" min={0} step="any" value={count} error={countErr}
          hint={editing ? `Par is ${editing.par}. Reorder at ${editing.reorderPoint}.` : undefined}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setCount(e.target.value); setCountErr(undefined); }} />
      </Modal>
      <section className="card" aria-labelledby="sh-h">
        <h2 id="sh-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>On the shelf</h2>
        {shelf && now ? (
          <ul className="list-rows">
            {shelf.map((s) => (
              <li key={s.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                <FreshnessTimer variant="bar" showName product={s.name} bakedAt={s.bakedAt} windowMins={s.windowMins} now={now} soldOut={s.onShelf === 0} />
                <span className="num" style={{ fontSize: 13, color: 'var(--crust)' }}>{s.onShelf} {s.unit} left, {peso(s.unitCost)} cost each</span>
              </li>
            ))}
          </ul>
        ) : <Skeleton lines={4} />}
      </section>
      <section className="card" aria-labelledby="wl-h">
        <h2 id="wl-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Log wastage</h2>
        {!operate ? <p className="locked-note">Only the branch team can log wastage.</p> : shelf ? (
          <WastageLogger
            products={shelf.filter((s) => s.onShelf > 0)}
            offline={!online}
            onSubmit={async (rec: { product: string; qty: number; reason: string }) => {
              const item = shelf.find((s) => s.name === rec.product);
              if (!item) return;
              try { await api.partner.logWastage({ branchId, productId: item.id, qty: rec.qty, reason: REASON[rec.reason] || rec.reason }); }
              catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
            }}
          />
        ) : <Skeleton lines={4} />}
      </section>
      <section className="card" aria-labelledby="wh-h">
        <h2 id="wh-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Logged today</h2>
        {wastage?.length ? (
          <ShowMore items={wastage} phone={3} desktop={5} noun="entries">{(vis) => (
<ul className="list-rows">
            {vis.map((w) => (
              <li key={w.id}>
                <span className="grow"><b>{w.qty} × {shelf?.find((s) => s.id === w.productId)?.name || w.productId}</b><br /><span style={{ fontSize: 13, color: 'var(--crust)' }}>{w.reason}, {time(w.at)}, {w.by}</span></span>
                <span className="num" style={{ fontWeight: 700 }}>{peso(w.value)}</span>
              </li>
            ))}
          </ul>
)}</ShowMore>
        ) : <p style={{ margin: 0 }}>{wastage ? 'Nothing logged yet today.' : 'Loading…'}</p>}
        <div><StatusPill status="synced" size="sm" /></div>
      </section>
    </PartnerShell>
  );
}
