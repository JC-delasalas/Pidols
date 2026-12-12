'use client';
// Shared Bread Club pieces: one bag store for every screen, product cards, the product sheet and the bag bar.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useNavigate } from '@/lib/router';
import { Button, Icon, Modal, QuantityStepper, RadioGroup } from '@/design-system';
import { useToast } from '@/components/feedback/Toasts';
import { peso } from '@/lib/format';
import { api, bagLines, cartKey, type BagLine, type Cart, type Membership, type Product } from '@/services';
import '@/styles/pages/clubkit.css';

// ---------------- Bag store (shared by every Club screen on the page) ----------------
type BagState = { cart?: Cart; products?: Product[] };
let state: BagState = {};
const subs = new Set<() => void>();
let timer: number | undefined;
let loading: Promise<void> | null = null;
const emit = () => subs.forEach((l) => l());
function load() {
  if (!loading) loading = Promise.all([api.club.getCart(), api.catalog.products()]).then(([cart, products]) => { state = { cart, products }; emit(); }).finally(() => { loading = null; });
  return loading;
}
function setCart(cart: Cart, saveNow = false) {
  state = { ...state, cart }; emit();
  clearTimeout(timer);
  const save = () => api.club.saveCart(cart);
  if (saveNow) return save();
  timer = window.setTimeout(save, 300);
}
/** Write any pending bag change now (call before leaving for checkout). */
if (typeof window !== 'undefined') {
  // A change made right before a reload or tab switch is saved now, not lost with the 300 ms timer.
  const flushNow = () => { if (timer !== undefined && state.cart) { clearTimeout(timer); timer = undefined; api.club.saveCart(state.cart); } };
  addEventListener('pagehide', flushNow);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushNow(); });
}
export const flushBag = () => { clearTimeout(timer); return state.cart ? api.club.saveCart(state.cart) : Promise.resolve(undefined); };
/** Reload the bag from the API (after reorder, redeem or checkout). */
export const reloadBag = () => { state = { ...state, cart: undefined }; emit(); return load(); };

export function useBag() {
  const snap = useSyncExternalStore((l) => { subs.add(l); return () => subs.delete(l); }, () => state, () => state);
  useEffect(() => { if (!state.cart || !state.products) load(); }, []);
  const { cart, products } = snap;
  const lines: BagLine[] = useMemo(() => (cart && products ? bagLines(products, cart) : []), [cart, products]);
  const count = lines.reduce((a, l) => a + l.qty, 0);
  const subtotal = lines.reduce((a, l) => a + l.total, 0);
  return {
    ready: !!(cart && products), cart, products: products || [], lines, count, subtotal,
    qtyOf: (key: string) => cart?.qty[key] || 0,
    // Always build on the store's latest cart, so several changes in a row don't overwrite each other.
    set: (key: string, qty: number) => { const c = state.cart; if (c) setCart({ ...c, qty: Object.fromEntries(Object.entries({ ...c.qty, [key]: Math.max(0, qty) }).filter(([, q]) => q > 0)) }); },
    add: (key: string, n = 1) => { const c = state.cart; if (c) setCart({ ...c, qty: { ...c.qty, [key]: (c.qty[key] || 0) + n } }); },
    update: (patch: Partial<Cart>) => { const c = state.cart; if (c) setCart({ ...c, ...patch }); },
  };
}

// ---------------- Photos ----------------
export function Photo({ base, alt = '', sizes = '160px', className, eager }: { base: string; alt?: string; sizes?: string; className?: string; eager?: boolean }) {
  return <img className={className} src={`${base}-640.webp`} srcSet={`${base}-640.webp 640w, ${base}.webp 1400w`} sizes={sizes} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

const TAG: Record<string, string> = { bestseller: 'Bestseller', new: 'New', club: 'Club only' };
const priceLabel = (p: Product) => (p.variants && new Set(p.variants.map((v) => v.price)).size > 1 ? 'from ' : '') + peso(p.price);

// ---------------- Product cards ----------------
/** Vertical card for carousels (bestsellers, order again). Tap opens the product sheet; + adds the default straight away. */
export function ProductTile({ product, onOpen }: { product: Product; onOpen: (p: Product) => void }) {
  const bag = useBag();
  const toast = useToast();
  const simple = !product.variants || product.variants.length === 1;
  return (
    <article className={`clx-tile${product.clubOnly ? ' is-club' : ''}`}>
      <button type="button" className="clx-tile__open" onClick={() => onOpen(product)}>
        <Photo base={product.image} className="clx-tile__img" sizes="168px" />
        {product.tags?.[0] && <span className={`clx-tag clx-tag--${product.tags[0]}`}>{TAG[product.tags[0]]}</span>}
        <span className="clx-tile__name">{product.name}</span>
        <span className="clx-tile__unit">{product.unit}</span>
        <span className="clx-tile__price num">{priceLabel(product)}</span>
        <span className="sr-only">. See details</span>
      </button>
      <button type="button" className="clx-add" aria-label={simple ? `Add ${product.name} to bag` : `Choose a flavour of ${product.name}`}
        onClick={() => { if (simple) { bag.add(cartKey(product.id, product.variants?.[0].id)); toast({ tone: 'success', title: `${product.name} added`, description: 'It’s in your bag.' }); } else onOpen(product); }}>
        <Icon name="plus" size={20} />
      </button>
    </article>
  );
}

/** After a control swaps (Add ↔ stepper), put focus on its replacement so keyboard users stay in place. */
function refocus(row: HTMLElement | null, sel: string) { requestAnimationFrame(() => row?.querySelector<HTMLElement>(sel)?.focus()); }

/** Menu row: photo, name, unit and price, with an Add button or a stepper once it's in the bag. */
export function ProductRow({ product, onOpen }: { product: Product; onOpen: (p: Product) => void }) {
  const bag = useBag();
  const simple = !product.variants || product.variants.length === 1;
  const key = cartKey(product.id, product.variants?.[0].id);
  const toast = useToast();
  const nav = useNavigate();
  const rowRef = useRef<HTMLLIElement>(null);
  const inBag = simple ? bag.qtyOf(key) : Object.entries(bag.cart?.qty || {}).filter(([k]) => k.startsWith(product.id + ':')).reduce((a, [, q]) => a + q, 0);
  return (
    <li ref={rowRef} className={`clx-row${product.clubOnly ? ' is-club' : ''}`}>
      <button type="button" className="clx-row__open" onClick={() => onOpen(product)}>
        <Photo base={product.image} className="clx-row__img" sizes="96px" />
        <span className="clx-row__text">
          <span className="clx-row__name">{product.name}</span>
          <span className="clx-row__desc">{product.unit}{product.variants && product.variants.length > 1 ? ` · ${product.variants.length} ${product.section === 'coffee' ? 'sizes' : 'choices'}` : ''}</span>
          <span className="clx-row__price num">{priceLabel(product)}{product.tags?.[0] && <span className={`clx-tag clx-tag--${product.tags[0]}`}>{TAG[product.tags[0]]}</span>}</span>
        </span>
      </button>
      <div className="clx-row__act">
        {simple && inBag > 0 ? (
          <QuantityStepper label={product.name} labelHidden value={inBag} min={0} max={20} unit=""
            onChange={(v: number) => { bag.set(key, v); if (v === 0) refocus(rowRef.current, '.clx-pill-add'); }} />
        ) : (
          <button type="button" className="clx-pill-add" aria-label={simple ? `Add ${product.name} to bag` : inBag ? `${inBag} in bag, choose more ${product.name}` : `Choose ${product.name}`}
            onClick={() => { if (!simple) return onOpen(product); bag.add(key); toast({ tone: 'success', title: `${product.name} added`, description: 'It’s in your bag.', action: { label: 'View bag', onClick: () => { flushBag(); nav('/club/bag'); } } }); refocus(rowRef.current, '.ph-stepper button:last-of-type'); }}>
            {simple ? 'Add' : inBag ? `${inBag} in bag` : 'Choose'}
          </button>
        )}
      </div>
    </li>
  );
}

// ---------------- Product sheet ----------------
export function ProductSheet({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const bag = useBag();
  const toast = useToast();
  const [variant, setVariant] = useState<string | undefined>();
  const [qty, setQty] = useState(1);
  const [fav, setFav] = useState<boolean | undefined>();
  useEffect(() => { setVariant(product?.variants?.[0].id); setQty(1); setFav(undefined); }, [product]);
  useEffect(() => { if (product) api.club.membership().then((m: Membership) => setFav(!!m.favourites?.includes(product.id))).catch(() => undefined); }, [product]);
  if (!product) return null;
  const v = product.variants?.find((x) => x.id === variant);
  const unit = v ? v.price : product.price;
  return (
    <Modal open title={product.name} description={product.unit} onClose={onClose}
      footer={<>
        <QuantityStepper label="Quantity" value={qty} min={1} max={20} onChange={setQty} unit="" />
        <Button icon="plus" onClick={() => { bag.add(cartKey(product.id, variant), qty); toast({ tone: 'success', title: `${qty} × ${product.name}${v && product.variants!.length > 1 ? ', ' + v.label : ''} added`, description: 'It’s in your bag.' }); onClose(); }}>
          Add to bag · <span className="num">{peso(unit * qty)}</span>
        </Button>
      </>}>
      <div className="clx-sheet">
        <Photo base={product.image} alt={product.alt || ''} className="clx-sheet__img" sizes="420px" eager />
        <div className="clx-sheet__meta">
          {product.tags?.map((t) => <span key={t} className={`clx-tag clx-tag--${t}`}>{TAG[t]}</span>)}
          {product.samplePrice && <span className="clx-tag">Sample price</span>}
          {fav !== undefined && (
            <button type="button" className="clx-fav" aria-pressed={fav} onClick={async () => { const m = await api.club.toggleFavourite(product.id); setFav(!!m.favourites?.includes(product.id)); }}>
              <Icon name="bookmark" size={18} />{fav ? 'Saved' : 'Save'}
            </button>
          )}
        </div>
        <p className="clx-sheet__desc">{product.description}</p>
        {product.variants && product.variants.length > 1 && (
          <RadioGroup label={product.section === 'coffee' ? 'Size' : 'Choose one'} value={variant} onChange={setVariant}
            options={product.variants.map((x) => ({ value: x.id, label: <span className="clx-opt"><span>{x.label}</span><b className="num">{peso(x.price)}</b></span> }))} />
        )}
      </div>
    </Modal>
  );
}

// ---------------- Bag button (app bar, every Club page) ----------------
/** Always visible, even when the bag is empty, so the bag is never more than one tap away. */
export function BagButton() {
  const bag = useBag();
  const nav = useNavigate();
  return (
    <a href="/club/bag" className="clx-bagbtn" onClick={async (e) => { e.preventDefault(); await flushBag(); nav('/club/bag'); }}>
      <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 7h12l1 13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1L6 7Z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" />
      </svg>
      <span className="clx-bagbtn__label">Bag</span>
      {bag.count > 0 && <span className="clx-bagbtn__n num">{bag.count}</span>}
      <span className="sr-only">{bag.count ? ` ${bag.count === 1 ? 'item' : 'items'}, ${peso(bag.subtotal)}` : ', empty'}</span>
    </a>
  );
}

// ---------------- Bag bar ----------------
/** Floats above the tab bar on the menu whenever the bag has something in it. Opens the bag. */
export function BagBar() {
  const bag = useBag();
  const nav = useNavigate();
  if (!bag.count) return null;
  return (
    <div className="clx-bagbar" role="region" aria-label="Your bag">
      <span className="clx-bagbar__count" aria-live="polite">{bag.count} {bag.count === 1 ? 'item' : 'items'}</span>
      <button type="button" className="clx-bagbar__go" onClick={async () => { await flushBag(); nav('/club/bag'); }}>
        View bag <b className="num">{peso(bag.subtotal)}</b>
      </button>
    </div>
  );
}
