// In-browser mock of the Pidol's API. Data lives in localStorage so the demo survives reloads
// and works offline. Every method is async and goes through `delay()` so loading states are real.
import { ApiError, type Api } from '../api';
import { assertWithinLimits } from '../../lib/limits';
import { can, PERMISSIONS } from '../roles';
import type { Batch, Order, Oven, Permission, Session, ShelfItem, User } from '../types';
import { bakeDayClock, DB_VERSION, dayStr, DEMO_OTP, seed, type DB } from './seed';
import { franchiseApis, latestStatement } from './franchise';
import { bagLines, TIERS, voucherDiscount } from '../catalog';
import type { Loyalty, Voucher } from '../types';

const KEY = 'pidols.mockdb';
const SESSION_KEY = 'pidols.session';
const PKCE_KEY = 'pidols.mock.velxsyra.codes';

let db: DB = load();
const listeners = new Set<() => void>();

function load(): DB {
  if (typeof window === 'undefined') return seed(); // server render: nothing is stored there
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DB;
      if (parsed.version === DB_VERSION && sameDay(parsed.seededAt)) return parsed;
    }
  } catch { /* fall through to a fresh seed */ }
  const fresh = seed();
  localStorage.setItem(KEY, JSON.stringify(fresh));
  return fresh;
}
function sameDay(isoStr: string) {
  const a = new Date(isoStr), b = new Date();
  return a.toDateString() === b.toDateString();
}
function commit() {
  localStorage.setItem(KEY, JSON.stringify(db));
  listeners.forEach((l) => l());
}
const delay = <T>(v: T, ms = 180 + Math.random() * 220) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), ms));
const fail = (status: number, msg: string, field?: string) => Promise.reject(new ApiError(status, msg, field));
const nowIso = () => new Date().toISOString();
const id = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

// ---------- session ----------
function readSession(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY) || 'null') as Session | null;
    if (!s || new Date(s.expiresAt) < new Date()) return null;
    const u = db.users.find((x) => x.id === s.user.id);
    if (!u || !u.active) return null;
    return { ...s, user: u };
  } catch { return null; }
}
function startSession(user: User, provider: Session['provider'], remember = true): Session {
  if (!user.active) throw new ApiError(403, 'This account is switched off. Ask an HQ admin to turn it back on.');
  const s: Session = {
    token: 'mock.' + btoa(user.id + ':' + Date.now()),
    user, provider, issuedAt: nowIso(), expiresAt: new Date(Date.now() + 8 * 3600e3).toISOString(),
  };
  localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY);
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(s));
  return s;
}
/** Server-side style permission check: the UI hides things, the "server" still refuses. */
function need(p: Permission): User {
  const s = readSession();
  if (!s) throw new ApiError(401, 'Please sign in again.');
  if (!can(s.user.role, p)) throw new ApiError(403, 'Your role can’t do that.');
  return s.user;
}
function needBranch(branchId: string, p: Permission): User {
  const u = need(p);
  if (!u.branchIds.includes('*') && !u.branchIds.includes(branchId)) throw new ApiError(403, 'That branch isn’t one of yours.');
  return u;
}
function audit(actor: string, action: string, target: string) {
  db.audit.unshift({ id: id('A'), at: nowIso(), actor, action, target });
}

async function sha256b64url(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function lifetime(userId: string) {
  return (db.lifetimeBase[userId] || 0) + (db.pointsLog[userId] || []).filter((x) => x.points > 0).reduce((a, x) => a + x.points, 0);
}
function tierFor(life: number) { return [...TIERS].reverse().find((t) => life >= t.from)!.tier; }

const wrap = async <T>(fn: () => T | Promise<T>): Promise<T> => {
  try { return await delay(await fn()); } catch (e) { return Promise.reject(e); }
};

const franchise = franchiseApis({
  db: () => db, commit, need, needBranch, audit, wrap, id,
  me: () => { const s = readSession(); if (!s) throw new ApiError(401, 'Please sign in again.'); return s.user; },
});

// Bake board, ovens and shelf are kept per branch (audit finding 4). The seed data belongs to
// STB-01; other open branches get their own scaled copy the first time they are opened, and a
// branch that is not open yet has an empty board.
type BranchOps = { ovens: Oven[]; batches: Batch[]; shelf: ShelfItem[] };
function opsFor(branchId: string): BranchOps {
  const br = db.branches.find((x) => x.id === branchId);
  if (!br || br.status !== 'open') return { ovens: [], batches: [], shelf: [] };
  if (branchId === 'STB-01') return { ovens: db.ovens, batches: db.batches, shelf: db.shelf };
  const all = ((db as DB & { branchOps?: Record<string, BranchOps> }).branchOps ||= {});
  if (!all[branchId]) {
    const f = Math.max(0.4, Math.min(1.2, br.sales / 1184200));
    const sc = (n: number) => Math.max(4, Math.round(n * f));
    all[branchId] = {
      ovens: structuredClone(db.ovens),
      batches: db.batches.map((b) => ({ ...b, id: `${b.id}-${branchId}`, qty: sc(b.qty), actual: b.actual != null ? sc(b.actual) : undefined })),
      shelf: db.shelf.map((s) => ({ ...s, onShelf: s.onShelf ? sc(s.onShelf) : 0 })),
    };
    commit();
  }
  return all[branchId];
}
const branchOfBatch = (batchId: string) => batchId.split('-').slice(2).join('-') || 'STB-01';

const rawMockApi: Api = {
  mode: 'mock',
  ...franchise,
  subscribe(l) { listeners.add(l); return () => listeners.delete(l); },
  async resetDemo() {
    db = seed(); commit();
    localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY);
  },

  auth: {
    listDemoAccounts: () => wrap(() => db.users),
    signInWithPassword: (email, password, opts) => wrap(() => {
      const e = email.trim().toLowerCase();
      const u = db.users.find((x) => x.email === e || (x.role === 'branch_staff' && e === x.branchIds[0]?.toLowerCase()));
      if (!u || db.passwords[u.email] !== password) throw new ApiError(401, 'That email and password don’t match. Check both and try again.', 'password');
      if (u.role === 'customer') throw new ApiError(400, 'Customers sign in with their mobile number. Choose “I’m a customer” above.', 'email');
      const tab = u.role === 'branch_staff' ? 'branch' : u.role === 'franchisee' ? 'franchisee' : 'hq';
      const tabName = { branch: 'Branch team', franchisee: 'Franchisee', hq: 'Franchisor HQ' }[tab];
      if (opts?.as && opts.as !== tab) throw new ApiError(400, `This is a ${tabName} account. Choose “${tabName}” above, then sign in again.`, 'email');
      return startSession(u, 'password', opts?.remember !== false);
    }),
    requestOtp: (phone) => wrap(() => {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 10) throw new ApiError(400, 'Enter a 10-digit mobile number, like 917 123 4567.', 'phone');
      return { sentTo: '+63 ' + digits.slice(-10).replace(/(\d{3})(\d{3})(\d{4})/, '$1 ••• $3'), demoCode: DEMO_OTP };
    }),
    verifyOtp: (phone, code) => wrap(() => {
      if (code.replace(/\D/g, '') !== DEMO_OTP) throw new ApiError(401, 'That code isn’t right. Check the text we sent and try again.', 'code');
      const digits = phone.replace(/\D/g, '').slice(-10);
      const u = db.users.find((x) => x.role === 'customer' && x.phone?.replace(/\D/g, '').endsWith(digits));
      if (!u) throw new ApiError(404, 'We couldn’t find a Bread Club member with that number. Check it, or join from the plans page.', 'code');
      return startSession(u, 'otp');
    }),
    signInAsDemo: (userId) => wrap(() => {
      const u = db.users.find((x) => x.id === userId);
      if (!u) throw new ApiError(404, 'Demo account not found.');
      return startSession(u, 'demo');
    }),
    velxsyraAuthorizeUrl(state, codeChallenge) {
      const q = new URLSearchParams({ response_type: 'code', client_id: 'pidols-web', redirect_uri: location.origin + '/auth/velxsyra/callback', scope: 'openid profile email', state, code_challenge: codeChallenge, code_challenge_method: 'S256' });
      return '/auth/velxsyra/authorize?' + q.toString();
    },
    velxsyraIdentities: () => wrap(() => db.velxsyra),
    velxsyraIssueCode: (sub, codeChallenge) => wrap(() => {
      const code = 'vxc_' + crypto.getRandomValues(new Uint32Array(2)).join('');
      const codes = JSON.parse(sessionStorage.getItem(PKCE_KEY) || '{}');
      codes[code] = { sub, codeChallenge, exp: Date.now() + 120e3 };
      sessionStorage.setItem(PKCE_KEY, JSON.stringify(codes));
      return code;
    }),
    exchangeVelxsyraCode: async (code, verifier) => {
      const codes = JSON.parse(sessionStorage.getItem(PKCE_KEY) || '{}');
      const entry = codes[code];
      delete codes[code];
      sessionStorage.setItem(PKCE_KEY, JSON.stringify(codes));
      if (!entry || entry.exp < Date.now()) return fail(400, 'That Velxsyra sign-in expired. Please try again.');
      if ((await sha256b64url(verifier)) !== entry.codeChallenge) return fail(400, 'Velxsyra sign-in check failed. Please try again.');
      const ident = db.velxsyra.find((v) => v.sub === entry.sub);
      const u = ident && db.users.find((x) => x.id === ident.linkedUserId);
      if (!u) return fail(404, 'No Pidol’s account is linked to that Velxsyra ID yet.');
      return wrap(() => startSession(u, 'velxsyra'));
    },
    currentSession: () => delay(readSession(), 0),
    signOut: async () => { localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY); listeners.forEach((l) => l()); },
  },

  catalog: {
    products: () => wrap(() => db.products),
    branches: () => wrap(() => db.branches),
    searchBranches: (query) => wrap(() => {
      const q = query.trim().toLowerCase();
      const open = db.branches.filter((b) => b.status !== 'suspended');
      if (!q) return open.filter((b) => ['STB-01', 'ANG-23', 'DVO-20', 'ZAM-22'].includes(b.id));
      return open.filter((b) => [b.name, b.area, b.region, b.address || ''].some((s) => s.toLowerCase().includes(q)));
    }),
    plans: () => wrap(() => db.plans),
  },

  club: {
    membership: () => wrap(() => {
      const u = need('club:use');
      return db.memberships.find((m) => m.userId === u.id) || { ...db.memberships[0], userId: u.id };
    }),
    changePlan: (planId, billing) => wrap(() => {
      const u = need('club:use');
      const m = db.memberships.find((x) => x.userId === u.id)!;
      m.planId = planId; m.billing = billing; m.status = 'active';
      m.boxesPerMonth = planId === 'classic' ? 2 : planId === 'gold' ? 4 : 8;
      commit(); return m;
    }),
    skipNextBox: () => wrap(() => {
      const u = need('club:use');
      const m = db.memberships.find((x) => x.userId === u.id)!;
      const d = new Date(m.nextBox); d.setDate(d.getDate() + 7);
      m.nextBox = d.toISOString(); m.skippedNext = true;
      commit(); return m;
    }),
    setPlanStatus: (status) => wrap(() => {
      const u = need('club:use');
      const m = db.memberships.find((x) => x.userId === u.id)!;
      m.status = status; commit(); return m;
    }),
    updateNotifications: (n) => wrap(() => {
      const u = need('club:use');
      const m = db.memberships.find((x) => x.userId === u.id)!;
      m.notify = { ...m.notify, ...n }; commit(); return m;
    }),
    getCart: () => wrap(() => {
      const u = need('club:use');
      return db.carts[u.id] || { mode: 'pickup', branchId: u.homeBranchId || 'STB-01', slotTime: '7:00 AM', qty: {} };
    }),
    saveCart: (cart) => wrap(() => {
      const u = need('club:use');
      db.carts[u.id] = cart; commit(); return cart;
    }, ),
    placeOrder: ({ usePoints, method }) => wrap(() => {
      const u = need('club:use');
      const cart = db.carts[u.id];
      const m = db.memberships.find((x) => x.userId === u.id)!;
      if (!cart) throw new ApiError(400, 'Your bag is empty.');
      const bag = bagLines(db.products, cart);
      if (!bag.length) throw new ApiError(400, 'Add at least one item to your bag first.');
      if (cart.mode === 'delivery' && !(cart.address || '').trim()) throw new ApiError(400, 'Add your delivery address first.');
      if (db.branches.find((b) => b.id === cart.branchId)?.status !== 'open') throw new ApiError(400, 'That branch isn’t taking orders yet. Please pick another branch.');
      const lines = bag.map((l) => ({ productId: l.product.id, key: l.key, name: l.name, qty: l.qty, unitPrice: l.unitPrice }));
      const subtotal = bag.reduce((a, l) => a + l.total, 0);
      const vouchers = db.userVouchers[u.id] || (db.userVouchers[u.id] = []);
      const voucher = cart.voucherId ? vouchers.find((v) => v.id === cart.voucherId) : undefined;
      const vd = voucherDiscount(voucher, bag);
      if (voucher && vd.reason) throw new ApiError(400, vd.reason);
      const afterVoucher = subtotal - vd.off;
      const pointsUsed = usePoints ? Math.min(250, m.points, Math.floor(afterVoucher) * 10) : 0;
      const discount = vd.off + pointsUsed / 10, total = subtotal - discount;
      const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
      const plan = db.plans.find((p) => p.id === m.planId)?.name;
      const tier = tierFor(lifetime(u.id));
      const weekend = [0, 6].includes(new Date().getDay());
      const mult = tier === 'Ka-Pidol' || (tier === 'Suki' && weekend) ? 2 : 1;
      const order: Order = {
        // Order numbers are unique across the whole network, not per customer.
        id: 'CL-' + String(Math.max(421, ...db.orders.map((o) => Number(o.id.replace(/\D/g, '')) || 0)) + 1).padStart(4, '0'),
        userId: u.id, customerName: u.name, plan, branchId: cart.branchId, mode: cart.mode,
        slotDate: dayStr(tomorrow), // local date, not UTC (orders before 8 AM Manila were dated today)
        slotTime: cart.slotTime, address: cart.mode === 'delivery' ? cart.address?.trim() : undefined, lines, subtotal, pointsUsed, discount, total,
        method, status: 'confirmed', createdAt: nowIso(), pointsEarned: Math.floor(total / 10) * mult,
      };
      db.orders.unshift(order);
      if (voucher) voucher.status = 'used';
      const log = db.pointsLog[u.id] || (db.pointsLog[u.id] = []);
      if (pointsUsed) log.unshift({ id: id('PL'), at: nowIso(), label: 'Used on order ' + order.id, points: -pointsUsed });
      log.unshift({ id: id('PL'), at: nowIso(), label: 'Order ' + order.id + (mult > 1 ? ', double points' : ''), points: order.pointsEarned });
      m.points = m.points - pointsUsed + order.pointsEarned; m.orders += 1;
      db.carts[u.id] = { ...cart, qty: {}, voucherId: undefined };
      commit(); return order;
    }),
    promos: () => wrap(() => { need('club:use'); return db.clubPromos; }),
    vouchers: () => wrap(() => {
      const u = need('club:use');
      const mine = db.userVouchers[u.id] || [];
      const now = Date.now();
      const all: Voucher[] = [...mine, ...db.deals.filter((d) => !mine.some((v) => v.id === d.id))];
      return all.map((v) => (v.status !== 'used' && +new Date(v.endsAt) < now ? { ...v, status: 'expired' as const } : v));
    }),
    claimVoucher: (vid) => wrap(() => {
      const u = need('club:use');
      const deal = db.deals.find((d) => d.id === vid);
      if (!deal) throw new ApiError(404, 'That deal has ended.');
      const mine = db.userVouchers[u.id] || (db.userVouchers[u.id] = []);
      const have = mine.find((v) => v.id === vid);
      if (have) return have;
      const v = { ...deal, status: 'claimed' as const };
      mine.unshift(v); commit(); return v;
    }),
    rewards: () => wrap(() => { need('club:use'); return db.rewardsCatalog; }),
    redeemReward: (rid) => wrap(() => {
      const u = need('club:use');
      const r = db.rewardsCatalog.find((x) => x.id === rid);
      if (!r) throw new ApiError(404, 'Reward not found.');
      const m = db.memberships.find((x) => x.userId === u.id)!;
      if (m.points < r.points) throw new ApiError(400, `You need ${r.points - m.points} more points for this.`);
      m.points -= r.points;
      const v: Voucher = { id: id('VR'), title: 'Free ' + r.name, detail: 'Add it to your bag and it’s on us', kind: 'free-item', value: 0, productId: r.productId, endsAt: new Date(Date.now() + 30 * 864e5).toISOString(), source: 'reward', status: 'claimed' };
      (db.userVouchers[u.id] || (db.userVouchers[u.id] = [])).unshift(v);
      (db.pointsLog[u.id] || (db.pointsLog[u.id] = [])).unshift({ id: id('PL'), at: nowIso(), label: 'Redeemed: ' + r.name, points: -r.points });
      commit(); return v;
    }),
    loyalty: () => wrap((): Loyalty => {
      const u = need('club:use');
      const m = db.memberships.find((x) => x.userId === u.id)!;
      const life = lifetime(u.id);
      const tier = tierFor(life);
      const i = TIERS.findIndex((t) => t.tier === tier);
      const next = TIERS[i + 1];
      return {
        points: m.points, lifetimePoints: life, tier, nextTier: next?.tier, toNextTier: next ? next.from - life : undefined,
        perks: TIERS[i].perks, rate: tier === 'Ka-Pidol' ? '2 points for every ₱10' : tier === 'Suki' ? '1 point for every ₱10, 2 on weekends' : '1 point for every ₱10',
        history: db.pointsLog[u.id] || [],
      };
    }),
    freshBatches: (branchId) => wrap(() => {
      need('club:use');
      const b = db.branches.find((x) => x.id === branchId) || db.branches[0];
      const now = new Date();
      const nameToId = (n: string) => db.products.find((p) => n.toLowerCase().startsWith(p.name.toLowerCase().split(',')[0].split(' (')[0]))?.id;
      return opsFor(b.id).batches.map((x) => {
        const end = new Date(x.bakeEnd); const out = new Date(now); out.setHours(end.getHours(), end.getMinutes(), 0, 0);
        if (out < now) out.setDate(out.getDate() + 1);
        return { id: x.id, product: x.product.split(',')[0], productId: nameToId(x.product), outAt: out.toISOString(), branchName: b.name };
      }).sort((a, c) => +new Date(a.outAt) - +new Date(c.outAt)).slice(0, 6);
    }),
    toggleFavourite: (productId) => wrap(() => {
      const u = need('club:use');
      const m = db.memberships.find((x) => x.userId === u.id)!;
      const f = new Set(m.favourites || []);
      if (f.has(productId)) f.delete(productId); else f.add(productId);
      m.favourites = [...f]; commit(); return m;
    }),
    reorder: (orderId) => wrap(() => {
      const u = need('club:use');
      const o = db.orders.find((x) => x.id === orderId && x.userId === u.id);
      if (!o) throw new ApiError(404, 'Order not found.');
      const cart = db.carts[u.id] || { mode: o.mode, branchId: o.branchId, slotTime: o.slotTime, qty: {} };
      const qty = { ...cart.qty };
      for (const l of o.lines) {
        const p = db.products.find((x) => x.id === l.productId);
        if (!p) continue;
        // Older orders have no key: find the flavour or size from the line's name.
        const v = !l.key && p.variants?.find((x) => l.name.endsWith(x.label));
        const k = l.key || (v ? `${p.id}:${v.id}` : p.id);
        qty[k] = (qty[k] || 0) + l.qty;
      }
      db.carts[u.id] = { ...cart, qty }; commit(); return db.carts[u.id];
    }),
    myOrders: () => wrap(() => {
      const u = need('club:use');
      return db.orders.filter((o) => o.userId === u.id);
    }),
    order: (oid) => wrap(() => {
      const u = need('club:use');
      return db.orders.find((o) => o.id === oid && o.userId === u.id) || null;
    }),
  },

  partner: {
    clock: () => delay(bakeDayClock().toISOString(), 0),
    today: (branchId) => wrap(() => {
      const u = needBranch(branchId, 'branch:view');
      const branch = db.branches.find((b) => b.id === branchId)!;
      const wasteToday = db.wastage.filter((w) => w.branchId === branchId).reduce((a, w) => a + w.value, 0);
      const toPack = db.orders.filter((o) => o.branchId === branchId && !['ready', 'picked_up', 'cancelled'].includes(o.status)).length;
      const finance = can(u.role, 'branch:finance');
      const now = new Date();
      const due = new Date(now.getFullYear(), now.getMonth(), 15);
      const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return {
        branch, sales: finance && branch.status === 'open' ? Math.round(branch.sales / Math.max(1, now.getDate())) : 0, salesVsLastWeek: finance && branch.status === 'open' ? 0.07 : 0, wastageValue: wasteToday, wastageDelta: -0.12, toPack,
        royalty: (() => {
          const st = finance ? latestStatement(db, branchId) : null;
          return st ? { month: st.periodLabel.split(' ')[0], due: st.dueAt, amount: st.total, status: st.status === 'overdue' ? 'overdue' as const : st.status === 'paid' ? 'paid' as const : 'due' as const } : null;
        })(),
      };
    }),
    clubOrders: (branchId) => wrap(() => { needBranch(branchId, 'branch:view'); return db.orders.filter((o) => o.branchId === branchId); }),
    setOrderStatus: (orderId, status) => wrap(() => {
      const o = db.orders.find((x) => x.id === orderId);
      if (!o) throw new ApiError(404, 'Order not found.');
      const u = needBranch(o.branchId, 'branch:operate');
      // Orders only move forward (or undo "packed"), and finished orders stay finished.
      const NEXT: Record<string, string[]> = { placed: ['confirmed', 'cancelled'], confirmed: ['baking', 'ready', 'cancelled'], baking: ['ready', 'cancelled'], ready: ['picked_up', 'baking'], picked_up: [], cancelled: [] };
      if (status !== o.status && !(NEXT[o.status] || []).includes(status)) throw new ApiError(409, `An order that is ${o.status.replace('_', ' ')} can’t be changed to ${status.replace('_', ' ')}.`);
      o.status = status; audit(u.name, status === 'ready' ? 'Marked order packed' : 'Changed order status to ' + status, o.id);
      commit(); return o;
    }),
    ovens: (branchId) => wrap(() => { needBranch(branchId, 'branch:view'); return opsFor(branchId).ovens; }),
    batches: (branchId) => wrap(() => { needBranch(branchId, 'branch:view'); return opsFor(branchId).batches; }),
    updateBatch: (batchId, patch) => wrap(() => {
      const bid = branchOfBatch(batchId);
      const u = needBranch(bid, 'branch:operate');
      const b = opsFor(bid).batches.find((x) => x.id === batchId);
      if (!b) throw new ApiError(404, 'Batch not found.');
      Object.assign(b, patch as Partial<Batch>);
      audit(u.name, patch.status === 'done' ? 'Marked batch done' : patch.status === 'baking' ? 'Started baking' : 'Updated batch', batchId);
      commit(); return b;
    }),
    shelf: (branchId) => wrap(() => { needBranch(branchId, 'branch:view'); return opsFor(branchId).shelf; }),
    wastage: (branchId) => wrap(() => { needBranch(branchId, 'branch:view'); return db.wastage.filter((w) => w.branchId === branchId); }),
    logWastage: (entry) => wrap(() => {
      const u = needBranch(entry.branchId, 'branch:operate');
      const item = opsFor(entry.branchId).shelf.find((s) => s.id === entry.productId);
      const w = { ...entry, id: id('W'), at: nowIso(), by: u.name, value: (item?.unitCost || 0) * entry.qty };
      db.wastage.unshift(w);
      if (item) { item.onShelf = Math.max(0, item.onShelf - entry.qty); if (!item.onShelf) item.state = 'sold-out'; }
      audit(u.name, `Logged wastage: ${entry.qty} × ${item?.name || entry.productId} (${entry.reason})`, entry.branchId);
      commit(); return w;
    }),
  },

  hq: {
    overview: () => wrap(() => {
      need('hq:view');
      const apps = db.applications;
      const pb = db.pipelineBase;
      const count = (s: string) => apps.filter((a) => a.stage === s).length;
      const funnel = ([['inquiry', 'Inquiries'], ['discovery', 'Discovery call'], ['site', 'Site approval'], ['agreement', 'Agreement'], ['opening', 'Opening']] as const)
        .map(([stage, label]) => ({ stage, label, n: pb[stage] + count(stage) + (stage === 'inquiry' ? apps.filter((a) => a.stage !== 'inquiry').length : 0) }));
      const fresh = apps.filter((a) => a.stage === 'inquiry');
      return {
        branches: db.branches, regions: ['NCR', 'North Luzon', 'South Luzon', 'VisMin'],
        monthly: { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], thisYear: [17.9, 17.1, 18.6, 18.2, 19.4, 18.8, 19.1, 19.6, 19, 20.3, 20.9, null], lastYear: [16.4, 15.9, 17.2, 17, 17.9, 17.6, 17.8, 18.1, 17.7, 18.6, 19.2, 20.8] },
        funnel,
        newThisMonth: { counter: 21 + fresh.filter((a) => a.packageId === 'counter').length, store: 14 + fresh.filter((a) => a.packageId === 'store').length, depot: 3 + fresh.filter((a) => a.packageId === 'depot').length },
        clubMembers: 2184,
        drop: { name: 'Ube Cheese Ensaymada', preorders: 1312, onTime: 0.94, busiest: 'Dasmariñas, 188 pre-orders' },
      };
    }),
    applications: () => wrap(() => { need('hq:view'); return db.applications; }),
    decideSite: (appId, decision, note) => wrap(() => {
      const u = need('hq:approve');
      const a = db.applications.find((x) => x.id === appId);
      if (!a) throw new ApiError(404, 'Application not found.');
      a.siteStatus = decision;
      if (decision === 'approved') { a.stage = 'agreement'; a.history.push({ label: 'Site approved', actor: u.name, at: nowIso() }); }
      else a.history.push({ label: 'Changes requested' + (note ? ': ' + note : ''), actor: u.name, at: nowIso() });
      audit(u.name, decision === 'approved' ? 'Approved site' : 'Requested site changes', a.id);
      commit(); return a;
    }),
    audit: () => wrap(() => { need('hq:view'); return db.audit.slice(0, 50); }),
    users: () => wrap(() => { need('hq:admin'); return db.users; }),
    setUserRole: (userId, role) => wrap(() => {
      const me = need('hq:admin');
      if (userId === me.id) throw new ApiError(400, 'You can’t change your own role. Ask another admin.');
      const u = db.users.find((x) => x.id === userId);
      if (!u || !(role in PERMISSIONS)) throw new ApiError(404, 'User not found.');
      // Branch roles need at least one branch; customers have none, so they can't be promoted directly.
      if ((role === 'franchisee' || role === 'branch_staff') && !u.branchIds.filter((b) => b !== '*').length)
        throw new ApiError(400, `${u.name} has no branches yet. Assign a branch before giving them a branch role.`);
      if (role === 'customer' && u.role !== 'customer') throw new ApiError(400, 'Staff accounts can’t be turned into customer accounts. Switch the account off instead.');
      if (role.startsWith('hq_') && !u.branchIds.includes('*')) u.branchIds = ['*'];
      u.role = role; audit(me.name, 'Changed role to ' + role, u.name);
      commit(); return u;
    }),
    setUserActive: (userId, active) => wrap(() => {
      const me = need('hq:admin');
      if (userId === me.id) throw new ApiError(400, 'You can’t switch off your own account.');
      const u = db.users.find((x) => x.id === userId);
      if (!u) throw new ApiError(404, 'User not found.');
      u.active = active; audit(me.name, active ? 'Turned account on' : 'Turned account off', u.name);
      commit(); return u;
    }),
  },

  franchise: {
    apply: (input) => wrap(() => {
      if (!input.name.trim()) throw new ApiError(400, 'Enter your full name.', 'name');
      if (input.mobile.replace(/\D/g, '').length < 10) throw new ApiError(400, 'Enter a mobile number with at least 10 digits.', 'mobile');
      if (!input.city.trim()) throw new ApiError(400, 'Enter the city or municipality you have in mind.', 'city');
      const d = new Date();
      const app = {
        ...input, id: `FR-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}-${String(400 + db.applications.length + 18).padStart(4, '0')}`,
        stage: 'inquiry' as const, createdAt: nowIso(), history: [{ label: 'Inquiry · ' + input.packageId[0].toUpperCase() + input.packageId.slice(1) + ' package', actor: input.name, at: nowIso() }],
      };
      db.applications.unshift(app);
      audit('Website', 'New franchise application', app.id);
      commit(); return app;
    }),
  },
};

/**
 * Every call goes through a length check first, the way the NestJS validation pipe will:
 * a string longer than its field allows is refused with a field-level message, even if it got past the form.
 */
const limitCheck: ProxyHandler<object> = {
  get(target, prop, receiver) {
    const v = Reflect.get(target, prop, receiver);
    if (prop === 'subscribe' || prop === 'mode') return v;
    // Nested groups (api.club, api.comms, …) are checked too.
    if (v && typeof v === 'object') return new Proxy(v as object, limitCheck);
    if (typeof v !== 'function') return v;
    return (...args: unknown[]) => {
      try {
        assertWithinLimits(args, (field, max) => { throw new ApiError(400, `Please keep this under ${max} characters.`, field); }, 'arg');
      } catch (e) { return Promise.reject(e); }
      return (v as (...a: unknown[]) => unknown).apply(target, args);
    };
  },
};
export const mockApi: Api = new Proxy(rawMockApi, limitCheck) as Api;
