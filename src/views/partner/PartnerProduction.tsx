'use client';
// Partner app · Production bake board, tablet layout (PartnerProduction design canvas)
import { useEffect, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { PartnerShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { BakeBoard, Button, FreshnessTimer, QuantityStepper, Skeleton, StatusPill } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { time } from '@/lib/format';
import { api } from '@/services';
import { shortDay, stageOf, stagePill, useBranchId, useClock } from './common';
import '@/styles/pages/partnerproduction.css';

export default function PartnerProduction() {
  useTitle('Production');
  const { can } = useAuth();
  const toast = useToast();
  const branchId = useBranchId();
  const now = useClock();
  const { data: ovens } = useApi(() => api.partner.ovens(branchId), [branchId]);
  const { data: batches } = useApi(() => api.partner.batches(branchId), [branchId]);
  const { data: shelf } = useApi(() => api.partner.shelf(branchId), [branchId]);
  const { data: orders } = useApi(() => api.partner.clubOrders(branchId), [branchId]);
  const { data: today } = useApi(() => api.partner.today(branchId), [branchId]);
  const operate = can('branch:operate');
  const [sel, setSel] = useState<string>();
  const [yieldQty, setYield] = useState(0);
  const [busy, setBusy] = useState(false);

  const sorted = (batches || []).slice().sort((a, b) => +new Date(a.bakeStart) - +new Date(b.bakeStart));
  const next = now && sorted.find((b) => ['planned', 'proofing'].includes(stageOf(b, now)));
  const firstOpen = now && sorted.find((b) => stageOf(b, now) !== 'done');
  useEffect(() => { if (!sel && firstOpen) setSel(firstOpen.id); }, [sel, firstOpen]);
  const b = sorted.find((x) => x.id === sel);
  useEffect(() => { if (b) setYield(b.actual ?? b.qty); }, [b?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const stage = b && now ? stageOf(b, now) : undefined;
  const done = sorted.filter((x) => x.status === 'done');
  const yieldPct = done.length ? done.reduce((a, x) => a + (x.actual || 0), 0) / done.reduce((a, x) => a + x.qty, 0) : 0;
  const reserved = (orders || []).filter((o) => !['picked_up', 'cancelled'].includes(o.status)).reduce((a, o) => a + o.lines.reduce((x, l) => x + l.qty, 0), 0);
  const ovenName = (id: string) => ovens?.find((o) => o.id === id)?.name || id;
  const town = today?.branch.name.split(' –')[0] || 'Branch';

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    try { await fn(); toast({ tone: 'success', title: msg }); } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(false);
  };

  return (
    <PartnerShell page="partnerproduction" active="bake" title="Production" subtitle={now ? `${town}, ${shortDay(now)}` : town} variant="tablet">
      <div className="bento">
        <section className="tile tile--hero" aria-labelledby="next-h" style={{ gridColumn: 'span 8', padding: 0, overflow: 'hidden', background: 'var(--oven)', color: 'var(--flour)', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', minHeight: 230 }}>
          <div style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--butter)' }}>Next into the oven</p>
            {next ? (
              <>
                <h1 id="next-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>{next.product}, {next.qty} {next.unit}</h1>
                <p style={{ margin: 0, fontSize: 16, color: 'var(--flour-mute)' }}>{ovenName(next.oven)}, in at {time(next.bakeStart)}, out at {time(next.bakeEnd)}. {stageOf(next, now!) === 'proofing' ? 'Proofing now.' : `Proofing starts ${time(next.proofStart)}.`}</p>
                {operate && <div style={{ paddingTop: 6 }}><Button size="lg" icon="flame" loading={busy} onClick={() => act(() => api.partner.updateBatch(next.id, { status: 'baking' }), `${next.product} is in the oven`)}>Start baking</Button></div>}
              </>
            ) : <h1 id="next-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>{batches ? (batches.length ? 'Every batch is in or done' : 'Nothing to bake yet') : 'Loading…'}</h1>}
          </div>
          <img src="/img/hero-640.webp" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '30% 65%', display: 'block', WebkitMaskImage: 'linear-gradient(90deg,transparent 0,#000 30%)', maskImage: 'linear-gradient(90deg,transparent 0,#000 30%)' }} />
        </section>
        <section className="tile" aria-labelledby="day-h" style={{ gridColumn: 'span 4', background: 'var(--butter)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h2 id="day-h" className="serif" style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 800 }}>Today so far</h2>
          <div className="stat"><span>Batches done</span><b className="disp num" style={{ fontSize: 30 }}>{done.length} of {sorted.length}</b></div>
          <div className="stat"><span>Yield vs plan</span><b className="disp num" style={{ fontSize: 30 }}>{Math.round(yieldPct * 100)}%</b></div>
          <div className="stat"><span>Club reserved</span><b className="disp num" style={{ fontSize: 30 }}>{reserved}</b></div>
        </section>
        <section className="tile" aria-labelledby="board-h" style={{ gridColumn: 'span 12' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14, gap: 10, flexWrap: 'wrap' }}><h2 id="board-h" className="serif" style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Bake schedule</h2><p style={{ margin: 0, fontSize: 14, color: 'var(--crust)' }}>Choose a batch to see it</p></div>
          {ovens && batches && now ? (
            !ovens.length ? <p style={{ margin: 0 }}>No bake schedule yet. It starts when your branch opens.</p> : (
              <div className="board-scroll" tabIndex={0} role="region" aria-label="Bake schedule, scroll sideways to see every hour">
                <div className="board-min">
                  <BakeBoard ovens={ovens} batches={batches.map((x) => ({ ...x, proofStart: new Date(x.proofStart), bakeStart: new Date(x.bakeStart), bakeEnd: new Date(x.bakeEnd) }))} startHour={3} endHour={12} now={now} selected={sel} onSelect={(id: string | { id: string }) => setSel(typeof id === 'string' ? id : id.id)} density="touch" />
                </div>
              </div>
            )
          ) : <Skeleton lines={4} />}
        </section>
        <section className="tile" aria-labelledby="sel-h" aria-live="polite" style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {b && stage ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}><h2 id="sel-h" className="serif" style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{b.product}</h2><StatusPill status={stagePill(stage)} size="sm" /></div>
              <dl className="kv">
                <dt>Batch</dt><dd>{b.id}, {ovenName(b.oven)}</dd>
                <dt>Proof</dt><dd className="num">{time(b.proofStart)} to {time(b.bakeStart)}</dd>
                <dt>Bake</dt><dd className="num">{time(b.bakeStart)} to {time(b.bakeEnd)}</dd>
                <dt>Planned</dt><dd className="num">{b.qty} {b.unit}</dd>
                {b.actual != null && <><dt>Actual</dt><dd className="num">{b.actual} {b.unit}</dd></>}
              </dl>
              {operate && stage !== 'done' && (
                <>
                  <QuantityStepper label="Actual yield" value={yieldQty} onChange={setYield} unit={b.unit} max={b.qty + 10} hint="Count what came out of the oven, including rejects." />
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Button size="lg" icon="circle-check" loading={busy} onClick={() => act(() => api.partner.updateBatch(b.id, { status: 'done', actual: yieldQty }), `${b.id} done: ${yieldQty} ${b.unit}`)}>Mark batch done</Button>
                    <Button size="lg" variant="secondary" href="/partner/stock">Log wastage</Button>
                  </div>
                </>
              )}
              {!operate && <p className="locked-note">View only. The branch team records yields.</p>}
            </>
          ) : <h2 id="sel-h" className="serif" style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{batches ? 'Choose a batch' : 'Loading…'}</h2>}
        </section>
        <section className="tile" aria-labelledby="shelf-h" style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 id="shelf-h" className="serif" style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>On the shelf</h2>
          {shelf && now ? shelf.map((s) => (
            <FreshnessTimer key={s.id} variant="bar" showName product={s.name} bakedAt={s.bakedAt} windowMins={s.windowMins} now={now} soldOut={s.onShelf === 0} />
          )) : <Skeleton lines={4} />}
        </section>
      </div>
    </PartnerShell>
  );
}
