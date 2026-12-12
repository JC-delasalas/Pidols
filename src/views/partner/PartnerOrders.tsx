'use client';
// Partner app · Bread Club pre-orders to pack (PartnerOrders design canvas)
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { PartnerShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Avatar, EmptyState, Icon, ProgressBar, SegmentedControl, Skeleton } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { relDay } from '@/lib/format';
import { api, type Order } from '@/services';
import { useBranchId } from './common';
import '@/styles/pages/partnerorders.css';

const isPacked = (o: Order) => ['ready', 'picked_up'].includes(o.status);
const items = (o: Order) => [...o.lines.map((l) => `${l.name} × ${l.qty}`), ...(o.extras ? [o.extras] : [])].join(', ');

export default function PartnerOrders() {
  useTitle('Club pre-orders');
  const { can } = useAuth();
  const toast = useToast();
  const branchId = useBranchId();
  const { data: all, loading } = useApi(() => api.partner.clubOrders(branchId), [branchId]);
  const [view, setView] = useState<'todo' | 'done' | 'all'>('todo');
  const [busy, setBusy] = useState<string>();
  const live = (all || []).filter((o) => o.status !== 'cancelled');
  const packed = live.filter(isPacked).length;
  const shown = live.filter((o) => view === 'all' || (view === 'done' ? isPacked(o) : !isPacked(o)));
  const operate = can('branch:operate');
  const left = live.length - packed;

  const toggle = async (o: Order) => {
    setBusy(o.id);
    try {
      const done = isPacked(o);
      await api.partner.setOrderStatus(o.id, done ? 'baking' : 'ready');
      toast({ tone: done ? 'info' : 'success', title: done ? `${o.id} moved back to pack` : `${o.id} packed`, description: done ? undefined : `${o.customerName.split(' ')[0]} gets a ready-for-pickup text.` });
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(undefined);
  };

  return (
    <PartnerShell page="partnerorders" active="club" title="Club pre-orders" subtitle="Bread Club pickups and deliveries">
      <section aria-labelledby="pk-h" style={{ background: 'var(--butter)', borderRadius: 28, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h1 id="pk-h" className="disp" style={{ fontSize: 34 }}>{loading && !all ? 'Loading orders…' : left ? `${left} to pack` : 'All packed'}</h1>
        <ProgressBar value={packed} max={Math.max(live.length, 1)} label={`${packed} of ${live.length} packed`} showValue />
      </section>
      <SegmentedControl tone="brand" size="touch" label="Show" value={view} onChange={setView}
        options={[{ value: 'todo', label: 'To pack' }, { value: 'done', label: 'Packed' }, { value: 'all', label: 'All' }]} />
      {!operate && <p className="locked-note">You can see orders but only the branch team can mark them packed.</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading && !all && <Skeleton lines={4} />}
        {shown.map((o) => {
          const done = isPacked(o);
          return (
            <article key={o.id} className="ord" data-done={done} aria-labelledby={`${o.id}-n`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Avatar name={o.customerName} size={40} /><div><h2 id={`${o.id}-n`} className="serif" style={{ fontSize: 18, margin: 0 }}>{o.customerName}</h2><div style={{ fontSize: 12, color: 'var(--crust)' }}>{o.id}{o.plan ? `, ${o.plan} plan` : ''}</div></div></div>
                <span className="when">{relDay(o.slotDate) === 'Today' ? o.slotTime : `${relDay(o.slotDate)}, ${o.slotTime}`}</span>
              </div>
              <p className="what" style={{ margin: 0, fontSize: 14, lineHeight: '1.45' }}>{items(o)}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--crust)', display: 'inline-flex', gap: 6, alignItems: 'center' }}><Icon name={o.mode === 'delivery' ? 'truck' : 'store'} size={16} />{o.mode === 'delivery' ? 'Delivery' : 'Pickup'}</span>
                {operate && (
                  <button type="button" className="pack" aria-pressed={done} disabled={busy === o.id} aria-label={`${done ? 'Packed' : 'Mark packed'}: ${o.customerName}, ${o.id}`} onClick={() => toggle(o)}>
                    {busy === o.id ? 'Saving…' : done ? 'Packed' : 'Mark packed'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
        {all && !shown.length && (
          <EmptyState kind="done" icon="clipboard-check" title={view === 'done' ? 'Nothing packed yet' : 'All packed for now'} description="Customers get a ready-for-pickup text the moment you mark an order packed." />
        )}
      </div>
    </PartnerShell>
  );
}
