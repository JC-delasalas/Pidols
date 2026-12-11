// Seed data for the in-browser mock API. Figures come from the Pidol's design canvas and
// its design-system sample data; anything marked samplePrice / [CONFIRM] is a placeholder.
import type {
  AuditEntry, Batch, Branch, FranchiseApplication, Membership, Order, Oven, PlanDef, Product,
  ShelfItem, User, VelxsyraIdentity, WastageEntry, Cart,
} from '../types';
import { seedFranchise, type FranchiseDB } from './seedFranchise';
import { menuCatalog } from './menuCatalog';
import type { Promo, RewardItem, Voucher } from '../types';

export interface DB extends FranchiseDB {
  clubPromos: Promo[];
  deals: Voucher[]; // vouchers anyone can claim
  rewardsCatalog: RewardItem[];
  userVouchers: Record<string, Voucher[]>; // claimed deals and redeemed rewards
  pointsLog: Record<string, { id: string; at: string; label: string; points: number }[]>;
  lifetimeBase: Record<string, number>; // lifetime points before the log starts
  version: number;
  seededAt: string;
  users: User[];
  passwords: Record<string, string>;
  velxsyra: VelxsyraIdentity[];
  products: Product[];
  plans: PlanDef[];
  branches: Branch[];
  memberships: Membership[];
  carts: Record<string, Cart>;
  orders: Order[];
  ovens: Oven[];
  batches: Batch[];
  shelf: ShelfItem[];
  wastage: WastageEntry[];
  applications: FranchiseApplication[];
  audit: AuditEntry[];
  pipelineBase: { inquiry: number; discovery: number; site: number; agreement: number; opening: number };
}

export const DB_VERSION = 6;
export const DEMO_PASSWORD = 'pidols-demo';
export const DEMO_OTP = '123456';

const iso = (d: Date) => d.toISOString();
const dayStr = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The partner apps run on a fixed bake-day clock: today at 6:42 AM. */
export function bakeDayClock(today = new Date()) {
  const t = new Date(today);
  t.setHours(6, 42, 0, 0);
  return t;
}

export function seed(now = new Date()): DB {
  const T = (h: number, m = 0, dayOffset = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(h, m, 0, 0);
    return iso(d);
  };
  const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1);
  const nextSat = new Date(now); nextSat.setDate(nextSat.getDate() + ((6 - nextSat.getDay() + 7) % 7 || 7)); nextSat.setHours(7, 0, 0, 0);

  const users: User[] = [
    { id: 'u-maria', name: 'Maria Santos', email: 'maria@demo.pidols.ph', phone: '+63 917 123 4567', role: 'customer', title: 'Bread Club member, Gold plan', branchIds: [], homeBranchId: 'STB-01', memberSince: '2025-03-02', active: true },
    { id: 'u-rico', name: 'Rico Dimaculangan', email: 'rico@demo.pidols.ph', role: 'branch_staff', title: 'Head baker, Sto. Tomas', branchIds: ['STB-01'], active: true },
    { id: 'u-ramon', name: 'Ramon Malvar', email: 'ramon@demo.pidols.ph', role: 'franchisee', title: 'Franchisee owner, Sto. Tomas Bread Ventures', branchIds: ['STB-01', 'TAN-02', 'LIP-03'], active: true },
    { id: 'u-carla', name: 'Carla Reyes', email: 'carla@demo.pidols.ph', role: 'franchisee', title: 'Franchisee owner, Makati (opening soon)', branchIds: ['MKT-08'], active: true },
    { id: 'u-lorna', name: 'Lorna Bautista', email: 'lorna@demo.pidols.ph', role: 'hq_viewer', title: 'QA auditor', branchIds: ['*'], active: true },
    { id: 'u-jun', name: 'Jun Villanueva', email: 'jun@demo.pidols.ph', role: 'hq_manager', title: 'Franchise manager', branchIds: ['*'], active: true },
    { id: 'u-teresa', name: 'Teresa Pidol-Ocampo', email: 'teresa@demo.pidols.ph', role: 'hq_admin', title: 'HQ executive', branchIds: ['*'], active: true },
  ];
  const passwords = Object.fromEntries(users.map((u) => [u.email, DEMO_PASSWORD]));

  const velxsyra: VelxsyraIdentity[] = users.map((u) => ({
    sub: 'vx_' + u.id.slice(2), name: u.name, email: u.email.replace('@demo.pidols.ph', '@velxsyra.id'), linkedUserId: u.id,
  }));

  const products: Product[] = menuCatalog();

  const plans: PlanDef[] = [
    { id: 'classic', name: 'Classic', boxes: '2 bread boxes a month', perks: 'Pre-order any time, member prices', chip: 'Starter', monthly: 499, quarterly: 1399 },
    { id: 'gold', name: 'Gold', boxes: '4 boxes a month, one every Saturday', perks: 'Plus the monthly exclusive and double points', chip: 'Most popular', monthly: 899, quarterly: 2549 },
    { id: 'family', name: 'Family', boxes: '8 boxes a month, two every week', perks: 'Plus free delivery within 5 km and triple points', chip: 'Best value', monthly: 1599, quarterly: 4499 },
  ];

  const B = (id: string, name: string, region: string, area: string, franchisee: string, type: string, status: Branch['status'], sales: number, sellThrough: number | null, wastage: number | null, audit: number | null, address?: string): Branch =>
    ({ id, name, region, area, franchisee, type, status, sales, sellThrough, wastage, audit, address });
  const branches: Branch[] = [
    B('STB-01', 'Sto. Tomas – Poblacion', 'South Luzon', 'Batangas', 'Sto. Tomas Bread Ventures Corp.', 'Standalone', 'open', 1184200, .912, .034, .92, 'HMB Building, Sto. Tomas, Batangas [CONFIRM street]'),
    B('TAN-02', 'Tanauan – J.P. Laurel', 'South Luzon', 'Batangas', 'Sto. Tomas Bread Ventures Corp.', 'Inline', 'open', 962400, .884, .046, .87),
    B('LIP-03', 'Lipa – Ayala Highway', 'South Luzon', 'Batangas', 'Sto. Tomas Bread Ventures Corp.', 'Kiosk', 'open', 618900, .851, .062, .79),
    B('DAS-04', 'Dasmariñas – Salitran', 'South Luzon', 'Cavite', 'Salitran Family Foods OPC', 'Standalone', 'open', 1251300, .93, .028, .95),
    B('CAL-05', 'Calamba – Crossing', 'South Luzon', 'Laguna', 'Laguna Hearth Inc.', 'Inline', 'open', 874500, .873, .049, .84),
    B('QC-06', 'Quezon City – Cubao', 'NCR', 'QC–Manila', "Pidol's company-owned", 'Standalone', 'open', 1410800, .941, .022, .96),
    B('MNL-07', 'Manila – Sampaloc', 'NCR', 'QC–Manila', "Pidol's company-owned", 'Inline', 'open', 1097600, .902, .037, .9),
    B('MKT-08', 'Makati – Poblacion', 'NCR', 'Makati–Pasay', 'Metro Crumb Holdings', 'Kiosk', 'pre-opening', 0, null, null, null),
    B('SFP-09', 'San Fernando – Dolores', 'North Luzon', 'Pampanga', 'Kapampangan Ovens Corp.', 'Standalone', 'open', 988100, .896, .041, .88),
    B('ANG-23', 'Angeles – Balibago', 'North Luzon', 'Pampanga', 'Kapampangan Ovens Corp.', 'Inline', 'open', 742000, .871, .045, .86, '[ADDRESS], Angeles, Pampanga'),
    B('DAG-10', 'Dagupan – Perez Blvd', 'North Luzon', 'Ilocos–Pangasinan', 'Pangasinan Daily Bread OPC', 'Inline', 'open', 702300, .862, .058, .81),
    B('BAG-11', 'Baguio – Session Rd', 'North Luzon', 'Cordillera', 'Highland Panaderia Inc.', 'Inline', 'open', 834700, .879, .044, .86),
    B('LAO-12', 'Laoag – Rizal St', 'North Luzon', 'Ilocos–Pangasinan', 'Pangasinan Daily Bread OPC', 'Kiosk', 'suspended', 214500, .742, .118, .61),
    B('TUG-13', 'Tuguegarao – Bonifacio', 'North Luzon', 'Cagayan Valley', 'Cagayan Crust Co.', 'Standalone', 'open', 655800, .858, .052, .83),
    B('NAG-14', 'Naga – Magsaysay Ave', 'South Luzon', 'Bicol', 'Bicolandia Bakers Inc.', 'Inline', 'open', 721400, .868, .047, .85),
    B('CEB-15', 'Cebu – Mandaue', 'VisMin', 'Cebu', 'Sugbo Morning Bread Corp.', 'Standalone', 'open', 1132900, .907, .035, .91),
    B('ILO-16', 'Iloilo – Jaro', 'VisMin', 'Panay–Negros', 'Ilonggo Hearth OPC', 'Inline', 'open', 803600, .874, .043, .87),
    B('BAC-17', 'Bacolod – Lacson St', 'VisMin', 'Panay–Negros', 'Ilonggo Hearth OPC', 'Kiosk', 'pre-opening', 0, null, null, null),
    B('TAC-18', 'Tacloban – Real St', 'VisMin', 'Leyte–Samar', 'Waray Wheat Co.', 'Inline', 'open', 597300, .846, .064, .8),
    B('CDO-19', 'Cagayan de Oro – Divisoria', 'VisMin', 'Northern Mindanao', 'Kagay-an Bakehouse Inc.', 'Standalone', 'open', 916200, .889, .04, .89),
    B('DVO-20', 'Davao – Matina', 'VisMin', 'Davao', 'Dabaw Golden Crust Corp.', 'Standalone', 'open', 1206700, .918, .031, .93, '[ADDRESS], Davao City'),
    B('GES-21', 'General Santos – Lagao', 'VisMin', 'SOCCSKSARGEN', 'Dabaw Golden Crust Corp.', 'Inline', 'open', 688400, .861, .05, .84),
    B('ZAM-22', 'Zamboanga – Tetuan', 'VisMin', 'Zamboanga', 'Chavacano Bakeries OPC', 'Kiosk', 'open', 512800, .838, .069, .78, '[ADDRESS], Zamboanga City'),
  ];

  const memberships: Membership[] = [{
    userId: 'u-maria', planId: 'gold', billing: 'month', status: 'active', boxesThisMonth: 2, boxesPerMonth: 4,
    nextBox: iso(nextSat), skippedNext: false, points: 1240, orders: 38,
    notify: { freshBatch: true, exclusive: true, promos: false },
  }];

  const slotDate = dayStr(tomorrow);
  const line = (p: Product, qty: number) => ({ productId: p.id, name: `${p.name}${p.unit && p.unit !== 'each' ? ', ' + p.unit : ''}`, qty, unitPrice: p.price });
  const byId = (id: string) => products.find((p) => p.id === id)!;
  const [ube, pandesal, spanish, cheese, ens] = ['ube', 'pandesal', 'spanish', 'cheese', 'ens'].map(byId);
  const mk = (o: Partial<Order> & Pick<Order, 'id' | 'userId' | 'customerName' | 'lines'>): Order => {
    const subtotal = o.lines.reduce((a, l) => a + l.qty * l.unitPrice, 0);
    const discount = (o.pointsUsed || 0) / 10;
    return { branchId: 'STB-01', mode: 'pickup', slotDate, slotTime: '7:00 AM', subtotal, pointsUsed: 0, discount, total: subtotal - discount, method: 'gcash', status: 'confirmed', createdAt: T(21, 14, -1), pointsEarned: Math.floor((subtotal - discount) / 10), ...o };
  };
  const orders: Order[] = [
    mk({ id: 'CL-0421', userId: 'u-maria', customerName: 'Maria Santos', plan: 'Gold', lines: [line(pandesal, 2), line(ens, 4), line(spanish, 1)], pointsUsed: 250, status: 'baking' }),
    mk({ id: 'CL-0415', userId: 'u-jv', customerName: 'Jun Villanueva', plan: 'Family', mode: 'delivery', lines: [line(spanish, 1)], extras: 'Premium Bread Box × 2', method: 'maya' }),
    mk({ id: 'CL-0412', userId: 'u-lr', customerName: 'Liza Ramos', plan: 'Gold', lines: [line(ube, 2)], extras: 'Premium Bread Box × 1', status: 'ready' }),
    mk({ id: 'CL-0410', userId: 'u-rd', customerName: 'Ronnie Dela Cruz', plan: 'Classic', slotTime: '7:30 AM', lines: [line(cheese, 2)], extras: 'Cinnamon Roll × 2', method: 'cash' }),
    mk({ id: 'CL-0409', userId: 'u-gb', customerName: 'Grace Bautista', plan: 'Gold', slotTime: '7:30 AM', mode: 'delivery', lines: [line(ube, 3)], extras: 'Premium Bread Box × 1', status: 'ready' }),
  ];
  // Delivery distances are shown in the partner app.
  (orders[1] as Order & { distance?: string }).distance = '2.1 km';
  (orders[4] as Order & { distance?: string }).distance = '3.4 km';

  const ovens: Oven[] = [
    { id: 'd1', name: 'Deck Oven 1', meta: '3 decks · 190 °C' },
    { id: 'd2', name: 'Deck Oven 2', meta: '3 decks · 180 °C' },
    { id: 'r1', name: 'Rack Oven', meta: '12 trays · 170 °C' },
  ];
  const bt = (id: string, oven: string, product: string, qty: number, unit: string, p: [number, number], b: [number, number], e: [number, number], actual?: number): Batch =>
    ({ id, oven, product, qty, unit, actual, proofStart: T(...p), bakeStart: T(...b), bakeEnd: T(...e), status: actual != null ? 'done' : undefined });
  const batches: Batch[] = [
    bt('B-0411', 'd1', 'Pandesal, about 20 pcs', 24, 'packs', [3, 30], [4, 30], [4, 55], 24),
    bt('B-0412', 'd1', 'Pandesal, about 20 pcs', 20, 'packs', [5, 0], [6, 5], [6, 30], 19),
    bt('B-0413', 'd1', 'Pandesal, about 20 pcs', 25, 'packs', [6, 30], [7, 40], [8, 5]),
    bt('B-0414', 'd1', 'Spanish Bread, 4 pcs', 30, 'packs', [8, 30], [9, 40], [10, 0]),
    bt('B-0415', 'd1', 'Pandesal, about 20 pcs', 12, 'packs', [9, 45], [10, 35], [11, 0]),
    bt('B-0421', 'd2', 'Double Cheese Bread, 13 pcs', 36, 'packs', [4, 0], [5, 10], [5, 32], 34),
    bt('B-0422', 'd2', 'Cheese Ensaymada', 48, 'pcs', [5, 20], [6, 30], [6, 55]),
    bt('B-0423', 'd2', 'Cinnamon Roll', 36, 'pcs', [7, 0], [8, 20], [8, 45]),
    bt('B-0424', 'd2', 'Double Cheese Bread, 13 pcs', 30, 'packs', [10, 0], [11, 10], [11, 32]),
    bt('B-0431', 'r1', 'Mamon', 60, 'pcs', [4, 15], [4, 45], [5, 20], 60),
    bt('B-0432', 'r1', 'Ube Loaf Bread', 18, 'pcs', [6, 0], [6, 20], [7, 10]),
    bt('B-0433', 'r1', 'Mamon', 60, 'pcs', [9, 0], [9, 30], [10, 5]),
  ];
  const shelf: ShelfItem[] = [
    { id: 'pandesal-25', name: 'Pandesal, about 20 pcs', onShelf: 14, unit: 'packs', unitCost: 34, bakedAt: T(6, 30), windowMins: 480, state: 'fresh' },
    { id: 'cheese-bread-3', name: 'Double Cheese Bread, 13 pcs', onShelf: 22, unit: 'packs', unitCost: 21, bakedAt: T(5, 32), windowMins: 600, state: 'fresh' },
    { id: 'ensaymada-big', name: 'Cheese Ensaymada', onShelf: 9, unit: 'pcs', unitCost: 16, bakedAt: T(19, 10, -1), windowMins: 720, state: 'aging' },
    { id: 'spanish-4', name: 'Spanish Bread, 4 pcs', onShelf: 11, unit: 'packs', unitCost: 18, bakedAt: T(14, 0, -1), windowMins: 600, state: 'day-old' },
    { id: 'mamon', name: 'Mamon', onShelf: 41, unit: 'pcs', unitCost: 10, bakedAt: T(5, 20), windowMins: 1440, state: 'fresh' },
    { id: 'strawberry-loaf', name: 'Ube Loaf Bread', onShelf: 0, unit: 'pcs', unitCost: 36, bakedAt: T(17, 0, -1), windowMins: 1440, state: 'sold-out' },
  ];
  const wastage: WastageEntry[] = [
    { id: 'W-1', branchId: 'STB-01', productId: 'spanish-4', qty: 6, reason: 'Day-old', value: 108, at: T(6, 5), by: 'Rico Dimaculangan' },
    { id: 'W-2', branchId: 'STB-01', productId: 'pandesal-25', qty: 2, reason: 'Burnt', value: 68, at: T(5, 1), by: 'Rico Dimaculangan' },
  ];

  const applications: FranchiseApplication[] = [{
    id: 'FR-2612-0402', name: 'R. Aquino', mobile: '+63 918 555 0142', packageId: 'store', city: 'Imus, Cavite', site: 'lease',
    stage: 'site', siteStatus: 'waiting', createdAt: T(10, 0, -12),
    history: [
      { label: 'Inquiry · Store package', actor: 'R. Aquino', at: T(10, 0, -12) },
      { label: 'Discovery call', actor: 'Jun Villanueva', at: T(15, 0, -7) },
    ],
  }];

  const audit: AuditEntry[] = [
    { id: 'A-1', at: T(17, 0, -1), actor: 'System', action: 'Sent Saturday bake plans', target: 'All branches' },
    { id: 'A-2', at: T(15, 0, -7), actor: 'Jun Villanueva', action: 'Logged discovery call', target: 'FR-2612-0402' },
  ];

  return {
    version: DB_VERSION, seededAt: iso(now), users, passwords, velxsyra, products, plans, branches, memberships,
    carts: { 'u-maria': { mode: 'pickup', branchId: 'STB-01', slotTime: '7:00 AM', qty: { ube: 0, pandesal: 2, spanish: 1, cheese: 0, ens: 4, mamon: 0 } } },
    orders, ovens, batches, shelf, wastage, applications, audit,
    pipelineBase: { inquiry: 37, discovery: 21, site: 8, agreement: 5, opening: 2 },
    ...seedFranchise(now, branches),
    ...seedClub(now),
  };
}

/** Bread Club extras: banners, vouchers, rewards and a points history for Maria. */
function seedClub(now: Date) {
  const D = (days: number, h = 9) => { const d = new Date(now); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d.toISOString(); };
  const promos: Promo[] = [
    { id: 'PR-UBE', label: 'Club exclusive this December', title: 'Ube Cheese Ensaymada', body: 'Ube glaze, a heap of cheese. Pre-order before it sells out.', image: '/img/menu/ube-ensaymada', alt: 'Ube ensaymada topped with grated cheese', tone: 'ube', cta: { label: 'Pre-order', productId: 'ube' }, endsAt: D(20) },
    { id: 'PR-KAPE', label: 'Breakfast deal', title: 'Pandesal + kape, ₱10 off', body: 'A bag of pandesal and any 16 oz coffee. Claim it, then add both.', image: '/img/menu/coffee-and-pandesal', alt: 'Iced coffee next to a bag of pandesal', tone: 'oven', cta: { label: 'Claim deal', dealId: 'V-KAPE' }, endsAt: D(14) },
    { id: 'PR-NOCHE', label: 'Noche Buena', title: 'Happy Boxes for the holidays', body: 'Ensaymada and pianono boxes for 15 to 32. 10% off with the holiday voucher.', image: '/img/menu/happy-box-ensaymada', alt: 'A Happy Box of assorted ensaymada', tone: 'red', cta: { label: 'See Happy Boxes', href: '/club/menu#boxes' }, endsAt: D(14) },
    { id: 'PR-WEEKEND', label: 'Suki perk', title: 'Double points every weekend', body: 'Suki members earn 2 points for every ₱10 on Saturdays and Sundays.', image: '/img/menu/bakery-spread', alt: 'A spread of Pidol’s breads and cakes', tone: 'butter', cta: { label: 'See rewards', href: '/club/rewards' } },
  ];
  const V = (id: string, title: string, detail: string, kind: Voucher['kind'], value: number, o: Partial<Voucher> = {}): Voucher => ({ id, title, detail, kind, value, endsAt: D(30), source: 'deal', status: 'available', ...o });
  const deals: Voucher[] = [
    V('V-WELCOME', '₱50 off', 'On orders of ₱300 or more', 'amount', 50, { minSpend: 300 }),
    V('V-KAPE', '₱10 off pandesal + kape', 'On orders of ₱75 or more', 'amount', 10, { minSpend: 75, endsAt: D(14) }),
    V('V-BOXES', '10% off Happy Boxes', 'Up to ₱100 off, Noche Buena only', 'percent', 10, { section: 'boxes', maxOff: 100, endsAt: D(14) }),
    V('V-JARS', '15% off cookie jars', 'Up to ₱50 off', 'percent', 15, { section: 'jars', maxOff: 50 }),
  ];
  const R = (id: string, productId: string, name: string, points: number, image: string): RewardItem => ({ id, productId, name, points, image: '/img/menu/' + image });
  const rewardsCatalog: RewardItem[] = [
    R('R-PANDESAL', 'pandesal', 'A bag of pandesal', 350, 'pandesal'),
    R('R-COFFEE', 'coffee-black', '16 oz black coffee', 400, 'coffee-and-pandesal'),
    R('R-ENS', 'ens', 'Cheese Ensaymada', 400, 'cheese-ensaymada-cream'),
    R('R-SPANISH', 'spanish', 'Spanish Bread, 4 pcs', 400, 'spanish'),
    R('R-PIANONO', 'pianono', 'Pianono, 5 slices', 700, 'pianono-rainbow'),
    R('R-CHEESE', 'cheese', 'Double Cheese Bread', 1200, 'double-cheese-bread'),
    R('R-BOX', 'box-ens', 'Ensaymada Happy Box', 3500, 'happy-box-ensaymada'),
  ];
  const userVouchers: Record<string, Voucher[]> = { 'u-maria': [{ ...deals[0], status: 'claimed' }] };
  const pointsLog = { 'u-maria': [
    { id: 'PL-5', at: D(-1, 21), label: 'Order CL-0421', points: 25 },
    { id: 'PL-4', at: D(-1, 21), label: 'Used on order CL-0421', points: -250 },
    { id: 'PL-3', at: D(-6, 8), label: 'Order CL-0418, weekend double points', points: 46 },
    { id: 'PL-2', at: D(-13, 7), label: 'Order CL-0414', points: 19 },
    { id: 'PL-1', at: D(-20, 7), label: 'Gold plan monthly bonus', points: 100 },
  ] };
  return { clubPromos: promos, deals, rewardsCatalog, userVouchers, pointsLog, lifetimeBase: { 'u-maria': 3600 } };
}
