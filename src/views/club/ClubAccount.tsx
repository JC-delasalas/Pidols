'use client';
// Premium Bread Club · Account (ClubAccount design canvas)
import { useState, type ReactNode } from 'react';
import { useNavigate } from '@/lib/router';
import { useAuth } from '../../auth/AuthContext';
import { InstallButton } from '@/components/pwa/InstallPrompt';
import { AndroidDownload } from '@/components/pwa/AndroidDownload';
import { ClubShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { StatusPill, Switch } from '@/design-system';
import { useApi } from '../../hooks/useApi';
import { useTitle } from '../../hooks/useTitle';
import { dayLabel, peso } from '../../lib/format';
import { api, ROLE_LABEL, type Membership, type Product } from '../../services';
import { ProductSheet, ProductTile, useBag } from './parts';
import { STATUS_PILL } from './status';
import '../../styles/pages/clubaccount.css';

const I = {
  orders: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>,
  plan: <><path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M3 9l2.5-5h13L21 9" /></>,
  coin: <><circle cx={12} cy={12} r={9} /><path d="M12 7v10M9.5 9.5h3.75a1.75 1.75 0 0 1 0 3.5h-2.5a1.75 1.75 0 0 0 0 3.5H14.5" /></>,
  user: <><circle cx={12} cy={8} r={4} /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx={12} cy="9.5" r="2.5" /></>,
  store: <><path d="M3 9l1.5-5h15L21 9" /><path d="M4 9v11h16V9" /><path d="M10 20v-5h4v5" /></>,
  card: <><rect x={3} y={6} width={18} height={12} rx={2} /><path d="M3 10h18" /></>,
  help: <><circle cx={12} cy={12} r={9} /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14" /><path d="M12 17.5h.01" /></>,
};

function Disclosure({ id, icon, title, sub, children }: { id: string; icon: ReactNode; title: string; sub: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="row" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg><span className="t"><b>{title}</b><span>{sub}</span></span><span className="ch" aria-hidden="true" style={{ transform: open ? 'rotate(90deg)' : undefined }}>›</span>
      </button>
      <div id={id} hidden={!open} className="row-panel">{children}</div>
    </>
  );
}

export default function ClubAccount() {
  useTitle('Me');
  const nav = useNavigate();
  const toast = useToast();
  const { session, signOut } = useAuth();
  const { data: m } = useApi(() => api.club.membership(), []);
  const { data: orders } = useApi(() => api.club.myOrders(), []);
  const { data: plans } = useApi(() => api.catalog.plans(), []);
  const { data: loy } = useApi(() => api.club.loyalty(), []);
  const bag = useBag();
  const [sheet, setSheet] = useState<Product | null>(null);
  const recent = [...(orders || [])].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 3);
  const saved = (m?.favourites || []).map((id) => bag.products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const u = session!.user;
  const initials = u.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  const plan = plans?.find((p) => p.id === m?.planId);
  const open = (orders || []).filter((o) => !['picked_up', 'cancelled'].includes(o.status)).length;
  const since = u.memberSince ? new Date(u.memberSince).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' }) : '';
  const notify = async (k: keyof Membership['notify'], v: boolean) => {
    await api.club.updateNotifications({ [k]: v });
    toast({ tone: 'success', title: v ? 'Notification on' : 'Notification off' });
  };

  return (
    <ClubShell page="clubaccount" active="me" title="Me" subtitle="Premium Bread Club">
      <section aria-labelledby="me-h" style={{ background: 'var(--oven)', color: 'var(--flour)', borderRadius: 28, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ width: 64, height: 64, flex: 'none', borderRadius: '50%', background: 'var(--butter)', color: 'var(--oven)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 26 }} aria-hidden="true">{initials}</span>
          <div><h1 id="me-h" className="disp" style={{ fontSize: 30, color: 'var(--flour)' }}>{u.name}</h1><p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--flour-mute)' }}>Ka-Pidol since {since} · {ROLE_LABEL[u.role]} account</p></div>
        </div>
        <a className="me-chip" href="/club/rewards">
          <span className="me-chip__tier">{loy ? `${loy.tier} tier` : 'Suki rewards'}</span>
          <span className="num">{loy ? `${loy.points.toLocaleString('en-PH')} points` : '…'}</span>
          <span className="me-chip__go">See rewards <span aria-hidden="true">›</span></span>
        </a>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, borderTop: '1px solid rgba(251,245,238,.18)', paddingTop: 14 }}>
          <div><p className="disp num" style={{ fontSize: 26, color: 'var(--butter)' }}>{m ? m.points.toLocaleString('en-PH') : '—'}</p><p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--flour-mute)' }}>points</p></div>
          <div><p className="disp" style={{ fontSize: 26, color: 'var(--butter)' }}>{m?.status === 'cancelled' ? 'None' : plan?.name || '—'}</p><p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--flour-mute)' }}>bread plan</p></div>
          <div><p className="disp num" style={{ fontSize: 26, color: 'var(--butter)' }}>{m?.orders ?? '—'}</p><p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--flour-mute)' }}>orders</p></div>
        </div>
      </section>
      <section className="me-sec" aria-labelledby="me-orders">
        <div className="me-sec__head">
          <h2 id="me-orders" className="gh">My orders</h2>
          {!!orders?.length && <a className="me-link" href="/club/orders">See all orders</a>}
        </div>
        {!orders ? <div className="group me-empty">Loading your orders…</div> : !recent.length ? (
          <div className="group me-empty">No orders yet. <a href="/club/menu">Browse the menu</a> and your orders show up here.</div>
        ) : (
          <ul className="group me-orders">
            {recent.map((o) => (
              <li key={o.id}>
                <a className="me-order" href={`/club/orders/${o.id}`}>
                  <span className="me-order__top"><b>{o.id}</b><StatusPill {...STATUS_PILL[o.status]} size="sm" /></span>
                  <span className="me-order__what">{o.lines.map((l) => `${l.name.split(',')[0]} × ${l.qty}`).join(', ')}</span>
                  <span className="me-order__meta"><span>{dayLabel(o.createdAt)}</span><span className="num">{peso(o.total)}</span></span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="me-sec" aria-labelledby="me-saved">
        <h2 id="me-saved" className="gh">Saved items</h2>
        {!m || !bag.ready ? <div className="group me-empty">Loading…</div> : !saved.length ? (
          <div className="group me-empty">Tap Save on any bread to keep it here.</div>
        ) : (
          <div className="clx-scroller" tabIndex={0} role="region" aria-label="Saved items">
            {saved.map((p) => <ProductTile key={p.id} product={p} onOpen={setSheet} />)}
          </div>
        )}
      </section>
      <h2 className="gh">Orders and plan</h2>
      <div className="group">
        <a className="row" href="/club/orders"><svg viewBox="0 0 24 24" aria-hidden="true">{I.orders}</svg><span className="t"><b>Order history</b><span>{open ? `${open} order${open > 1 ? 's' : ''} on the way` : 'Nothing on the way'}</span></span><span className="ch" aria-hidden="true">›</span></a>
        <a className="row" href="/club/plans"><svg viewBox="0 0 24 24" aria-hidden="true">{I.plan}</svg><span className="t"><b>Bread plan</b><span>{m && plan ? (m.status === 'active' ? `${plan.name}, next box ${dayLabel(m.nextBox)}` : `${plan.name}, ${m.status}`) : '…'}</span></span><span className="ch" aria-hidden="true">›</span></a>
        <a className="row" href="/club/rewards"><svg viewBox="0 0 24 24" aria-hidden="true">{I.coin}</svg><span className="t"><b>Rewards</b><span>{loy ? (loy.nextTier && loy.toNextTier != null ? `${loy.toNextTier.toLocaleString('en-PH')} points to ${loy.nextTier}` : `${loy.tier}, our top tier`) : '…'}</span></span><span className="ch" aria-hidden="true">›</span></a>
      </div>
      <h2 className="gh">Your details</h2>
      <div className="group">
        <Disclosure id="acc-name" icon={I.user} title="Name and mobile" sub={u.phone ? u.phone.replace(/(\d{3}) (\d{4})$/, '••• $2') : ''}>
          <dl><dt>Name</dt><dd>{u.name}</dd><dt>Mobile</dt><dd>{u.phone}</dd><dt>Email</dt><dd>{u.email}</dd></dl>
        </Disclosure>
        <Disclosure id="acc-addr" icon={I.pin} title="Delivery addresses" sub="Home, Poblacion, Sto. Tomas">
          <p>Home: Poblacion, Sto. Tomas, Batangas [sample address]</p>
        </Disclosure>
        <Disclosure id="acc-branch" icon={I.store} title="My branch" sub="Pidol's Sto. Tomas">
          <p>Pidol's Sto. Tomas – Poblacion. <a href="/club/menu">Change it when you order</a>.</p>
        </Disclosure>
        <Disclosure id="acc-pay" icon={I.card} title="Payment methods" sub="GCash, linked">
          <p>GCash 0917 ••• 4567 is linked. You can pick Maya, card or cash at checkout.</p>
        </Disclosure>
      </div>
      <h2 className="gh">Notify me when</h2>
      <div className="group" style={{ padding: '6px 18px' }}>
        {m && <>
          <div className="sw"><Switch label="A fresh batch is out at my branch" checked={m.notify.freshBatch} onChange={(v: boolean) => notify('freshBatch', v)} /></div>
          <div className="sw"><Switch label="The monthly Club exclusive drops" checked={m.notify.exclusive} onChange={(v: boolean) => notify('exclusive', v)} /></div>
          <div className="sw"><Switch label="There are promos and new breads" checked={m.notify.promos} onChange={(v: boolean) => notify('promos', v)} /></div>
        </>}
      </div>
      <div className="group">
        <a className="row" href="/privacy#pv-contact-us"><svg viewBox="0 0 24 24" aria-hidden="true">{I.help}</svg><span className="t"><b>Help and contact</b><span>Ask at your branch, or see how to reach us</span></span><span className="ch" aria-hidden="true">›</span></a>
        <button type="button" className="row" style={{ color: 'var(--red-ink)' }} onClick={async () => { await signOut(); nav('/signin', { replace: true }); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true" style={{ stroke: 'var(--red-ink)' }}><path d="M15 4h4v16h-4" /><path d="M10 8l-4 4 4 4M6 12h10" /></svg><span className="t"><b>Sign out</b></span>
        </button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}><AndroidDownload /><InstallButton /></div>
      <p style={{ margin: 0, textAlign: 'center', fontSize: 12, color: 'var(--crust)' }}>Pidol's Bakeshop app, version 1.0</p>
      <ProductSheet product={sheet} onClose={() => setSheet(null)} />
    </ClubShell>
  );
}
