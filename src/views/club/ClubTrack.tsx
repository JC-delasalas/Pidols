'use client';
// Premium Bread Club · Order tracking (ClubTrack design canvas) and the order list.
import { useParams } from '@/lib/router';
import { ClubShell } from '@/components/layout/Shells';
import { Button, EmptyState, Skeleton, StatusPill } from '@/design-system';
import { useApi } from '../../hooks/useApi';
import { useTitle } from '../../hooks/useTitle';
import { dayLabel, peso, relDay, time } from '../../lib/format';
import { api, type Order, type OrderStatus } from '../../services';
import { STATUS_PILL } from './status';
import '../../styles/pages/clubtrack.css';

const BRANCH: Record<string, { name: string; address: string; phone: string }> = {
  'STB-01': { name: "Pidol's Sto. Tomas", address: 'HMB Building, Sto. Tomas, Batangas', phone: '+639171234500' },
  'ANG-23': { name: "Pidol's Angeles", address: '[ADDRESS], Angeles, Pampanga', phone: '+639171234501' },
  'DVO-20': { name: "Pidol's Davao", address: '[ADDRESS], Davao City', phone: '+639171234502' },
};
const METHOD: Record<Order['method'], string> = { gcash: 'GCash', maya: 'Maya', card: 'card', cash: 'cash at pickup' };
const ORDER: OrderStatus[] = ['placed', 'confirmed', 'baking', 'ready', 'picked_up'];
/** "7:00 AM" minus n minutes → "6:35 AM" */
function minus(slot: string, n: number) {
  const m = slot.match(/(\d+):(\d+) (AM|PM)/);
  if (!m) return slot;
  const d = new Date(2000, 0, 1, (+m[1] % 12) + (m[3] === 'PM' ? 12 : 0), +m[2] - n);
  return d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });
}
const Tick = () => <svg viewBox="0 0 24 24" width={14} height={14} fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;

export function ClubTrack() {
  const { id = '' } = useParams();
  const { data: o, loading } = useApi(() => api.club.order(id), [id]);
  useTitle(o ? `Order ${o.id}` : 'Your order');
  if (loading && !o) return <ClubShell page="clubtrack" active="me" title="Your order"><Skeleton lines={10} /></ClubShell>;
  if (!o) return (
    <ClubShell page="clubtrack" active="me" title="Your order">
      <h1 className="disp" style={{ fontSize: 34 }}>Order not found</h1>
      <EmptyState kind="no-results" title={`We can't find order ${id}`} description="It may belong to another account." action={<Button href="/club/orders">See my orders</Button>} />
    </ClubShell>
  );
  const b = BRANCH[o.branchId] || BRANCH['STB-01'];
  const idx = ORDER.indexOf(o.status);
  const ovenIn = minus(o.slotTime, 25);
  const steps = [
    { s: 'placed', label: 'Order placed', meta: `${dayLabel(o.createdAt)}, ${time(o.createdAt)}` },
    { s: 'confirmed', label: 'Branch confirmed', meta: `${b.name.replace("Pidol's ", '')} added you to the ${ovenIn} batch` },
    { s: 'baking', label: 'Baking', meta: idx >= 2 ? 'In the oven now' : `Goes in around ${ovenIn}` },
    { s: 'ready', label: 'Packed and ready', meta: idx >= 3 ? 'Packed. Show your order number at the counter.' : "We'll text you" },
    { s: 'picked_up', label: o.mode === 'pickup' ? 'Picked up' : 'Delivered', meta: o.mode === 'pickup' ? 'Show your order number at the counter' : 'Our rider will call when near' },
  ];
  const head = o.status === 'ready' ? ['Packed and waiting', `Ready for ${o.mode === 'pickup' ? 'pickup' : 'delivery'}`] : o.status === 'baking' ? ['In the oven now', `Ready at ${o.slotTime}`] : o.status === 'picked_up' ? ['Enjoy it warm', 'Picked up'] : o.status === 'cancelled' ? ['Order cancelled', 'Cancelled'] : [`${relDay(o.slotDate)}`, `Ready at ${o.slotTime}`];

  return (
    <ClubShell page="clubtrack" active="me" title="Your order" subtitle={`${o.id}, ${o.method === 'cash' ? 'pay at pickup' : 'paid with ' + METHOD[o.method]}`}>
      <section aria-labelledby="eta-h" style={{ position: 'relative', borderRadius: 28, overflow: 'hidden', background: 'var(--oven)', color: 'var(--flour)', isolation: 'isolate' }}>
        <img className="eta-img" src="/img/hero-640.webp" alt="" width={640} height={360} style={{ width: '100%', height: 200, objectFit: 'cover', objectPosition: '35% 65%', display: 'block', WebkitMaskImage: 'linear-gradient(180deg,#000 55%,transparent 100%)', maskImage: 'linear-gradient(180deg,#000 55%,transparent 100%)' }} />
        {o.status === 'baking' && <svg className="steam" viewBox="0 0 200 330" aria-hidden="true"><path d="M100 330 C 60 270, 140 220, 100 160 S 70 60, 110 0" /><path d="M80 330 C 40 260, 120 230, 85 170 S 50 80, 90 10" /><path d="M120 330 C 160 270, 80 220, 125 150 S 150 70, 115 5" /></svg>}
        <div style={{ padding: '0 22px 22px', marginTop: '-26px', position: 'relative', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: 'var(--butter)' }}>{head[0]}</p>
          <h1 id="eta-h" className="disp" style={{ fontSize: 34, color: 'var(--flour)' }}>{head[1]}</h1>
          <p style={{ margin: 0, fontSize: 14, lineHeight: '1.45', color: 'var(--flour-mute)' }}>Order {o.id} for {relDay(o.slotDate).toLowerCase()}, {o.slotTime}. We pack it the moment it's out of the oven.</p>
        </div>
      </section>
      <section className="card" aria-labelledby="st-h">
        <h2 id="st-h" className="serif" style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 800 }}>Where it's at</h2>
        <ol className="trk">
          {steps.map((st, i) => {
            const cls = o.status === 'cancelled' ? 'todo' : i < idx ? 'done' : i === idx ? (i === ORDER.length - 1 || o.status === 'ready' ? 'done' : 'now') : 'todo';
            return (
              <li key={st.s} className={cls} aria-current={cls === 'now' ? 'step' : undefined}>
                <span className="d">{cls === 'done' && <Tick />}</span>
                <span><b>{st.label}</b><span className="sr-only">{cls === 'done' ? ', done' : cls === 'now' ? ', happening now' : ', not yet'}</span><span className="m">{st.meta}</span></span>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="card" aria-labelledby="pu-h" style={{ background: 'var(--butter)' }}>
        <h2 id="pu-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{o.mode === 'pickup' ? 'Pick up at' : 'Delivered from'}</h2>
        <p style={{ margin: 0, fontSize: 15, lineHeight: '1.45' }}><b>{b.name}</b><br />{b.address}</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <a className="btn2" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.name + ' ' + b.address)}`} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx={12} cy="9.5" r="2.5" /></svg>Directions<span className="sr-only"> (opens Google Maps in a new tab)</span></a>
          <a className="btn2" href={`tel:${b.phone}`}><svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>Call branch</a>
        </div>
      </section>
      <section className="card" aria-labelledby="sum-h">
        <h2 id="sum-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>What you ordered</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 15 }}>
          {o.lines.map((l, i) => <div key={l.key ?? `${l.productId}-${i}`} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><span>{l.name} × {l.qty}</span><span className="num">{peso(l.qty * l.unitPrice)}</span></div>)}
          {o.extras && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{o.extras}</span><span className="num">Plan</span></div>}
          {o.pointsUsed > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1f6b3a' }}><span>Points, {o.pointsUsed}</span><span className="num">−{peso(o.discount)}</span></div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1.5px solid rgba(36,18,12,.14)', paddingTop: 10, fontWeight: 800 }}><span>{o.method === 'cash' ? 'To pay at pickup' : 'Paid with ' + METHOD[o.method]}</span><span className="num">{peso(o.total)}</span></div>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--crust)' }}>You earned {o.pointsEarned} points on this order.</p>
      </section>
    </ClubShell>
  );
}

export function ClubOrders() {
  useTitle('My orders');
  const { data: orders } = useApi(() => api.club.myOrders(), []);
  return (
    <ClubShell page="clubtrack" active="me" title="My orders" subtitle="Premium Bread Club">
      <h1 className="disp" style={{ fontSize: 38, paddingTop: 6 }}>Your orders</h1>
      {!orders ? <Skeleton lines={6} /> : !orders.length ? (
        <EmptyState kind="first-use" title="No orders yet" description="Reserve a warm batch and it shows up here." action={<Button href="/club/menu">Order bread</Button>} />
      ) : (
        <ul className="order-list">
          {orders.map((o) => (
            <li key={o.id}>
              <a className="card order-link" href={`/club/orders/${o.id}`}>
                <span className="order-link__top"><b>{relDay(o.slotDate)}, {o.slotTime}</b><StatusPill {...STATUS_PILL[o.status]} size="sm" /></span>
                <span className="order-link__what">{o.lines.map((l) => `${l.name.split(',')[0]} × ${l.qty}`).join(', ')}</span>
                <span className="order-link__meta"><span>{o.id}</span><span className="num">{peso(o.total)}</span></span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </ClubShell>
  );
}
