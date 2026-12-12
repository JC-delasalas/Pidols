'use client';
// Premium Bread Club · Bread plans (ClubPlans design canvas)
import { useEffect, useState } from 'react';
import { ClubShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, Modal, SegmentedControl, Skeleton } from '@/design-system';
import { useApi } from '../../hooks/useApi';
import { useTitle } from '../../hooks/useTitle';
import { dayLabel, pesoWhole } from '../../lib/format';
import { api, type Membership, type PlanDef } from '../../services';
import '../../styles/pages/clubplans.css';

const BILL_OPTIONS = [{ value: 'month', label: 'Monthly' }, { value: 'quarter', label: 'Every 3 months' }];

export default function ClubPlans() {
  useTitle('Bread plans');
  const toast = useToast();
  const { data: plans } = useApi(() => api.catalog.plans(), []);
  const { data: m } = useApi(() => api.club.membership(), []);
  const [sel, setSel] = useState<PlanDef['id']>('gold');
  const [bill, setBill] = useState<Membership['billing']>('month');
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  useEffect(() => { if (m) { setSel(m.planId); setBill(m.billing); } }, [m?.planId, m?.billing]); // eslint-disable-line react-hooks/exhaustive-deps

  const current = m && m.status !== 'cancelled' ? m.planId : undefined;
  const chosen = plans?.find((p) => p.id === sel);
  const unchanged = sel === current && bill === m?.billing;
  const cta = !chosen ? '' : unchanged ? `Keep my ${chosen.name} plan` : current ? `Switch to ${chosen.name}` : `Start the ${chosen.name} plan`;

  const act = async (fn: () => Promise<unknown>, title: string, description?: string) => {
    setBusy(true);
    try { await fn(); toast({ tone: 'success', title, description }); } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); } finally { setBusy(false); }
  };

  return (
    <ClubShell page="clubplans" active="plan" title="Bread plans" subtitle="Pidol's Bakeshop · Premium Bread Club">
      <div style={{ position: 'relative', margin: '0 calc(-1 * var(--sp-page, 20px))', height: 150, overflow: 'hidden', background: 'var(--butter)' }}>
        <img src="/img/pandesal-640.webp" alt="Freshly baked pandesal spilling from a paper bag" width={640} height={360} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '40% 55%', display: 'block' }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h1 className="disp" style={{ fontSize: 40 }}>Warm bread, on your schedule.</h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: '1.5', color: 'var(--crust)' }}>Each Premium Bread Box is a mix of the day's breads picked by your branch's head baker. Skip or pause any week.</p>
      </div>
      {m && m.status !== 'active' && <p className="note-box" role="status">Your plan is {m.status}. {m.status === 'paused' ? 'Resume it any time below.' : 'Pick a plan to start again.'}</p>}
      <SegmentedControl tone="brand" size="touch" label="Billing" value={bill} onChange={(v: Membership['billing']) => setBill(v)} options={BILL_OPTIONS} />
      <div role="group" aria-label="Plans" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {!plans ? <Skeleton lines={6} /> : plans.map((p) => (
          <button key={p.id} type="button" className="plan" aria-pressed={sel === p.id} onClick={() => setSel(p.id)} style={{ background: p.id === 'gold' ? '#f0b04f' : '#ffffff' }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}><span className="nm">{p.name}</span><span className="tag">{p.id === current ? 'Your plan' : p.chip}</span></span>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{p.boxes}</span>
            <span style={{ fontSize: 14, color: 'var(--crust)', lineHeight: '1.4' }}>{p.perks}</span>
            <span style={{ display: 'flex', alignItems: 'baseline', gap: 6, paddingTop: 6 }}><span className="num" style={{ fontSize: 22, fontWeight: 800 }}>{pesoWhole(bill === 'month' ? p.monthly : p.quarterly)}</span><span style={{ fontSize: 13, color: 'var(--crust)' }}>{bill === 'month' ? 'a month' : 'every 3 months'}</span></span>
          </button>
        ))}
      </div>
      <button type="button" className="cta" disabled={busy || !chosen} aria-busy={busy || undefined}
        onClick={() => unchanged ? toast({ tone: 'neutral', title: `You're staying on ${chosen!.name}` }) : act(() => api.club.changePlan(sel, bill), `You're on the ${chosen!.name} plan`, 'Your next box follows the new plan.')}>
        {cta}
      </button>
      {m && m.status !== 'cancelled' && (
        <section aria-labelledby="mg-h" style={{ display: 'flex', flexDirection: 'column' }}>
          <h2 id="mg-h" className="serif" style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 800 }}>Manage your plan</h2>
          <button type="button" className="row" disabled={busy || m.status !== 'active'} onClick={() => act(() => api.club.skipNextBox(), 'Next box skipped', `Your next box is now ${dayLabel(new Date(+new Date(m.nextBox) + 7 * 864e5))}.`)}>Skip next box, {dayLabel(m.nextBox)}<span aria-hidden="true">›</span></button>
          <a className="row" href="/club/menu">Change branch or pickup time<span aria-hidden="true">›</span></a>
          {m.status === 'paused'
            ? <button type="button" className="row" disabled={busy} onClick={() => act(() => api.club.setPlanStatus('active'), 'Plan resumed')}>Resume plan<span aria-hidden="true">›</span></button>
            : <button type="button" className="row" disabled={busy} onClick={() => act(() => api.club.setPlanStatus('paused'), 'Plan paused', 'No boxes or charges until you resume.')}>Pause plan<span aria-hidden="true">›</span></button>}
          <button type="button" className="row" onClick={() => setConfirmCancel(true)} style={{ color: 'var(--red-ink)', borderBottom: '1.5px solid rgba(36,18,12,.14)' }}>Cancel plan<span aria-hidden="true">›</span></button>
        </section>
      )}
      <p style={{ margin: 0, fontSize: 12, color: 'var(--crust)' }}>Plan names, box contents and prices are placeholders for Pidol's to set.</p>
      {confirmCancel && (
        <Modal open title="Cancel your bread plan?" tone="danger" onClose={() => setConfirmCancel(false)}
          description="You'll keep your points, and you can start a plan again any time."
          footer={<>
            <Button variant="secondary" onClick={() => setConfirmCancel(false)}>Keep my plan</Button>
            <Button variant="danger" onClick={() => { setConfirmCancel(false); act(() => api.club.setPlanStatus('cancelled'), 'Plan cancelled'); }}>Cancel plan</Button>
          </>} />
      )}
    </ClubShell>
  );
}
