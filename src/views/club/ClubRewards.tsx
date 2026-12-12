'use client';
// Premium Bread Club · Rewards: Suki tier and points, rewards for points, vouchers, deals, how to earn, history.
import { useState } from 'react';
import { useNavigate } from '@/lib/router';
import { ClubShell } from '../../components/Shells';
import { useToast } from '../../components/Toasts';
import { Button, CountUp, EmptyState, Icon, Modal, ProgressBar, Skeleton, StatusPill } from '../../ds';
import { useApi } from '../../hooks/useApi';
import { useTitle } from '../../hooks/useTitle';
import { dayLabel } from '../../lib/format';
import { api, cartKey, TIERS, type RewardItem, type Voucher } from '../../services';
import { flushBag, Photo, useBag } from './parts';
import '../../styles/pages/clubrewards.css';
import { ShowMore } from '@/components/ShowMore';

const n = (v: number) => v.toLocaleString('en-PH');
/** "A bag of pandesal" → "bag of pandesal", so the copy reads "a free bag of pandesal". */
const freeName = (name: string) => name.replace(/^A /, '');

function Ticket({ v, children }: { v: Voucher; children?: React.ReactNode }) {
  const past = v.status === 'used' || v.status === 'expired';
  return (
    <li className={`rw-ticket${v.source === 'reward' ? ' is-reward' : ''}${past ? ' is-past' : ''}`}>
      <span className="rw-ticket__stub" aria-hidden="true"><Icon name={v.kind === 'free-item' ? 'croissant' : 'receipt'} size={26} /></span>
      <div className="rw-ticket__body">
        <span className="rw-ticket__src">{v.source === 'reward' ? 'Reward' : 'Deal'}</span>
        <h3>{v.title}</h3>
        <p>{v.detail}</p>
        <p>{v.status === 'used' ? 'Used' : v.status === 'expired' ? `Expired ${dayLabel(v.endsAt)}` : `Good until ${dayLabel(v.endsAt)}`}</p>
        {children && <div className="rw-ticket__act">{children}</div>}
      </div>
    </li>
  );
}

export default function ClubRewards() {
  useTitle('Rewards');
  const nav = useNavigate();
  const toast = useToast();
  const bag = useBag();
  const { data: loy } = useApi(() => api.club.loyalty(), []);
  const { data: rewards } = useApi(() => api.club.rewards(), []);
  const { data: vouchers } = useApi(() => api.club.vouchers(), []);
  const [confirm, setConfirm] = useState<RewardItem | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const ready = (vouchers || []).filter((v) => v.status === 'claimed');
  const past = (vouchers || []).filter((v) => v.status === 'used' || v.status === 'expired');
  const deals = (vouchers || []).filter((v) => v.status === 'available');
  const tierIdx = loy ? TIERS.findIndex((t) => t.tier === loy.tier) : -1;
  const cur = TIERS[tierIdx];
  const next = TIERS[tierIdx + 1];

  const redeem = async () => {
    if (!confirm) return;
    setBusy(confirm.id);
    try {
      const v = await api.club.redeemReward(confirm.id);
      toast({ tone: 'success', title: 'Salamat, Suki!', description: `${v.title} is in your vouchers.` });
      setConfirm(null);
    } catch (e) {
      toast({ tone: 'danger', title: (e as Error).message });
    } finally { setBusy(null); }
  };

  const claim = async (v: Voucher) => {
    setBusy(v.id);
    try {
      await api.club.claimVoucher(v.id);
      toast({ tone: 'success', title: 'Deal claimed', description: `${v.title} is in your vouchers.` });
    } catch (e) {
      toast({ tone: 'danger', title: (e as Error).message });
    } finally { setBusy(null); }
  };

  const applyVoucher = async (v: Voucher) => {
    if (!bag.cart) return;
    let qty = bag.cart.qty;
    // A free-item voucher needs the item in the bag: add one unless it's already there.
    if (v.kind === 'free-item' && v.productId && !Object.keys(qty).some((k) => k.split(':')[0] === v.productId)) {
      const p = bag.products.find((x) => x.id === v.productId);
      qty = { ...qty, [cartKey(v.productId, p?.variants?.[0].id)]: 1 };
    }
    // One update so the voucher and the added item land together.
    bag.update({ voucherId: v.id, qty });
    await flushBag();
    if (Object.values(qty).some((q) => q > 0)) nav('/club/checkout');
    else {
      toast({ tone: 'info', title: `${v.title} is ready`, description: 'Pick your bread. We’ll apply it at checkout.' });
      nav('/club/menu');
    }
  };

  return (
    <ClubShell page="clubrewards" active="rewards" title="Rewards" subtitle="Pidol's Suki">
      {/* Suki card */}
      <section className="rw-suki" aria-labelledby="rw-h">
        <h1 id="rw-h">Your Suki points</h1>
        {!loy ? <Skeleton lines={4} /> : <>
          <p className="rw-pts">
            <span className="disp num" aria-hidden="true"><CountUp value={loy.points} /></span>
            <span className="sr-only">{n(loy.points)} points</span>
            <span aria-hidden="true">points to spend</span>
          </p>
          <span className="rw-tier"><i aria-hidden="true"><Icon name="hand-coins" size={14} /></i>{loy.tier} tier</span>
          {next && loy.toNextTier != null ? (
            <div className="rw-next">
              <p><b className="num">{n(loy.toNextTier)}</b> more points to {next.tier}</p>
              <ProgressBar label={`${n(loy.toNextTier)} more points to ${next.tier}`} value={loy.lifetimePoints - cur.from} max={next.from - cur.from} />
            </div>
          ) : <p style={{ margin: 0, fontSize: 14 }}>You’re at our top tier. Maraming salamat!</p>}
          <ul className="rw-perks" aria-label={`${loy.tier} perks`}>
            {loy.perks.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <details className="rw-how">
            <summary>How tiers work</summary>
            <p style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--flour-mute)', lineHeight: 1.45 }}>Your tier follows the points you’ve earned all-time ({n(loy.lifetimePoints)} so far). Spending points never lowers it.</p>
            <ul className="rw-tiers">
              {TIERS.map((t) => (
                <li key={t.tier} aria-current={t.tier === loy.tier ? 'true' : undefined}>
                  <b>{t.tier}{t.tier === loy.tier ? ' (you)' : ''}</b>
                  <span className="from">{t.from ? `From ${n(t.from)} lifetime points` : 'Where everyone starts'}</span>
                  <ul>{t.perks.map((p) => <li key={p}>{p}</li>)}</ul>
                </li>
              ))}
            </ul>
          </details>
        </>}
      </section>

      {/* Your vouchers */}
      <section className="rw-sec" aria-labelledby="rw-v">
        <h2 id="rw-v" className="serif rw-h2">Your vouchers</h2>
        {!vouchers ? <Skeleton lines={3} /> : !ready.length ? (
          <EmptyState compact kind="first-use" icon="receipt" title="No vouchers yet" description="Redeem a reward or claim a deal below and it lands here." />
        ) : (
          <ul className="rw-tickets">
            {ready.map((v) => (
              <Ticket key={v.id} v={v}>
                <span style={{ fontSize: 13, color: 'var(--crust)' }}>{bag.cart?.voucherId === v.id ? 'In your bag' : ''}</span>
                <Button size="sm" variant="ink" onClick={() => applyVoucher(v)} disabled={!bag.ready} aria-label={`Use now: ${v.title}`}>Use now</Button>
              </Ticket>
            ))}
          </ul>
        )}
        {past.length > 0 && (
          <details className="rw-past">
            <summary>Past vouchers ({past.length})</summary>
            <ul className="rw-tickets">
              {past.map((v) => (
                <Ticket key={v.id} v={v}>
                  {v.status === 'used'
                    ? <StatusPill tone="neutral" icon="check" size="sm">Used</StatusPill>
                    : <StatusPill tone="danger" icon="triangle-alert" size="sm">Expired</StatusPill>}
                </Ticket>
              ))}
            </ul>
          </details>
        )}
      </section>

      {/* Rewards you can get */}
      <section className="rw-sec" aria-labelledby="rw-r">
        <h2 id="rw-r" className="serif rw-h2">Rewards you can get</h2>
        <p className="rw-sub">Trade points for bread. It goes to your vouchers, good for 30 days.</p>
        {!rewards || !loy ? <Skeleton lines={5} /> : (
          <ShowMore items={[...rewards].sort((a, b) => a.points - b.points)} phone={4} desktop={8} noun="rewards">{(vis) => (
<ul className="rw-grid">
            {vis.map((r) => {
              const short = r.points - loy.points;
              return (
                <li key={r.id} className="rw-item">
                  <Photo base={r.image} sizes="(max-width: 480px) 45vw, 210px" />
                  <h3>{r.name}</h3>
                  <p className="pts num">{n(r.points)} points</p>
                  {short > 0 && <p className="need" id={`need-${r.id}`}><span className="num">{n(short)}</span> more points</p>}
                  <Button size="sm" variant={short > 0 ? 'secondary' : 'ink'} disabled={short > 0} onClick={() => setConfirm(r)}
                    aria-label={`Redeem ${r.name} for ${n(r.points)} points`} aria-describedby={short > 0 ? `need-${r.id}` : undefined}>
                    Redeem
                  </Button>
                </li>
              );
            })}
          </ul>
)}</ShowMore>
        )}
      </section>

      {/* Deals to claim */}
      {(!vouchers || deals.length > 0) && (
        <section className="rw-sec" aria-labelledby="rw-d">
          <h2 id="rw-d" className="serif rw-h2">Deals to claim</h2>
          {!vouchers ? <Skeleton lines={3} /> : (
            <ShowMore items={deals} phone={2} desktop={3} noun="deals">{(vis) => (
<ul className="rw-tickets">
              {vis.map((v) => (
                <Ticket key={v.id} v={v}>
                  <span />
                  <Button size="sm" variant="secondary" loading={busy === v.id} onClick={() => claim(v)} aria-label={`Claim ${v.title}`}>Claim</Button>
                </Ticket>
              ))}
            </ul>
)}</ShowMore>
          )}
        </section>
      )}

      {/* How to earn */}
      <section className="card" aria-labelledby="rw-e">
        <h2 id="rw-e" className="serif rw-h2">How to earn</h2>
        <ul className="rw-earn">
          <li><span aria-hidden="true"><Icon name="receipt" size={18} /></span><span><b>Every order</b>{loy ? loy.rate : '1 point for every ₱10'}.</span></li>
          <li><span aria-hidden="true"><Icon name="calendar" size={18} /></span><span><b>Weekend double points</b>{loy?.tier === 'Ka-Pidol' ? 'You already earn double every day.' : loy?.tier === 'Suki' ? 'Yours as a Suki: 2 points for every ₱10 on Saturdays and Sundays.' : `Unlocks at Suki (${n(TIERS[1].from)} lifetime points).`}</span></li>
          <li><span aria-hidden="true"><Icon name="package" size={18} /></span><span><b>Bread plan bonus</b>Bonus points every month you’re on a bread plan.</span></li>
          <li><span aria-hidden="true"><Icon name="cake-slice" size={18} /></span><span><b>Birthday treat</b>{loy?.tier === 'Ka-Pidol' ? 'A free Happy Box on your birthday.' : 'Pandesal on us on your birthday.'}</span></li>
        </ul>
      </section>

      {/* Points history */}
      <section className="card" aria-labelledby="rw-hi">
        <h2 id="rw-hi" className="serif rw-h2">Points history</h2>
        {!loy ? <Skeleton lines={4} /> : !loy.history.length ? (
          <p style={{ margin: 0, fontSize: 14, color: 'var(--crust)' }}>Your points show up here after your first order.</p>
        ) : (
          <ShowMore items={loy.history} phone={3} desktop={5} noun="entries">{(vis) => (
<ul className="rw-hist">
            {vis.map((h) => (
              <li key={h.id}>
                <span className="l"><b>{h.label}</b><span>{dayLabel(h.at)}</span></span>
                <span className={`p num ${h.points >= 0 ? 'plus' : 'minus'}`}>
                  {h.points >= 0 ? '+' : '−'}{n(Math.abs(h.points))}<small>{h.points >= 0 ? 'earned' : 'used'}</small>
                </span>
              </li>
            ))}
          </ul>
)}</ShowMore>
        )}
      </section>

      <Modal open={!!confirm} onClose={() => !busy && setConfirm(null)} title="Redeem this reward?"
        footer={<>
          <Button variant="secondary" onClick={() => setConfirm(null)} disabled={!!busy}>Not now</Button>
          <Button onClick={redeem} loading={!!busy}>Use {confirm ? n(confirm.points) : ''} points</Button>
        </>}>
        {confirm && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>Use {n(confirm.points)} points for a free {freeName(confirm.name)}? It goes to your vouchers and is good for 30 days.</p>}
      </Modal>
    </ClubShell>
  );
}
