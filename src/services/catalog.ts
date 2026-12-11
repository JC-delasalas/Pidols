// Helpers shared by the Bread Club screens and the API implementations: bag lines, sections, vouchers.
import type { Cart, MenuSection, Product, SukiTier, Voucher } from './types';

export const SECTIONS: { id: MenuSection; label: string; short: string; image: string }[] = [
  { id: 'pack', label: 'Breads by the pack', short: 'Breads', image: '/img/menu/pandesal' },
  { id: 'piece', label: 'Per piece', short: 'Per piece', image: '/img/menu/cheese-ensaymada-cream' },
  { id: 'share', label: 'Sharing packs', short: 'Sharing', image: '/img/menu/double-cheese-bread' },
  { id: 'boxes', label: 'Happy Boxes', short: 'Happy Boxes', image: '/img/menu/happy-box-ensaymada' },
  { id: 'jars', label: 'Cookie jars', short: 'Jars', image: '/img/menu/cookie-jars' },
  { id: 'coffee', label: 'Coffee', short: 'Coffee', image: '/img/menu/coffee-and-pandesal' },
];

export const cartKey = (productId: string, variantId?: string) => (variantId ? `${productId}:${variantId}` : productId);

export interface BagLine { key: string; product: Product; variantId?: string; variantLabel?: string; name: string; qty: number; unitPrice: number; total: number }

/** Resolve a bag key ("pandesal" or "loaf:ube") to its product, flavour and price. Unknown keys are dropped. */
export function lineFor(products: Product[], key: string, qty: number): BagLine | null {
  const [pid, vid] = key.split(':');
  const product = products.find((p) => p.id === pid);
  if (!product || qty <= 0) return null;
  const variant = product.variants ? product.variants.find((v) => v.id === vid) || product.variants[0] : undefined;
  const unitPrice = variant ? variant.price : product.price;
  const name = `${product.name}${variant && product.variants!.length > 1 ? ', ' + variant.label : ''}${product.unit && !/^1 /.test(product.unit) && product.unit !== 'Club exclusive' && !(product.section === 'coffee') ? ' (' + product.unit + ')' : ''}`;
  return { key, product, variantId: variant?.id, variantLabel: variant?.label, name, qty, unitPrice, total: unitPrice * qty };
}

export function bagLines(products: Product[], cart: Pick<Cart, 'qty'>): BagLine[] {
  return Object.entries(cart.qty).map(([k, q]) => lineFor(products, k, q)).filter((l): l is BagLine => !!l);
}

/** How much a voucher takes off this bag, and why it can't be used if it can't. */
export function voucherDiscount(v: Voucher | undefined, lines: BagLine[]): { off: number; reason?: string } {
  if (!v) return { off: 0 };
  if (v.status !== 'claimed') return { off: 0, reason: 'This voucher isn’t ready to use.' };
  if (+new Date(v.endsAt) < Date.now()) return { off: 0, reason: 'This voucher has expired.' };
  const subtotal = lines.reduce((a, l) => a + l.total, 0);
  if (v.minSpend && subtotal < v.minSpend) return { off: 0, reason: `Add ₱${(v.minSpend - subtotal).toFixed(2)} more to use it.` };
  if (v.kind === 'amount') return { off: Math.min(v.value, subtotal) };
  if (v.kind === 'percent') {
    const base = v.section ? lines.filter((l) => l.product.section === v.section).reduce((a, l) => a + l.total, 0) : subtotal;
    if (!base) return { off: 0, reason: `Add something from ${SECTIONS.find((s) => s.id === v.section)?.label || 'the menu'} to use it.` };
    return { off: Math.min(v.maxOff ?? Infinity, Math.round(base * v.value) / 100) };
  }
  const line = lines.find((l) => l.product.id === v.productId);
  if (!line) return { off: 0, reason: 'Add the free item to your bag to use it.' };
  return { off: line.unitPrice };
}

export const TIERS: { tier: SukiTier; from: number; perks: string[] }[] = [
  { tier: 'Kapitbahay', from: 0, perks: ['1 point for every ₱10', 'Birthday pandesal on us'] },
  { tier: 'Suki', from: 1500, perks: ['1 point for every ₱10, double on weekends', 'Early access to the monthly drop', 'Birthday pandesal on us'] },
  { tier: 'Ka-Pidol', from: 5000, perks: ['Double points every day', 'Early access to the monthly drop', 'Free delivery within 5 km', 'A free Happy Box on your birthday'] },
];
