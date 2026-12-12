'use client';
// Premium Bread Club · Bag: see and change what you're ordering before checkout.
// Reachable from the bag button in the app bar on every Club page, and from the bag bar on the menu.
import { useNavigate } from '@/lib/router';
import { ClubShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, EmptyState, Icon, QuantityStepper, Skeleton } from '@/design-system';
import { useApi } from '../../hooks/useApi';
import { useTitle } from '../../hooks/useTitle';
import { dayLabel, peso } from '../../lib/format';
import { api, voucherDiscount } from '../../services';
import { flushBag, Photo, useBag } from './parts';
import '../../styles/pages/clubcheckout.css';

export default function ClubBag() {
  useTitle('Your bag');
  const nav = useNavigate();
  const toast = useToast();
  const bag = useBag();
  const { data: vouchers } = useApi(() => api.club.vouchers(), []);
  const { data: branches } = useApi(() => api.catalog.branches(), []);
  const { cart, lines, count, subtotal } = bag;

  const shell = (body: React.ReactNode) => (
    <ClubShell page="clubbag" title="Your bag" subtitle={count ? `${count} ${count === 1 ? 'item' : 'items'}` : 'Nothing in it yet'}>
      <h1 className="disp bag-h1" tabIndex={-1}>Your bag</h1>
      {body}
    </ClubShell>
  );

  if (!bag.ready || !cart) return shell(<Skeleton lines={6} />);
  if (!lines.length) return shell(
    <section className="card">
      <EmptyState kind="first-use" title="Your bag is empty" description="Add breads from the menu, or repeat one of your past orders."
        action={<div className="bag-empty-acts"><Button href="/club/menu">See the menu</Button><Button variant="secondary" href="/club#again-h">Order again</Button></div>} />
    </section>,
  );

  const voucher = (vouchers || []).find((v) => v.id === cart.voucherId && v.status === 'claimed');
  const vd = voucherDiscount(voucher, lines);
  const branch = (branches || []).find((b) => b.id === cart.branchId)?.name;
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);

  const remove = (key: string, name: string, qty: number) => {
    bag.set(key, 0);
    toast({ tone: 'info', title: `${name} removed`, description: qty > 1 ? `${qty} pieces taken out of your bag.` : undefined });
  };
  const checkout = async () => { await flushBag(); nav('/club/checkout'); };

  return shell(
    <div className="bag-grid">
      <section className="card" aria-labelledby="bag-items-h">
        <div className="ck-head">
          <h2 id="bag-items-h" className="serif ck-h">Items <span className="ck-n">{count}</span></h2>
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
                  <QuantityStepper label={l.name} labelHidden value={l.qty} min={1} max={20} unit="" onChange={(v: number) => bag.set(l.key, v)} />
                  <button type="button" className="ck-remove" aria-label={`Remove ${l.name}`} onClick={(e) => {
                    // Focus moves to the next line's Remove (or the heading when the bag empties), not to the page top.
                    const li = (e.currentTarget as HTMLElement).closest('li');
                    const next = (li?.nextElementSibling || li?.previousElementSibling)?.querySelector<HTMLElement>('.ck-remove');
                    remove(l.key, l.name, l.qty);
                    requestAnimationFrame(() => (next ?? document.querySelector<HTMLElement>('main h1'))?.focus());
                  }}>
                    <Icon name="trash-2" size={18} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <aside className="card bag-sum" aria-labelledby="bag-sum-h">
        <h2 id="bag-sum-h" className="serif ck-h">Order summary</h2>
        <p className="ck-when"><Icon name={cart.mode === 'pickup' ? 'store' : 'truck'} size={18} />
          {cart.mode === 'pickup' ? 'Pick up' : 'Delivery'} tomorrow, {dayLabel(tomorrow)}, {cart.slotTime}{branch ? ` · Pidol’s ${branch}` : ''}. You can change this at checkout.</p>
        <dl className="ck-tots">
          <div className="tot"><dt>Subtotal, {count} {count === 1 ? 'item' : 'items'}</dt><dd className="num">{peso(subtotal)}</dd></div>
          {voucher && <div className={`tot tot-in${vd.off ? ' ck-save' : ''}`}><dt>Voucher, {voucher.title}</dt><dd className="num">{vd.off ? `−${peso(vd.off)}` : 'Not yet'}</dd></div>}
        </dl>
        {voucher && vd.reason && <p className="ck-note">{vd.reason} Without it, the voucher simply isn’t used.</p>}
        <Button fullWidth size="lg" onClick={checkout}>Checkout · {peso(subtotal - vd.off)}</Button>
        <a className="edit bag-keep" href="/club/menu">Keep browsing</a>
      </aside>
      <div className="bag-go"><Button fullWidth size="lg" onClick={checkout}>Checkout · {peso(subtotal - vd.off)}</Button></div>
    </div>,
  );
}
