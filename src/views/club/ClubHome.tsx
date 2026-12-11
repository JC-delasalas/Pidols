'use client';
// Premium Bread Club · Home: the screen people open every morning.
// Greeting + where you get your bread, offers, what's coming out of the oven, your order, the menu, deals, points and plan.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { ClubShell } from '@/components/Shells';
import { useToast } from '@/components/Toasts';
import { Button, Icon, Modal, ProgressBar, SegmentedControl, Select, Skeleton, StatusPill } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLabel, peso, relDay, time } from '@/lib/format';
import { api, SECTIONS, TIERS, type Cart, type FreshBatch, type Loyalty, type Order, type Product, type Promo, type RewardItem, type Voucher } from '@/services';
import { BagBar, Photo, ProductSheet, ProductTile, flushBag, reloadBag, useBag } from './parts';
import { STATUS_PILL } from './status';
import '@/styles/pages/clubhome2.css';

const BRANCHES: Record<string, { short: string; label: string }> = {
  'STB-01': { short: 'Sto. Tomas', label: 'Pidol’s Sto. Tomas, Batangas' },
  'ANG-23': { short: 'Angeles', label: 'Pidol’s Angeles, Pampanga' },
  'DVO-20': { short: 'Davao', label: 'Pidol’s Davao' },
};
const BRANCH_OPTIONS = Object.entries(BRANCHES).map(([value, b]) => ({ value, label: b.label }));
const MODE_OPTIONS = [{ value: 'pickup', label: 'Pick up', icon: 'store' }, { value: 'delivery', label: 'Delivery', icon: 'truck' }];
const branchShort = (id?: string) => (id && BRANCHES[id]?.short) || 'Sto. Tomas';
const pts = (n: number) => n.toLocaleString('en-PH');

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Magandang umaga' : h < 18 ? 'Magandang hapon' : 'Magandang gabi';
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** "in 25 min", "in 2 h 10 min", "tomorrow" */
function untilLabel(iso: string, now: number) {
  const at = new Date(iso);
  const mins = Math.round((+at - now) / 60000);
  if (mins <= 0) return 'Out now';
  const today = new Date(now);
  if (at.toDateString() !== today.toDateString()) return 'Tomorrow';
  if (mins < 60) return `in ${mins} min`;
  const h = Math.floor(mins / 60), m = mins % 60;
  return m ? `in ${h} h ${m} min` : `in ${h} h`;
}

/** Section heading with an optional "See all" link on the right. */
function Head({ id, title, eyebrow, href, linkText = 'See all', linkHint }: { id: string; title: string; eyebrow?: React.ReactNode; href?: string; linkText?: string; linkHint?: string }) {
  return (
    <div className="ch-head">
      <div className="ch-head__text">
        {eyebrow && <p className="ch-eyebrow">{eyebrow}</p>}
        <h2 id={id} className="serif ch-h2">{title}</h2>
      </div>
      {href && <a className="ch-seeall" href={href}>{linkText}{linkHint && <span className="sr-only"> {linkHint}</span>}<Icon name="chevron-right" size={16} /></a>}
    </div>
  );
}

export default function ClubHome() {
  useTitle('Bread Club home');
  const { session } = useAuth();
  const toast = useToast();
  const bag = useBag();
  const first = session!.user.name.split(' ')[0];

  const { data: loyalty } = useApi(() => api.club.loyalty(), []);
  const { data: promos, loading: promosLoading } = useApi(() => api.club.promos(), []);
  const { data: vouchers } = useApi(() => api.club.vouchers(), []);
  const { data: orders } = useApi(() => api.club.myOrders(), []);
  const { data: rewards } = useApi(() => api.club.rewards(), []);
  const { data: m } = useApi(() => api.club.membership(), []);
  const { data: plans } = useApi(() => api.catalog.plans(), []);
  const branchId = bag.cart?.branchId;
  const { data: batches } = useApi(() => (branchId ? api.club.freshBatches(branchId) : Promise.resolve(undefined as FreshBatch[] | undefined)), [branchId]);

  const [selected, setSelected] = useState<Product | null>(null);
  const [changing, setChanging] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const products = bag.products;
  const byId = useCallback((id?: string) => (id ? products.find((p) => p.id === id) : undefined), [products]);

  // Orders: the one in progress, and the most recent one to order again (a finished one if there is one).
  const sorted = useMemo(() => [...(orders || [])].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), [orders]);
  const active = sorted.find((o) => !['picked_up', 'cancelled'].includes(o.status));
  const again = sorted.find((o) => o.status === 'picked_up') || sorted.find((o) => o.status !== 'cancelled');

  async function claim(id: string) {
    const have = vouchers?.find((v) => v.id === id);
    if (have && have.status === 'claimed') { toast({ tone: 'info', title: 'You already have this deal.', description: 'It’s in your vouchers, ready to use at checkout.' }); return; }
    if (have && (have.status === 'used' || have.status === 'expired')) { toast({ tone: 'warning', title: have.status === 'used' ? 'You’ve already used this deal.' : 'This deal has ended.' }); return; }
    setBusy(id);
    try { await api.club.claimVoucher(id); toast({ tone: 'success', title: 'Deal claimed. It’s in your vouchers.', description: 'Pick it at checkout.' }); }
    catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    finally { setBusy(null); }
  }

  async function orderAgain(o: Order) {
    setBusy(o.id);
    try {
      await flushBag();
      await api.club.reorder(o.id);
      await reloadBag();
      const n = o.lines.reduce((a, l) => a + l.qty, 0);
      toast({ tone: 'success', title: 'Added to your bag. Salamat!', description: `${n} ${n === 1 ? 'item' : 'items'} from order ${o.id}.` });
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    finally { setBusy(null); }
  }

  function promoAction(p: Promo) {
    if (p.cta.productId) { const prod = byId(p.cta.productId); if (prod) setSelected(prod); }
    else if (p.cta.dealId) claim(p.cta.dealId);
  }

  return (
    <ClubShell page="clubhome2" active="home" title="Premium Bread Club" subtitle={`${branchShort(branchId)} branch`}>
      {/* 1. Greeting */}
      <header className="ch-greet">
        <div className="ch-greet__top">
          <h1 className="disp ch-h1">{greeting()}, {first}.</h1>
          {loyalty ? (
            <a className="ch-chip" href="/club/rewards" aria-label={`${pts(loyalty.points)} points, ${loyalty.tier} tier. See rewards`}>
              <Icon name="hand-coins" size={16} /><span className="num">{pts(loyalty.points)} pts</span><span aria-hidden="true">·</span><span>{loyalty.tier}</span>
            </a>
          ) : <Skeleton width={120} height={36} radius={999} />}
        </div>
        {bag.cart ? (
          <div className="ch-where">
            <Icon name={bag.cart.mode === 'pickup' ? 'store' : 'truck'} size={18} />
            <p className="ch-where__text">{bag.cart.mode === 'pickup' ? 'Pick up at' : 'Delivery from'} <b>Pidol’s {branchShort(bag.cart.branchId)}</b></p>
            <button type="button" className="ch-where__change" onClick={() => setChanging(true)} aria-haspopup="dialog">Change<span className="sr-only"> pickup or delivery and branch</span></button>
          </div>
        ) : <Skeleton height={44} radius={999} />}
      </header>

      {/* 2. Promos */}
      <section aria-labelledby="promo-h" className="ch-sec">
        <h2 id="promo-h" className="sr-only">Offers and news</h2>
        {promosLoading && !promos ? <Skeleton height={330} radius={28} /> : promos && promos.length > 0 && (
          <PromoCarousel promos={promos} vouchers={vouchers} busy={busy} onAction={promoAction} />
        )}
      </section>

      {/* 3. Mainit pa */}
      <section aria-labelledby="fresh-h" className="ch-sec">
        <Head id="fresh-h" title={`Out of the oven at ${branchShort(branchId)}`} eyebrow={<><Steam /> Mainit pa! <span className="ch-live"><span className="ch-live__dot" aria-hidden="true" />Live</span></>} />
        {!batches ? <Skeleton height={124} radius={20} /> : batches.length === 0 ? (
          <p className="ch-muted">No more batches today. The ovens start again before 5 AM.</p>
        ) : <FreshStrip batches={batches} byId={byId} onOpen={setSelected} />}
      </section>

      {/* 4. Active order */}
      {active && (
        <section aria-labelledby="active-h" className="ch-sec">
          <Head id="active-h" title="Your order" />
          <ActiveOrder order={active} byId={byId} />
        </section>
      )}

      {/* 5. Categories */}
      <section aria-labelledby="cat-h" className="ch-sec">
        <Head id="cat-h" title="Shop by category" href="/club/menu" linkText="Full menu" />
        <ul className="ch-cats">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a className="ch-cat" href={`/club/menu#${s.id}`}>
                <Photo base={s.image} className="ch-cat__img" sizes="120px" />
                <span className="ch-cat__label">{s.short}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 6. Bestsellers */}
      <section aria-labelledby="best-h" className="ch-sec">
        <Head id="best-h" title="Bestsellers" href="/club/menu" linkHint="bestsellers on the menu" />
        {!bag.ready ? <Skeleton height={220} radius={22} /> : (
          <div className="clx-scroller" tabIndex={0} role="region" aria-label="Bestsellers, scroll sideways for more">
            {[...products.filter((p) => p.clubOnly), ...products.filter((p) => !p.clubOnly && p.tags?.includes('bestseller'))].map((p) => (
              <ProductTile key={p.id} product={p} onOpen={setSelected} />
            ))}
          </div>
        )}
      </section>

      {/* 7. Order again */}
      {(!orders || again) && (
        <section aria-labelledby="again-h" className="ch-sec">
          <Head id="again-h" title="Order again" eyebrow={again ? `From ${dayLabel(again.slotDate + 'T00:00:00')} · ${again.id}` : undefined} />
          {!orders || !bag.ready ? <Skeleton height={160} radius={24} /> : again && (
            <div className="ch-card ch-again">
              <ul className="ch-again__list">
                {again.lines.map((l) => {
                  const p = byId(l.productId);
                  return (
                    <li key={l.productId + l.name} className="ch-again__item">
                      {p ? <Photo base={p.image} className="ch-again__img" sizes="52px" /> : <span className="ch-again__img" aria-hidden="true" />}
                      <span className="ch-again__name"><span className="num">{l.qty} ×</span> {l.name}</span>
                      <span className="ch-again__price num">{peso(l.unitPrice * l.qty)}</span>
                    </li>
                  );
                })}
              </ul>
              <Button variant="ink" shape="pill" icon="plus" fullWidth loading={busy === again.id} onClick={() => orderAgain(again)}>Add all to bag</Button>
            </div>
          )}
        </section>
      )}

      {/* 8. Deals */}
      <section aria-labelledby="deals-h" className="ch-sec">
        <Head id="deals-h" title="Deals for you" href="/club/rewards" linkText="See all rewards" />
        {!vouchers ? <Skeleton lines={3} /> : <Deals vouchers={vouchers} busy={busy} onClaim={claim} />}
      </section>

      {/* 9. Rewards progress */}
      <section aria-labelledby="rw-h" className="ch-sec">
        <Head id="rw-h" title="Pidol’s Rewards" href="/club/rewards" linkHint="rewards" />
        {!loyalty || !rewards ? <Skeleton height={170} radius={24} /> : <RewardsCard loyalty={loyalty} rewards={rewards} />}
      </section>

      {/* 10. Plan */}
      <section aria-labelledby="plan-h" className="ch-sec">
        <Head id="plan-h" title="Your plan" />
        {!m || !plans ? <Skeleton height={150} radius={24} /> : (() => {
          const plan = plans.find((p) => p.id === m.planId);
          const got = Math.min(m.boxesThisMonth, m.boxesPerMonth);
          return (
            <div className="ch-card ch-plan">
              <div className="ch-plan__top">
                <p className="ch-plan__name serif">{plan?.name || 'Bread'} plan</p>
                <StatusPill size="sm" tone={m.status === 'active' ? 'success' : m.status === 'paused' ? 'warning' : 'neutral'} icon={m.status === 'active' ? 'circle-check' : 'clock'}>
                  {m.status === 'active' ? 'Active' : m.status === 'paused' ? 'Paused' : 'Cancelled'}
                </StatusPill>
              </div>
              <ProgressBar value={got} max={m.boxesPerMonth} label={`${got} of ${m.boxesPerMonth} boxes this month`} showValue />
              <div className="ch-plan__foot">
                <p className="ch-plan__next"><span className="ch-small">Next box</span><b>{m.status === 'active' ? `${dayLabel(m.nextBox)}, ${time(m.nextBox)}${m.skippedNext ? ' (skipped)' : ''}` : `None while ${m.status}`}</b></p>
                <a className="ch-btn ch-btn--ink" href="/club/plans">Manage<span className="sr-only"> your plan</span></a>
              </div>
            </div>
          );
        })()}
      </section>

      <ProductSheet product={selected} onClose={() => setSelected(null)} />
      {changing && bag.cart && <WhereModal cart={bag.cart} onChange={bag.update} onClose={() => setChanging(false)} />}
      <BagBar />
    </ClubShell>
  );
}

/* ---------------- Pieces ---------------- */

function Steam() {
  return (
    <svg className="ch-steam" viewBox="0 0 24 24" width={18} height={18} aria-hidden="true">
      <path d="M8 20c0-3 2-3 2-6s-2-3-2-6" /><path d="M13 20c0-3 2-3 2-6s-2-3-2-6" /><path d="M18 20c0-2 1.4-2.4 1.4-4.4" />
    </svg>
  );
}

function WhereModal({ cart, onChange, onClose }: { cart: Cart; onChange: (patch: Partial<Cart>) => void; onClose: () => void }) {
  return (
    <Modal open title="How do you want your bread?" description="This applies to your bag and the times shown on Home." onClose={onClose}
      footer={<Button variant="ink" shape="pill" onClick={onClose}>Done</Button>}>
      <div className="ch-where-form">
        <SegmentedControl tone="brand" size="touch" label="How you get it" value={cart.mode} onChange={(v: Cart['mode']) => onChange({ mode: v })} options={MODE_OPTIONS} />
        <Select size="touch" label={cart.mode === 'pickup' ? 'Pick up at' : 'Deliver from'} value={cart.branchId} onChange={(v: string) => onChange({ branchId: v })} options={BRANCH_OPTIONS} />
      </div>
    </Modal>
  );
}

function PromoCarousel({ promos, vouchers, busy, onAction }: { promos: Promo[]; vouchers?: Voucher[]; busy: string | null; onAction: (p: Promo) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const slides = () => Array.from(ref.current?.children || []) as HTMLElement[];
  const onScroll = () => {
    const el = ref.current; if (!el) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    let best = 0, d = Infinity;
    slides().forEach((s, n) => { const dd = Math.abs(s.offsetLeft - pad - el.scrollLeft); if (dd < d) { d = dd; best = n; } });
    setI(best);
  };
  const go = (n: number) => {
    const el = ref.current; const s = slides()[n]; if (!el || !s) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    el.scrollTo({ left: s.offsetLeft - pad, behavior: reducedMotion() ? 'auto' : 'smooth' });
    setI(n);
  };
  return (
    <div className="ch-promos">
      <div ref={ref} className="ch-promos__track" onScroll={onScroll} tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Offers, swipe or use the arrows below">
        {promos.map((p, n) => {
          const claimed = p.cta.dealId && vouchers?.find((v) => v.id === p.cta.dealId)?.status === 'claimed';
          return (
            <article key={p.id} className={`ch-promo ch-promo--${p.tone}`} role="group" aria-roledescription="slide" aria-label={`${n + 1} of ${promos.length}: ${p.title}`}>
              <Photo base={p.image} alt={p.alt} className="ch-promo__img" sizes="(max-width: 480px) 90vw, 420px" eager={n === 0} />
              <div className="ch-promo__body">
                <p className="ch-promo__label">{p.label}</p>
                <h3 className="disp ch-promo__title">{p.title}</h3>
                <p className="ch-promo__text">{p.body}</p>
                <div className="ch-promo__foot">
                  {p.cta.href ? (
                    <a className="ch-btn ch-promo__cta" href={p.cta.href}>{p.cta.label}<Icon name="chevron-right" size={18} /></a>
                  ) : claimed ? (
                    <span className="ch-promo__done"><Icon name="circle-check" size={18} />Claimed, ready at checkout</span>
                  ) : (
                    <button type="button" className="ch-btn ch-promo__cta" disabled={!!busy && busy === p.cta.dealId} onClick={() => onAction(p)}>
                      {busy && busy === p.cta.dealId ? 'Claiming…' : p.cta.label}<Icon name="chevron-right" size={18} />
                    </button>
                  )}
                  {p.endsAt && <span className="ch-promo__ends">Until {dayLabel(p.endsAt)}</span>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="ch-promos__ctrl">
        <button type="button" className="ch-round" onClick={() => go(Math.max(0, i - 1))} disabled={i === 0} aria-label="Previous offer"><Icon name="chevron-left" size={20} /></button>
        <div className="ch-dots" aria-hidden="true">{promos.map((p, n) => <span key={p.id} className={n === i ? 'is-on' : ''} />)}</div>
        <p className="ch-count num" aria-live="polite">{i + 1} of {promos.length}</p>
        <button type="button" className="ch-round" onClick={() => go(Math.min(promos.length - 1, i + 1))} disabled={i === promos.length - 1} aria-label="Next offer"><Icon name="chevron-right" size={20} /></button>
      </div>
    </div>
  );
}

function FreshStrip({ batches, byId, onOpen }: { batches: FreshBatch[]; byId: (id?: string) => Product | undefined; onOpen: (p: Product) => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  return (
    <div className="clx-scroller ch-fresh-wrap" tabIndex={0} role="region" aria-label="Next batches out of the oven, scroll sideways for more"><ul className="ch-fresh">
      {batches.slice(0, 6).map((b, n) => {
        const p = byId(b.productId);
        const inner = (
          <>
            <span className="ch-fresh__when"><span className="ch-fresh__time num">{time(b.outAt)}</span><span className="ch-fresh__rel">{untilLabel(b.outAt, now)}</span></span>
            <span className="ch-fresh__name">{b.product}</span>
            {n === 0 && <span className="ch-fresh__next">Next out</span>}
          </>
        );
        return (
          <li key={b.id} className={`ch-fresh__card${n === 0 ? ' is-next' : ''}`}>
            {p ? <button type="button" className="ch-fresh__btn" onClick={() => onOpen(p)} aria-label={`${b.product}, out at ${time(b.outAt)}, ${untilLabel(b.outAt, now)}. See details`}>{inner}</button> : <div className="ch-fresh__btn">{inner}</div>}
          </li>
        );
      })}
    </ul></div>
  );
}

function ActiveOrder({ order, byId }: { order: Order; byId: (id?: string) => Product | undefined }) {
  const p = byId(order.lines[0]?.productId);
  const n = order.lines.reduce((a, l) => a + l.qty, 0);
  const day = relDay(order.slotDate);
  return (
    <a className="ch-card ch-order" href={`/club/orders/${order.id}`}>
      {p ? <Photo base={p.image} className="ch-order__img" sizes="76px" /> : <span className="ch-order__img" aria-hidden="true" />}
      <span className="ch-order__text">
        <StatusPill {...STATUS_PILL[order.status]} size="sm" />
        <span className="ch-order__when">{order.mode === 'pickup' ? 'Pick up' : 'Delivery'} {day === 'Today' || day === 'Tomorrow' ? day.toLowerCase() : 'on ' + day}, {order.slotTime} · {branchShort(order.branchId)}</span>
        <span className="ch-order__items">{order.lines.map((l) => `${l.name.split(',')[0]} × ${l.qty}`).join(', ')}</span>
        <span className="ch-order__meta">{order.id} · {n} {n === 1 ? 'item' : 'items'} · <span className="num">{peso(order.total)}</span></span>
      </span>
      <Icon name="chevron-right" size={22} />
    </a>
  );
}

function Deals({ vouchers, busy, onClaim }: { vouchers: Voucher[]; busy: string | null; onClaim: (id: string) => void }) {
  const list = vouchers.filter((v) => v.status === 'available' || v.status === 'claimed').sort((a, b) => (a.status === b.status ? 0 : a.status === 'available' ? -1 : 1));
  if (!list.length) return <p className="ch-muted">No new deals right now. Check back tomorrow morning.</p>;
  return (
    <ul className="ch-deals">
      {list.slice(0, 4).map((v) => (
        <li key={v.id} className={`ch-deal${v.status === 'claimed' ? ' is-claimed' : ''}`}>
          <span className="ch-deal__icon" aria-hidden="true"><Icon name={v.source === 'reward' ? 'hand-coins' : 'receipt'} size={20} /></span>
          <span className="ch-deal__text">
            <span className="ch-deal__title">{v.title}</span>
            <span className="ch-deal__detail">{v.detail} · until {dayLabel(v.endsAt)}</span>
            {v.status === 'claimed' && <span className="ch-deal__ready"><Icon name="circle-check" size={16} />Ready to use at checkout</span>}
          </span>
          {v.status === 'available' && (
            <button type="button" className="ch-btn ch-btn--ink ch-deal__claim" disabled={busy === v.id} onClick={() => onClaim(v.id)}>
              {busy === v.id ? 'Claiming…' : 'Claim'}<span className="sr-only"> {v.title}</span>
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function RewardsCard({ loyalty, rewards }: { loyalty: Loyalty; rewards: RewardItem[] }) {
  const cur = TIERS.find((t) => t.tier === loyalty.tier) || TIERS[0];
  const next = TIERS.find((t) => t.tier === loyalty.nextTier);
  const byCost = [...rewards].sort((a, b) => a.points - b.points);
  const best = [...byCost].reverse().find((r) => r.points <= loyalty.points);
  const cheapest = byCost[0];
  return (
    <div className="ch-card ch-rw">
      <div className="ch-rw__top">
        <p className="ch-rw__pts"><span className="disp num">{pts(loyalty.points)}</span> <span>points</span></p>
        <span className="ch-rw__tier">{loyalty.tier}</span>
      </div>
      {next && loyalty.toNextTier !== undefined ? (
        <ProgressBar value={loyalty.lifetimePoints - cur.from} max={next.from - cur.from}
          label={`${pts(loyalty.toNextTier)} more lifetime points to ${next.tier}`} />
      ) : <p className="ch-small">You’re at the top tier. Salamat, Ka-Pidol!</p>}
      <div className="ch-rw__get">
        {best ? (
          <a href="/club/rewards" className="ch-rw__reward">
            <Photo base={best.image} className="ch-rw__img" sizes="56px" />
            <span><span className="ch-small">You can get</span><b>{best.name}</b><span className="ch-small num">{pts(best.points)} points</span></span>
            <Icon name="chevron-right" size={18} />
          </a>
        ) : cheapest && (
          <p className="ch-rw__need"><b className="num">{pts(cheapest.points - loyalty.points)} more points</b> for {cheapest.name.charAt(0).toLowerCase() + cheapest.name.slice(1)}.</p>
        )}
      </div>
      <p className="ch-small">{loyalty.rate}.</p>
    </div>
  );
}
