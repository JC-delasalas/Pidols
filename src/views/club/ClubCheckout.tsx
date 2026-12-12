'use client';
// Premium Bread Club · Checkout: when and where, the bag (editable), add-ons, voucher, points, payment and the total.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from '@/lib/router';
import { ClubShell } from '../../components/Shells';
import { useToast } from '../../components/Toasts';
import { Button, EmptyState, Icon, QuantityStepper, RadioGroup, SegmentedControl, Select, Skeleton, Switch, TextField } from '../../ds';
import { useApi } from '../../hooks/useApi';
import { useTitle } from '../../hooks/useTitle';
import { dayLabel, peso } from '../../lib/format';
import { api, voucherDiscount, type Cart, type PaymentMethod, type Product } from '../../services';
import { flushBag, Photo, ProductSheet, ProductTile, reloadBag, useBag } from './parts';
import '../../styles/pages/clubcheckout.css';

const SLOTS = ['5:30 AM', '6:00 AM', '6:30 AM', '7:00 AM', '7:30 AM', '8:00 AM'];
const FULL = new Set(['5:30 AM']);
const MODE_OPTIONS = [{ value: 'pickup', label: 'Pick up', icon: 'store' }, { value: 'delivery', label: 'Delivery', icon: 'truck' }];
const METHODS: { id: PaymentMethod; mark: React.ReactNode; markStyle: React.CSSProperties; name: string; sub: string }[] = [
  { id: 'gcash', mark: 'G', markStyle: { background: 'var(--oven)', color: 'var(--butter)' }, name: 'GCash', sub: 'Linked to 0917 ••• 4567' },
  { id: 'maya', mark: 'M', markStyle: { background: 'var(--oven)', color: 'var(--butter)' }, name: 'Maya', sub: 'Pay in the Maya app' },
  { id: 'card', mark: <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="#f0b04f" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><rect x={3} y={6} width={18} height={12} rx={2} /><path d="M3 10h18" /></svg>, markStyle: { background: 'var(--oven)' }, name: 'Debit or credit card', sub: 'Visa or Mastercard' },
  { id: 'cash', mark: '₱', markStyle: { background: 'var(--butter)', color: 'var(--oven)' }, name: 'Cash at the counter', sub: 'Pay when you pick up' },
];

export default function ClubCheckout() {
  useTitle('Checkout');
  const nav = useNavigate();
  const toast = useToast();
  const bag = useBag();
  const { data: m } = useApi(() => api.club.membership(), []);
  const { data: vouchers } = useApi(() => api.club.vouchers(), []);
  const { data: loyalty } = useApi(() => api.club.loyalty(), []);
  const [method, setMethod] = useState<PaymentMethod>('gcash');
  const [usePts, setUsePts] = useState(true);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const { data: allBranches } = useApi(() => api.catalog.branches(), []);
  const [addr, setAddr] = useState<string | null>(null);
  const [addrErr, setAddrErr] = useState<string | undefined>();

  const { cart, lines, products, subtotal, count } = bag;
  const usable = (vouchers || []).filter((v) => v.status === 'claimed');
  const voucher = usable.find((v) => v.id === cart?.voucherId);
  // A voucher that was used or has expired since it was picked: take it off the bag.
  useEffect(() => { if (!placed && cart?.voucherId && vouchers && !voucher) bag.update({ voucherId: undefined }); }, [cart?.voucherId, vouchers, voucher, placed]); // eslint-disable-line react-hooks/exhaustive-deps

  // "Kasama ba ang kape?": coffee first, then bestsellers, none already in the bag.
  const addOns = useMemo(() => {
    const inBag = (p: Product) => Object.keys(cart?.qty || {}).some((k) => k === p.id || k.startsWith(p.id + ':'));
    const pool = [...products.filter((p) => p.section === 'coffee'), ...products.filter((p) => p.tags?.includes('bestseller') && p.section !== 'coffee')];
    return pool.filter((p) => !p.clubOnly && !inBag(p)).slice(0, 6);
  }, [products, cart?.qty]);

  const h1 = (text: string) => <h1 className="disp" style={{ paddingTop: 6 }}>{text}</h1>;
  if (placed || !bag.ready || !m) return <ClubShell page="clubcheckout" active="menu" title="Checkout" subtitle="Review and pay">{h1(placed ? 'Salamat!' : 'Almost warm.')}<Skeleton lines={8} /></ClubShell>;
  if (!lines.length) return (
    <ClubShell page="clubcheckout" active="menu" title="Checkout" subtitle="Review and pay">
      {h1('Your bag is empty.')}
      <EmptyState kind="first-use" title="Nothing to check out yet" description="Pick your breads on the menu, then come back here to pay." action={<Button href="/club/menu">See the menu</Button>} />
    </ClubShell>
  );

  const c = cart!;
  const pick = c.mode === 'pickup';
  const update = (patch: Partial<Cart>) => bag.update(patch);
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);

  // Same maths as placeOrder: voucher first, then up to 250 points (10 points = ₱1).
  const vd = voucherDiscount(voucher, lines);
  const afterVoucher = subtotal - vd.off;
  const ptsAvail = Math.min(250, m.points, Math.floor(afterVoucher) * 10);
  const pts = usePts ? ptsAvail : 0;
  const total = afterVoucher - pts / 10;
  const weekend = [0, 6].includes(new Date().getDay());
  const mult = loyalty && (loyalty.tier === 'Ka-Pidol' || (loyalty.tier === 'Suki' && weekend)) ? 2 : 1;
  const earn = Math.floor(total / 10) * mult;
  const blocked = vd.reason ? `Your voucher can’t be used yet. ${vd.reason} Or choose “No voucher”.` : '';
  const label: Record<PaymentMethod, string> = { gcash: `Pay ${peso(total)} with GCash`, maya: `Pay ${peso(total)} with Maya`, card: `Pay ${peso(total)} by card`, cash: pick ? `Reserve, pay ${peso(total)} at pickup` : `Pay ${peso(total)} in cash on delivery` };
  // Every open branch, A to Z, so members outside the first three can order too (audit finding 5).
  const BRANCHES = (allBranches || []).filter((b) => b.status === 'open' || b.id === c.branchId)
    .sort((a, b) => a.name.localeCompare(b.name)).map((b) => ({ value: b.id, label: `Pidol’s ${b.name}` }));
  const branchName = BRANCHES.find((b) => b.value === c.branchId)?.label || 'Pidol’s';
  const address = addr ?? c.address ?? '';

  const place = async () => {
    if (blocked) return;
    if (!pick && !address.trim()) { setAddrErr('Add the address where we should deliver.'); document.getElementById('ck-addr')?.focus(); return; }
    if (!pick && address !== (c.address ?? '')) bag.update({ address });
    setBusy(true);
    try {
      await flushBag();
      if (method !== 'cash') { setPaying(true); await new Promise((r) => setTimeout(r, 1200)); }
      const order = await api.club.placeOrder({ usePoints: pts > 0, method });
      setPlaced(true);
      toast({ tone: 'success', title: `Order ${order.id} confirmed. Salamat!`, description: `You earned ${order.pointsEarned} points.` });
      nav(`/club/orders/${order.id}`, { replace: true });
      reloadBag();
    } catch (e) {
      toast({ tone: 'danger', title: 'We couldn’t place your order', description: (e as Error).message });
      setBusy(false); setPaying(false);
    }
  };

  return (
    <ClubShell page="clubcheckout" active="menu" title="Checkout" subtitle="Review and pay">
      {h1('Almost warm.')}

      <section className="card" aria-labelledby="when-h">
        <h2 id="when-h" className="serif ck-h">How you get it</h2>
        <SegmentedControl tone="brand" size="touch" label="Pick up or delivery" value={c.mode} onChange={(v: Cart['mode']) => update({ mode: v })} options={MODE_OPTIONS} />
        <Select size="touch" label={pick ? 'Pick up at' : 'Deliver from'} value={c.branchId} onChange={(v: string) => update({ branchId: v })} options={BRANCHES.length ? BRANCHES : [{ value: c.branchId, label: branchName }]} />
        {!pick && (
          <>
            <TextField id="ck-addr" label="Delivery address" autoComplete="street-address" placeholder="House no., street, barangay, city" value={address}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setAddr(e.target.value); setAddrErr(undefined); }}
              onBlur={() => { if (address !== (c.address ?? '')) bag.update({ address }); }}
              hint="We deliver from the branch you picked above." error={addrErr} />
            <p className="ck-note">The delivery fee isn’t included in this total. The branch texts you the fee and checks that your address is in range before your order leaves.</p>
          </>
        )}
        <div className="ck-slots">
          <h3 id="slot-h" className="ck-h3">{pick ? 'Pickup' : 'Delivery'} time: tomorrow, {dayLabel(tomorrow)}</h3>
          <div role="group" aria-labelledby="slot-h" aria-describedby="slot-note" className="ck-slotgrid">
            {SLOTS.map((t) => (
              <button key={t} type="button" className="slot" aria-pressed={c.slotTime === t} disabled={FULL.has(t)} onClick={() => update({ slotTime: t })}>
                {t}{FULL.has(t) && <span className="sr-only"> (full)</span>}
              </button>
            ))}
          </div>
          <p id="slot-note" className="ck-note">5:30 AM is full. Your batch comes out of the oven just before your time{pick ? '' : ', then goes straight to your home address'}.</p>
        </div>
      </section>

      <section className="card" aria-labelledby="items-h">
        <div className="ck-head">
          <h2 id="items-h" className="serif ck-h">Your bag <span className="ck-n">{count} {count === 1 ? 'item' : 'items'}</span></h2>
          <a className="edit" href="/club/menu">Add more<span className="sr-only"> from the menu</span></a>
        </div>
        <ul className="ck-lines">
          {lines.map((l) => (
            <li className="li" key={l.key}>
              <Photo base={l.product.image} className="ck-img" sizes="56px" />
              <div className="n">
                {l.name}
                <small className="num">{peso(l.unitPrice)} each · <b>{peso(l.total)}</b></small>
                <div className="ck-act">
                  <QuantityStepper label={l.name} labelHidden value={l.qty} min={0} max={20} unit="" onChange={(v: number) => bag.set(l.key, v)} />
                  <button type="button" className="ck-remove" aria-label={`Remove ${l.name}`} onClick={() => { bag.set(l.key, 0); toast({ tone: 'info', title: `${l.name} removed` }); }}>
                    <Icon name="trash-2" size={18} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {addOns.length > 0 && (
        <section aria-labelledby="addon-h" className="ck-addons">
          <h2 id="addon-h" className="serif ck-h">Kasama ba ang kape?</h2>
          <p className="ck-note">Coffee and bestsellers to go with your order.</p>
          <div className="clx-scroller" role="region" aria-label="Add-ons: coffee and bestsellers" tabIndex={0}>
            {addOns.map((p) => <ProductTile key={p.id} product={p} onOpen={setSelected} />)}
          </div>
        </section>
      )}

      <section className="card" aria-labelledby="v-h">
        <div className="ck-head">
          <h2 id="v-h" className="serif ck-h">Voucher</h2>
          <a className="edit" href="/club/rewards">Get more<span className="sr-only"> vouchers in Rewards</span></a>
        </div>
        {!vouchers ? <Skeleton lines={2} /> : usable.length ? (
          <RadioGroup label="Use a voucher on this order" value={voucher?.id || 'none'} onChange={(v: string) => update({ voucherId: v === 'none' ? undefined : v })}
            options={[
              { value: 'none', label: 'No voucher' },
              ...usable.map((v) => {
                const r = voucherDiscount(v, lines);
                return { value: v.id, label: <b>{v.title}</b>, description: <>{v.detail}. <span className={r.reason ? 'ck-warn' : 'ck-ok'}>{r.reason || `Saves ${peso(r.off)} on this order.`}</span></> };
              }),
            ]} />
        ) : (
          <p className="ck-note">No vouchers ready to use. Claim a deal or trade points for a free treat in <a className="edit" href="/club/rewards">Rewards</a>.</p>
        )}
        <p role="status" className={voucher ? (vd.reason ? 'ck-vstat ck-vstat--warn' : 'ck-vstat') : 'sr-only'}>
          {voucher ? (vd.reason ? <><Icon name="circle-alert" size={18} />{vd.reason}</> : <><Icon name="circle-check" size={18} />{voucher.title}: {peso(vd.off)} off this order.</>) : ''}
        </p>
      </section>

      <section className="card" aria-labelledby="pts-h" style={{ background: 'var(--butter)' }}>
        <h2 id="pts-h" className="sr-only">Rewards points</h2>
        <Switch label={ptsAvail ? `Use ${ptsAvail} points, save ${peso(ptsAvail / 10)}` : 'Use points'}
          description={`You have ${m.points.toLocaleString('en-PH')} points. 10 points = ₱1, up to 250 points an order, taken after your voucher.`}
          checked={usePts && ptsAvail > 0} onChange={(v: boolean) => setUsePts(v)} disabled={!ptsAvail} />
      </section>

      <section aria-labelledby="pay-h" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 id="pay-h" className="serif ck-h">Pay with</h2>
        <div role="group" aria-labelledby="pay-h" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {METHODS.map((x) => (
            <button key={x.id} type="button" className="pay" aria-pressed={method === x.id} onClick={() => setMethod(x.id)}>
              <span className="mark" style={x.markStyle} aria-hidden="true">{x.mark}</span><span className="t"><b>{x.id === 'cash' && !pick ? 'Cash on delivery' : x.name}</b><span>{x.id === 'cash' && !pick ? 'Pay the rider when your bread arrives' : x.sub}</span></span><span className="dot" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      <section className="card" aria-labelledby="sum-h">
        <h2 id="sum-h" className="serif ck-h">Summary</h2>
        <p className="ck-when"><Icon name={pick ? 'store' : 'truck'} size={18} />{pick ? 'Pick up' : 'Delivery'} tomorrow, {c.slotTime}. {pick ? branchName : `From ${branchName}`}.</p>
        <dl className="ck-tots">
          <div className="tot"><dt>Subtotal, {count} {count === 1 ? 'item' : 'items'}</dt><dd className="num">{peso(subtotal)}</dd></div>
          {voucher && <div className={`tot tot-in${vd.off ? ' ck-save' : ''}`}><dt>Voucher, {voucher.title}</dt><dd className="num">{vd.off ? `−${peso(vd.off)}` : 'Can’t use yet'}</dd></div>}
          {pts > 0 && <div className="tot tot-in ck-save"><dt>Points, {pts}</dt><dd className="num">−{peso(pts / 10)}</dd></div>}
          {!pick && <div className="tot tot-in"><dt>Delivery fee</dt><dd>Confirmed by the branch</dd></div>}
          <div className="tot ck-total"><dt>{pick ? 'Total' : 'Total before delivery'}</dt><dd className="num">{peso(total)}</dd></div>
        </dl>
        <p className="ck-earn"><Icon name="hand-coins" size={18} /><span>You’ll earn <b className="num">{earn} points</b>{mult > 1 ? ', double points today' : ''}.</span></p>
      </section>

      <div className="ck-go">
        <button type="button" className="cta" onClick={place} disabled={busy || !!blocked} aria-busy={busy || undefined} aria-describedby={blocked ? 'ck-blocked' : undefined}>
          {paying ? `Opening ${METHODS.find((x) => x.id === method)!.name}…` : busy ? 'Placing your order…' : label[method]}
        </button>
        {blocked && <p id="ck-blocked" className="ck-blocked"><Icon name="triangle-alert" size={18} />{blocked}</p>}
      </div>
      <p className="ck-fine">Payments go through the provider's own secure page. Pidol's never sees your PIN or card number. In this demo no money moves.</p>

      <ProductSheet product={selected} onClose={() => setSelected(null)} />
    </ClubShell>
  );
}
