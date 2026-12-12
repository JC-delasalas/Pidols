// Seed data for the franchise-management parts of the mock API: supplies, compliance, library,
// training, fees, communication, marketing and onboarding. Figures are samples for the demo.
import type {
  Announcement, Branch, CampaignTemplate, Course, Feedback, Inspection, Lead, LibraryDoc, LocalPromo,
  OnboardingTask, SupplyItem, SupplyOrder, TeamMember, TrainingRecord, DocKind,
} from '../types';

/** Stored form of a compliance document; `status` is worked out when it is read. */
export interface StoredDoc {
  id: string; branchId: string; kind: DocKind; name: string; issuer: string; holder?: string; number?: string;
  issuedAt?: string; expiresAt?: string; fileName?: string; uploadedAt?: string; uploadedBy?: string;
  review?: 'pending' | 'rejected'; reviewNote?: string; required: boolean;
}
export interface StoredStock { onHand: number; par: number; reorderPoint: number; dailyUse: number; countedAt: string; countedBy?: string }
export interface StoredStatement { id: string; branchId: string; period: string; netSales: number; issuedAt: string; dueAt: string; paidAt?: string; method?: string; reference?: string; remindedAt?: string; salesSource: 'pos' | 'manual' }
export interface StoredAnnouncement extends Omit<Announcement, 'read' | 'acknowledged' | 'readRate' | 'ackRate' | 'poll'> {
  readBy: string[]; ackBy: string[];
  poll?: { question: string; options: string[]; base: number[]; votes: Record<string, number> };
}
export interface StoredLibraryDoc extends Omit<LibraryDoc, 'acknowledged' | 'ackRate'> { ackBy: string[] }
export interface StoredIntegration { id: string; kind: 'pos' | 'accounting' | 'payments' | 'bank'; name: string; description: string; status: 'connected' | 'not-connected' | 'error'; lastSync?: string; detail?: string }

export interface FranchiseDB {
  supplyItems: SupplyItem[];
  stock: Record<string, Record<string, StoredStock>>; // branchId -> itemId -> stock
  supplyOrders: SupplyOrder[];
  docs: StoredDoc[];
  inspections: Inspection[];
  library: StoredLibraryDoc[];
  courses: Course[];
  courseDue: Record<string, string>;
  team: TeamMember[];
  staffProgress: Record<string, Record<string, { status: 'done' | 'in-progress'; at?: string }>>;
  trainingRecords: TrainingRecord[];
  statements: StoredStatement[];
  integrations: Record<string, StoredIntegration[]>;
  announcements: StoredAnnouncement[];
  feedback: Feedback[];
  templates: CampaignTemplate[];
  promos: LocalPromo[];
  leads: Lead[];
  onboarding: OnboardingTask[];
  targetOpening: Record<string, string>;
}

/** Small seeded random number generator so every branch gets the same sample data each day. */
export function rng(seedStr: string) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function seedFranchise(now: Date, branches: Branch[]): FranchiseDB {
  const D = (dayOffset: number, h = 9, m = 0) => { const d = new Date(now); d.setDate(d.getDate() + dayOffset); d.setHours(h, m, 0, 0); return d.toISOString(); };
  const live = branches.filter((b) => b.status !== 'suspended' || b.sales > 0);
  const byId = Object.fromEntries(branches.map((b) => [b.id, b]));

  // ---------------- Supplies ----------------
  const S = (id: string, name: string, category: SupplyItem['category'], unit: string, price: number, core: boolean, leadDays: number, use: number, par: number): SupplyItem & { use: number; parBase: number } =>
    ({ id, name, category, unit, price, core, leadDays, use, parBase: par });
  const catalog = [
    S('flour-bread', 'Bread flour', 'dry', 'sack, 25 kg', 1150, true, 2, 1.6, 14),
    S('flour-ap', 'All-purpose flour', 'dry', 'sack, 25 kg', 1080, true, 2, .7, 6),
    S('sugar', 'Refined sugar', 'dry', 'sack, 50 kg', 3250, true, 2, .25, 3),
    S('yeast', 'Instant dry yeast', 'dry', 'carton, 20 × 500 g', 2900, true, 3, .12, 2),
    S('improver', 'Bread improver', 'dry', 'bag, 10 kg', 1850, false, 3, .08, 2),
    S('salt', 'Iodized salt', 'dry', 'bag, 25 kg', 420, false, 2, .05, 1),
    S('crumbs', 'Fine breadcrumbs', 'dry', 'bag, 10 kg', 760, true, 2, .35, 4),
    S('margarine', 'Baking margarine', 'dairy', 'case, 15 kg', 2150, true, 2, .3, 4),
    S('butter', 'Butter', 'dairy', 'case, 10 kg', 4200, false, 3, .1, 2),
    S('cheese', 'Cheddar cheese', 'dairy', 'box, 10 kg', 3950, true, 3, .2, 3),
    S('evap', 'Evaporated milk', 'dairy', 'case, 48 cans', 1980, false, 2, .15, 2),
    S('eggs', 'Eggs', 'dairy', 'tray of 30', 255, true, 1, 3, 30),
    S('ube', 'Ube halaya', 'fillings', 'pail, 5 kg', 1350, false, 3, .4, 6),
    S('spanish-fill', 'Spanish bread filling', 'fillings', 'pail, 5 kg', 880, false, 3, .25, 3),
    S('bags', 'Pandesal paper bags', 'packaging', 'bundle of 1,000', 950, true, 2, .35, 5),
    S('boxes', 'Pastry boxes', 'packaging', 'bundle of 100', 1150, false, 3, .3, 4),
    S('club-boxes', 'Bread Club gift boxes', 'packaging', 'bundle of 50', 1600, false, 5, .12, 2),
    S('labels', 'Date and price labels', 'packaging', 'roll of 1,000', 380, false, 3, .1, 2),
    S('sanitizer', 'Food-safe sanitizer', 'cleaning', 'gallon', 640, false, 2, .2, 3),
    S('gloves', 'Disposable food gloves', 'cleaning', 'box of 100', 290, false, 2, .5, 6),
  ];
  const supplyItems: SupplyItem[] = catalog.map(({ use: _u, parBase: _p, ...i }) => i);
  const stock: FranchiseDB['stock'] = {};
  const OVERRIDE: Record<string, Record<string, number>> = {
    'STB-01': { 'flour-bread': 3, cheese: 0, bags: 1, eggs: 9, yeast: 1, ube: 2 },
    'TAN-02': { sugar: 1, gloves: 0 },
    'LIP-03': { 'flour-bread': 2, margarine: 1, crumbs: 0 },
    'MKT-08': {},
    'DAS-04': { eggs: 6 },
    'ZAM-22': { cheese: 0, 'flour-bread': 2 },
    'TAC-18': { yeast: 0 },
    'DAG-10': { bags: 1 },
  };
  for (const b of branches) {
    const r = rng('stock' + b.id);
    const size = b.sales ? Math.max(.6, Math.min(1.4, b.sales / 1e6)) : 1;
    stock[b.id] = {};
    for (const it of catalog) {
      const par = Math.max(1, Math.round(it.parBase * size));
      const reorderPoint = Math.max(1, Math.round(par * .35));
      const dailyUse = +(it.use * size).toFixed(2);
      let onHand = b.status === 'pre-opening' ? 0 : Math.round(reorderPoint + 1 + r() * (par - reorderPoint));
      if (OVERRIDE[b.id]?.[it.id] !== undefined) onHand = OVERRIDE[b.id][it.id];
      stock[b.id][it.id] = { onHand, par, reorderPoint, dailyUse, countedAt: D(-1, 20, 30), countedBy: b.id === 'STB-01' ? 'Rico Dimaculangan' : undefined };
    }
  }
  const line = (itemId: string, qty: number) => { const it = supplyItems.find((i) => i.id === itemId)!; return { itemId, name: it.name, unit: it.unit, qty, unitPrice: it.price }; };
  const SO = (id: string, branchId: string, lines: ReturnType<typeof line>[], status: SupplyOrder['status'], createdAt: string, createdBy: string, extra: Partial<SupplyOrder> = {}): SupplyOrder => ({
    id, branchId, branchName: byId[branchId].name, lines, total: lines.reduce((a, l) => a + l.qty * l.unitPrice, 0), status, createdAt, createdBy,
    history: [{ label: 'Order submitted', actor: createdBy, at: createdAt }], ...extra,
  });
  const supplyOrders: SupplyOrder[] = [
    SO('SO-1048', 'TAN-02', [line('sugar', 2), line('gloves', 6), line('flour-bread', 6)], 'submitted', D(0, 6, 10), 'Ramon Malvar'),
    SO('SO-1047', 'DAS-04', [line('eggs', 20), line('cheese', 2), line('boxes', 3)], 'submitted', D(0, 5, 40), 'Salitran Family Foods'),
    SO('SO-1045', 'DVO-20', [line('flour-bread', 10), line('margarine', 3), line('bags', 4)], 'submitted', D(-1, 16, 5), 'Dabaw Golden Crust'),
    SO('SO-1044', 'CEB-15', [line('flour-bread', 12), line('sugar', 2), line('yeast', 1)], 'approved', D(-1, 11, 0), 'Sugbo Morning Bread', { eta: D(1), history: [{ label: 'Order submitted', actor: 'Sugbo Morning Bread', at: D(-1, 11, 0) }, { label: 'Approved by commissary', actor: 'Jun Villanueva', at: D(-1, 14, 0) }] }),
    SO('SO-1041', 'STB-01', [line('flour-bread', 10), line('sugar', 1), line('margarine', 2), line('crumbs', 2)], 'dispatched', D(-2, 7, 30), 'Ramon Malvar', {
      eta: D(0), history: [{ label: 'Order submitted', actor: 'Ramon Malvar', at: D(-2, 7, 30) }, { label: 'Approved by commissary', actor: 'Jun Villanueva', at: D(-2, 10, 0) }, { label: 'Dispatched on truck 3', actor: 'Commissary', at: D(-1, 18, 0) }],
    }),
    SO('SO-1036', 'STB-01', [line('eggs', 24), line('cheese', 2), line('bags', 4), line('ube', 4)], 'delivered', D(-8, 8, 0), 'Rico Dimaculangan', {
      eta: D(-6), history: [{ label: 'Order submitted', actor: 'Rico Dimaculangan', at: D(-8, 8, 0) }, { label: 'Approved by commissary', actor: 'Jun Villanueva', at: D(-8, 11, 0) }, { label: 'Dispatched', actor: 'Commissary', at: D(-7, 17, 0) }, { label: 'Received at branch', actor: 'Rico Dimaculangan', at: D(-6, 6, 15) }],
    }),
    SO('SO-1033', 'LIP-03', [line('flour-bread', 8), line('crumbs', 3)], 'rejected', D(-9, 9, 0), 'Ramon Malvar', {
      note: 'Account on hold until the October royalty is settled.', history: [{ label: 'Order submitted', actor: 'Ramon Malvar', at: D(-9, 9, 0) }, { label: 'Rejected: account on hold until the October royalty is settled', actor: 'Jun Villanueva', at: D(-9, 13, 0) }],
    }),
  ];

  // ---------------- Compliance documents ----------------
  const docs: StoredDoc[] = [];
  const nextJan20 = new Date(now.getFullYear() + 1, 0, 20).toISOString();
  const doc = (b: string, kind: DocKind, name: string, issuer: string, o: Partial<StoredDoc> = {}) =>
    docs.push({ id: `DOC-${b}-${docs.length + 1}`, branchId: b, kind, name, issuer, required: true, ...o });
  const team: TeamMember[] = [];
  const FIRST = ['Ana', 'Ben', 'Carlo', 'Dina', 'Edwin', 'Faye', 'Gino', 'Hazel', 'Ivan', 'Joy', 'Karl', 'Lea', 'Mark', 'Nina', 'Oscar', 'Pia', 'Rey', 'Sheila', 'Toni', 'Vince'];
  const LAST = ['Santos', 'Reyes', 'Cruz', 'Garcia', 'Mendoza', 'Torres', 'Flores', 'Ramos', 'Aquino', 'Castillo', 'Villanueva', 'Navarro', 'Domingo', 'Salazar'];
  const TITLES = ['Baker', 'Baker', 'Counter crew', 'Counter crew', 'Cashier', 'Branch supervisor'];
  for (const b of branches) {
    const r = rng('team' + b.id);
    const n = b.status === 'pre-opening' ? 3 : 4 + Math.floor(r() * 3);
    if (b.id === 'STB-01') team.push({ id: 'tm-rico', name: 'Rico Dimaculangan', title: 'Head baker', branchId: b.id, userId: 'u-rico', healthCertExpires: D(140) });
    if (b.id === 'MKT-08') team.push({ id: 'tm-carla', name: 'Carla Reyes', title: 'Franchisee owner', branchId: b.id, userId: 'u-carla', healthCertExpires: D(300) });
    for (let i = 0; i < n; i++) {
      const name = `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}`;
      team.push({ id: `tm-${b.id}-${i}`, name, title: TITLES[i % TITLES.length], branchId: b.id, healthCertExpires: D(Math.round(20 + r() * 300)) });
    }
  }
  if (team.find((t) => t.id === 'tm-STB-01-1')) team.find((t) => t.id === 'tm-STB-01-1')!.healthCertExpires = D(-4);
  for (const b of branches) {
    const r = rng('docs' + b.id);
    const pre = b.status === 'pre-opening';
    const has = (days: number, issuedDays = -340) => pre ? {} : { fileName: 'scan.pdf', issuedAt: D(issuedDays), expiresAt: D(days), uploadedAt: D(issuedDays + 3), number: `${Math.floor(100000 + r() * 899999)}` };
    const year = { ...has(Math.round((+new Date(nextJan20) - +now) / 864e5)) };
    doc(b.id, 'permit', "Mayor's and business permit", 'Business Permits and Licensing Office', pre ? { review: 'pending', fileName: 'business-permit-application.pdf', uploadedAt: D(-3), uploadedBy: 'Carla Reyes' } : year);
    doc(b.id, 'permit', 'Barangay business clearance', 'Barangay hall', pre ? { fileName: 'barangay-clearance.pdf', issuedAt: D(-20), expiresAt: nextJan20, uploadedAt: D(-19) } : year);
    doc(b.id, 'permit', 'Sanitary permit', 'City or Municipal Health Office', has(b.id === 'STB-01' ? -5 : b.id === 'TAN-02' ? 28 : Math.round(30 + r() * 300)));
    doc(b.id, 'certificate', 'Fire Safety Inspection Certificate', 'Bureau of Fire Protection', has(b.id === 'STB-01' ? 24 : b.id === 'LAO-12' ? -30 : Math.round(15 + r() * 320)));
    doc(b.id, 'certificate', 'FDA License to Operate (food establishment)', 'Food and Drug Administration', has(Math.round(200 + r() * 500), -500));
    doc(b.id, 'certificate', 'BIR Certificate of Registration', 'Bureau of Internal Revenue', pre ? {} : { fileName: 'bir-2303.pdf', issuedAt: D(-900), uploadedAt: D(-890), number: `${Math.floor(100 + r() * 899)}-${Math.floor(100 + r() * 899)}-${Math.floor(100 + r() * 899)}-000` });
    doc(b.id, 'contract', 'Franchise agreement', "Pidol's Bakeshop franchise office", pre ? { fileName: 'franchise-agreement-signed.pdf', issuedAt: D(-60), expiresAt: D(5 * 365 - 60), uploadedAt: D(-58), number: `FA-${b.id}` } : { fileName: 'franchise-agreement-signed.pdf', issuedAt: D(-700), expiresAt: D(b.id === 'LIP-03' ? 75 : 5 * 365 - 700), uploadedAt: D(-698), number: `FA-${b.id}` });
    doc(b.id, 'contract', 'Commercial lease', 'Property lessor', pre ? { fileName: 'lease-contract.pdf', issuedAt: D(-45), expiresAt: D(3 * 365 - 45), uploadedAt: D(-44) } : has(Math.round(120 + r() * 600), -400));
    doc(b.id, 'insurance', 'Fire and property insurance', 'Insurance provider', b.id === 'LIP-03' ? {} : has(Math.round(40 + r() * 300)));
    for (const t of team.filter((x) => x.branchId === b.id && !x.title.startsWith('Franchisee'))) {
      const missing = t.id === 'tm-STB-01-2' || (pre && t.id.endsWith('-1'));
      doc(b.id, 'health', 'Health certificate', 'City or Municipal Health Office', missing ? { holder: t.name } : { holder: t.name, fileName: 'health-cert.jpg', issuedAt: D(-200), expiresAt: t.healthCertExpires, uploadedAt: D(-199) });
    }
  }
  // A health certificate waiting for HQ review, and one sent back.
  const tanHealth = docs.find((d) => d.branchId === 'TAN-02' && d.kind === 'health');
  if (tanHealth) Object.assign(tanHealth, { review: 'pending', fileName: 'health-cert-renewed.jpg', uploadedAt: D(-1), uploadedBy: 'Ramon Malvar', expiresAt: D(360) });
  const dasIns = docs.find((d) => d.branchId === 'DAS-04' && d.kind === 'insurance');
  if (dasIns) Object.assign(dasIns, { review: 'pending', fileName: 'insurance-policy-2027.pdf', uploadedAt: D(-2), uploadedBy: 'Salitran Family Foods' });

  // ---------------- Inspections ----------------
  const FINDINGS: [string, Inspection['findings'][number]['severity']][] = [
    ['Proofing room thermometer not calibrated this month', 'minor'],
    ['Cleaning log missing two closing shifts', 'minor'],
    ['Crew did not offer Bread Club sign-up at the counter', 'minor'],
    ['Day-old bread on the front shelf without a day-old label', 'major'],
    ['Raw egg trays stored above ready-to-eat fillings', 'critical'],
    ['Hand-wash sink blocked by supply cartons', 'major'],
    ['Expired yeast carton found in dry storage', 'major'],
  ];
  const inspections: Inspection[] = [];
  const insp = (branchId: string, daysAgo: number, type: Inspection['type'], inspector: string, score: number, f: { i: number; open: boolean; due: number }[]) => inspections.push({
    id: `IN-${inspections.length + 101}`, branchId, branchName: byId[branchId].name, date: D(-daysAgo, 10), type, inspector, score,
    findings: f.map((x, k) => ({ id: `F${k + 1}`, text: FINDINGS[x.i][0], severity: FINDINGS[x.i][1], status: x.open ? 'open' : 'resolved', dueAt: D(x.due), ...(x.open ? {} : { resolvedAt: D(-daysAgo + 2), resolution: 'Fixed and photo sent to HQ QA.' }) })),
  });
  insp('STB-01', 18, 'QA audit', 'Lorna Bautista', .92, [{ i: 0, open: true, due: 3 }, { i: 1, open: false, due: -10 }]);
  insp('STB-01', 34, 'Mystery shopper', 'HQ mystery shopper', .88, [{ i: 2, open: true, due: -2 }]);
  insp('STB-01', 95, 'Sanitary inspection', 'Sto. Tomas Health Office', .95, []);
  insp('TAN-02', 22, 'QA audit', 'Lorna Bautista', .87, [{ i: 3, open: false, due: -15 }, { i: 1, open: true, due: 5 }]);
  insp('LIP-03', 12, 'QA audit', 'Lorna Bautista', .79, [{ i: 4, open: true, due: 1 }, { i: 6, open: true, due: 4 }, { i: 2, open: false, due: -5 }]);
  for (const b of branches.filter((x) => x.audit != null && !['STB-01', 'TAN-02', 'LIP-03'].includes(x.id))) {
    const r = rng('insp' + b.id);
    const nf = b.audit! < .8 ? 3 : b.audit! < .87 ? 2 : b.audit! < .92 ? 1 : 0;
    insp(b.id, Math.round(5 + r() * 50), 'QA audit', r() > .5 ? 'Lorna Bautista' : 'HQ QA team', b.audit!, Array.from({ length: nf }, (_, k) => ({ i: Math.floor(r() * FINDINGS.length), open: k === 0 || r() > .5, due: Math.round(-5 + r() * 15) })));
  }

  // ---------------- Library ----------------
  const L = (id: string, title: string, category: LibraryDoc['category'], version: string, updatedDays: number, format: LibraryDoc['format'], summary: string, o: Partial<StoredLibraryDoc> = {}): StoredLibraryDoc =>
    ({ id, title, category, version, updatedAt: D(-updatedDays), format, summary, mustAcknowledge: false, audience: 'all', ackBy: [], ...o });
  const library: StoredLibraryDoc[] = [
    L('ops-manual', 'Branch operations manual', 'Operations', '4.2', 40, 'Guide', 'How a Pidol’s branch runs from opening to closing: shifts, the bake plan, the counter, cash and stock.', {
      size: '64 pages', ackBy: ['u-rico', 'u-ramon'], sections: [
        { heading: 'Opening (4:00 to 6:00 AM)', body: 'Switch on ovens to pre-heat by 3:45 AM. Check the bake plan on the Production screen and pull the first doughs from the proofer. Count the float, switch on the POS and confirm Club pre-orders for the first pickup slot.' },
        { heading: 'During the day', body: 'Bake in small batches so bread on the shelf is never more than two hours old at peak times. Log every batch as it comes out. Refill the shelf front to back, oldest first.' },
        { heading: 'Shift handover', body: 'The outgoing supervisor walks the incoming one through: batches still in the oven, Club orders not yet packed, low stock and any customer issues. Both sign the handover sheet.' },
        { heading: 'Closing', body: 'Mark unsold bread as day-old or wastage in the app before 9:00 PM. Clean and sanitize all surfaces, record fridge temperatures, do the stock count for core items and lock up.' },
      ],
    }),
    L('spec-pandesal', 'Pandesal recipe and bake spec', 'Recipes and specs', '3.1', 120, 'Guide', 'The standard Pidol’s pandesal: formula, mixing, proofing, scaling and bake times by oven type.', {
      mustAcknowledge: true, ackBy: ['u-rico', 'u-ramon'], sections: [
        { heading: 'Formula (per 25 kg sack)', body: 'Bread flour 25 kg, sugar 3.5 kg, salt 400 g, instant yeast 250 g, improver 125 g, margarine 1.5 kg, water 13.5 L. Scale each piece at 38 g.' },
        { heading: 'Proof and bake', body: 'Proof 50 to 60 minutes at 35 °C and 80% humidity. Roll in fine breadcrumbs. Deck oven 190 °C for 18 to 20 minutes; rack oven 170 °C for 16 minutes.' },
        { heading: 'Quality check', body: 'Golden crumb crust, soft and slightly sweet inside, 9 to 10 cm long. Reject pieces that are pale, burnt or under 34 g after baking.' },
      ],
    }),
    L('spec-ube', 'Ube Cheese Ensaymada spec', 'Recipes and specs', '1.0', 3, 'Guide', 'New for the December Club drop. Dough, ube glaze, cheese topping and how to pack it for pre-orders.', {
      mustAcknowledge: true, changeNote: 'New product. Read before the launch on the 15th.', ackBy: [], sections: [
        { heading: 'Build', body: 'Use the standard ensaymada dough at 85 g. After baking and cooling, spread 25 g of ube glaze and top with 12 g of grated cheddar.' },
        { heading: 'Shelf life', body: 'Best within 8 hours. Keep away from direct heat so the glaze doesn’t melt. Day-old pieces are not sold.' },
        { heading: 'Packing for the Club', body: 'Two pieces per gift box, glaze side up, with the purple sticker. Pack no more than 30 minutes before the pickup slot.' },
      ],
    }),
    L('food-safety', 'Food safety and sanitation SOP', 'Food safety', '2.4', 75, 'Guide', 'Hand washing, temperatures, storage order, cleaning schedules and what to do when something goes wrong.', {
      mustAcknowledge: true, ackBy: ['u-rico', 'u-ramon'], sections: [
        { heading: 'Storage order', body: 'Ready-to-eat food on the top shelves, raw ingredients below. Raw eggs always on the lowest shelf. Label every opened container with the date.' },
        { heading: 'Temperatures', body: 'Chillers at 0 to 5 °C, freezers at −18 °C or colder. Record both at opening and closing.' },
        { heading: 'Cleaning', body: 'Sanitize work tables between products and at every shift change. Deep clean ovens and proofers every Sunday.' },
      ],
    }),
    L('allergens', 'Allergen guide for the counter', 'Food safety', '1.3', 150, 'PDF', 'Which breads contain milk, egg, wheat and nuts, and how to answer customer questions.', { size: '4 pages, 1.1 MB', ackBy: ['u-rico'] }),
    L('service', 'Counter service standards', 'Operations', '2.0', 60, 'Guide', 'Greeting, upselling the Club, handling complaints and the 60-second rule at the counter.', {
      ackBy: ['u-rico'], sections: [
        { heading: 'The greeting', body: 'Greet every customer within 5 seconds: “Magandang umaga po, mainit pa ang pandesal!” Make eye contact and smile.' },
        { heading: 'The Club offer', body: 'Offer the Bread Club to every customer who buys more than ₱150. Show the QR code at the counter.' },
        { heading: 'Complaints', body: 'Listen, apologise and replace the item. Log it in the app so HQ can follow up.' },
      ],
    }),
    L('brand', 'Brand guidelines', 'Brand', '2.0', 200, 'PDF', 'Logo use, colours, type, photography and tone of voice. Read before making any local material.', { size: '38 pages, 12 MB', audience: 'franchisee', ackBy: ['u-ramon'] }),
    L('brand-pack', 'Logo and photo pack', 'Brand', '2.0', 200, 'Image pack', 'Approved logos, product photos and shelf talkers for print and social media.', { size: '84 files, 210 MB', audience: 'franchisee' }),
    L('price-policy', 'Price and promo policy 2026', 'Policies', '2026.1', 9, 'PDF', 'Suggested retail prices, how far you can discount, and which promos need HQ approval.', {
      size: '6 pages, 0.8 MB', audience: 'franchisee', mustAcknowledge: true, changeNote: 'New prices for Spanish Bread and Mamon from 1 January.', ackBy: [],
    }),
    L('prod-sheet', 'Daily production sheet', 'Templates', '1.4', 300, 'Template', 'Printable bake plan for days when the tablet is down.', { size: 'Excel, 48 KB' }),
    L('shelf-chart', 'Shelf-life and wastage chart', 'Templates', '1.2', 180, 'Template', 'How long each product stays fresh, aging and day-old, and when to log it as wastage.', { size: 'PDF, 220 KB' }),
  ];

  // ---------------- Training ----------------
  const courses: Course[] = [
    {
      id: 'c-welcome', title: 'Welcome to Pidol’s', summary: 'Our story, our breads and how a branch works.', category: 'Onboarding', audience: ['branch_staff', 'franchisee'], required: true, minutes: 20, passMark: .67,
      modules: [
        { id: 'm1', title: 'Our story', minutes: 6, body: 'Pidol’s is named after Dolphy, who brought bread for everyone on set. His family kept the habit going as a small bakeshop, and now franchise partners bring it to towns across the country. Every branch bakes through the day so bread is always warm.' },
        { id: 'm2', title: 'Our breads', minutes: 8, body: 'Pandesal is the heart of the menu. Next come Spanish Bread, Double Cheese Bread, Ensaymada and Mamon. The Bread Club adds a monthly exclusive, like the Ube Cheese Ensaymada this December.' },
        { id: 'm3', title: 'How a branch works', minutes: 6, body: 'The bake plan sets what goes into the oven and when. The counter team sells, packs Club pre-orders and logs wastage. The franchisee looks after stock, people, permits and the monthly royalty.' },
      ],
      quiz: [
        { id: 'q1', q: 'Why does every branch bake through the day?', options: ['To save on electricity', 'So bread on the shelf is always fresh and warm', 'Because the ovens are small'], answer: 1 },
        { id: 'q2', q: 'Which product is the heart of the menu?', options: ['Mamon', 'Pandesal', 'Ube Cheese Ensaymada'], answer: 1 },
        { id: 'q3', q: 'Who is responsible for permits and the royalty?', options: ['The franchisee', 'The head baker', 'The Club member'], answer: 0 },
      ],
    },
    {
      id: 'c-foodsafety', title: 'Food safety basics', summary: 'Hand washing, storage order, temperatures and cleaning. Required every year.', category: 'Food safety', audience: ['branch_staff', 'franchisee'], required: true, minutes: 30, passMark: .67,
      modules: [
        { id: 'm1', title: 'Hand washing and hygiene', minutes: 8, body: 'Wash hands for 20 seconds with soap before work, after breaks, after handling raw eggs and after touching money. Wear a hairnet and clean apron. Cover cuts with a blue plaster and a glove.' },
        { id: 'm2', title: 'Storage order', minutes: 10, body: 'Ready-to-eat food goes on the top shelves. Raw ingredients go below, with raw eggs on the lowest shelf so nothing drips onto food that won’t be cooked. Label opened containers with the date.' },
        { id: 'm3', title: 'Temperatures and cleaning', minutes: 12, body: 'Chillers stay at 0 to 5 °C and freezers at −18 °C or colder. Record them at opening and closing. Sanitize tables between products and at every shift change.' },
      ],
      quiz: [
        { id: 'q1', q: 'Where do raw eggs go in the chiller?', options: ['Top shelf', 'Middle shelf', 'Lowest shelf'], answer: 2 },
        { id: 'q2', q: 'What temperature should a chiller be?', options: ['0 to 5 °C', '8 to 12 °C', '−18 °C'], answer: 0 },
        { id: 'q3', q: 'How long should you wash your hands?', options: ['5 seconds', '20 seconds', '1 minute'], answer: 1 },
      ],
    },
    {
      id: 'c-pandesal', title: 'Pandesal production standard', summary: 'Mixing, scaling, proofing and baking to the Pidol’s spec.', category: 'Production', audience: ['branch_staff'], required: true, minutes: 35, passMark: .67,
      modules: [
        { id: 'm1', title: 'Mixing and scaling', minutes: 12, body: 'Mix to full gluten development: the dough should stretch thin without tearing. Scale every piece at 38 g. Check five pieces from every tray on the scale.' },
        { id: 'm2', title: 'Proofing', minutes: 10, body: 'Proof for 50 to 60 minutes at 35 °C and 80% humidity. The dough is ready when a fingertip press springs back slowly.' },
        { id: 'm3', title: 'Baking and checking', minutes: 13, body: 'Deck oven at 190 °C for 18 to 20 minutes. Look for a golden crumb crust. Reject pale, burnt or underweight pieces, and log them as wastage.' },
      ],
      quiz: [
        { id: 'q1', q: 'What does one pandesal piece weigh before baking?', options: ['28 g', '38 g', '50 g'], answer: 1 },
        { id: 'q2', q: 'How do you know the dough is proofed?', options: ['It doubles in a minute', 'A fingertip press springs back slowly', 'It turns golden'], answer: 1 },
        { id: 'q3', q: 'What deck oven temperature do we use?', options: ['160 °C', '190 °C', '230 °C'], answer: 1 },
      ],
    },
    {
      id: 'c-service', title: 'Counter service and the Bread Club', summary: 'Greeting, the Club offer, packing pre-orders and handling complaints.', category: 'Service', audience: ['branch_staff'], required: true, minutes: 20, passMark: .67,
      modules: [
        { id: 'm1', title: 'The greeting', minutes: 5, body: 'Greet every customer within 5 seconds, make eye contact and smile. Mention what just came out of the oven.' },
        { id: 'm2', title: 'Offering the Club', minutes: 7, body: 'Offer the Bread Club to anyone buying more than ₱150. Members get pre-orders, member prices and points. Show the QR code at the counter.' },
        { id: 'm3', title: 'Packing pre-orders', minutes: 8, body: 'Pack Club orders no more than 30 minutes before the pickup slot. Check every line against the order, then mark it packed in the app so the member gets a text.' },
      ],
      quiz: [
        { id: 'q1', q: 'How soon should you greet a customer?', options: ['Within 5 seconds', 'After they order', 'Only if they ask'], answer: 0 },
        { id: 'q2', q: 'When do you offer the Bread Club?', options: ['Never', 'To anyone buying more than ₱150', 'Only on Saturdays'], answer: 1 },
        { id: 'q3', q: 'When do you pack a Club pre-order?', options: ['The night before', 'No more than 30 minutes before pickup', 'When the customer arrives'], answer: 1 },
      ],
    },
    {
      id: 'c-ube', title: 'New: Ube Cheese Ensaymada', summary: 'How to build, store and pack the December Club exclusive.', category: 'Production', audience: ['branch_staff', 'franchisee'], required: true, minutes: 10, passMark: 1,
      modules: [
        { id: 'm1', title: 'Building it', minutes: 5, body: 'Standard ensaymada dough at 85 g. After cooling, 25 g of ube glaze and 12 g of grated cheddar. Glaze only cooled pieces or it will slide off.' },
        { id: 'm2', title: 'Storing and packing', minutes: 5, body: 'Best within 8 hours, away from heat. Two pieces per gift box with the purple sticker, packed no more than 30 minutes before pickup.' },
      ],
      quiz: [
        { id: 'q1', q: 'How much ube glaze goes on each piece?', options: ['10 g', '25 g', '50 g'], answer: 1 },
        { id: 'q2', q: 'Can day-old Ube Cheese Ensaymada be sold?', options: ['Yes, at half price', 'No', 'Only to Club members'], answer: 1 },
      ],
    },
    {
      id: 'c-franchise', title: 'Running a Pidol’s franchise', summary: 'Royalties and fees, reading your unit reports, permits and audits.', category: 'Management', audience: ['franchisee'], required: true, minutes: 40, passMark: .67,
      modules: [
        { id: 'm1', title: 'Royalties and fees', minutes: 12, body: 'Each month you pay a 5% royalty and a 2% marketing fund on net sales, plus a ₱2,500 technology fee. Statements are issued on the 1st and due on the 15th. Connecting your POS means the sales figure fills itself in.' },
        { id: 'm2', title: 'Reading your unit report', minutes: 14, body: 'Watch four numbers: sales against last month, ingredient cost (aim under 42%), labour (under 20%) and wastage (under 4%). Compare your branches side by side to find what the best one does differently.' },
        { id: 'm3', title: 'Permits and audits', minutes: 14, body: 'Keep every permit current and upload renewals before they expire. HQ QA audits each branch every quarter. Fix open findings by their due date; a critical finding left open can put supply orders on hold.' },
      ],
      quiz: [
        { id: 'q1', q: 'What is the monthly royalty?', options: ['2% of net sales', '5% of net sales', '₱2,500 flat'], answer: 1 },
        { id: 'q2', q: 'What should ingredient cost stay under?', options: ['22%', '42%', '62%'], answer: 1 },
        { id: 'q3', q: 'What can happen if a critical audit finding stays open?', options: ['Nothing', 'Supply orders can be put on hold', 'Your royalty goes down'], answer: 1 },
      ],
    },
  ];
  const courseDue: Record<string, string> = { 'c-welcome': D(-200), 'c-foodsafety': D(20), 'c-pandesal': D(-60), 'c-service': D(-60), 'c-ube': D(4), 'c-franchise': D(30) };
  const staffProgress: FranchiseDB['staffProgress'] = {};
  for (const t of team) {
    if (t.userId) continue;
    const r = rng('train' + t.id);
    const b = byId[t.branchId];
    const p: Record<string, { status: 'done' | 'in-progress'; at?: string }> = {};
    for (const c of courses.filter((c) => c.audience.includes('branch_staff'))) {
      const odds = b.status === 'pre-opening' ? .2 : c.id === 'c-ube' ? .25 : (b.audit || .85) - .05;
      const x = r();
      if (x < odds) p[c.id] = { status: 'done', at: D(-Math.round(5 + r() * 200)) };
      else if (x < odds + .15) p[c.id] = { status: 'in-progress' };
    }
    staffProgress[t.id] = p;
  }
  const trainingRecords: TrainingRecord[] = [
    { courseId: 'c-welcome', userId: 'u-rico', completedModules: ['m1', 'm2', 'm3'], status: 'completed', score: 1, completedAt: D(-400) },
    { courseId: 'c-foodsafety', userId: 'u-rico', completedModules: ['m1', 'm2', 'm3'], status: 'completed', score: 1, completedAt: D(-300) },
    { courseId: 'c-pandesal', userId: 'u-rico', completedModules: ['m1', 'm2', 'm3'], status: 'completed', score: 1, completedAt: D(-380) },
    { courseId: 'c-service', userId: 'u-rico', completedModules: ['m1'], status: 'in-progress' },
    { courseId: 'c-welcome', userId: 'u-ramon', completedModules: ['m1', 'm2', 'm3'], status: 'completed', score: 1, completedAt: D(-700) },
    { courseId: 'c-foodsafety', userId: 'u-ramon', completedModules: ['m1', 'm2', 'm3'], status: 'completed', score: .67, completedAt: D(-330) },
    { courseId: 'c-franchise', userId: 'u-ramon', completedModules: ['m1'], status: 'in-progress' },
    { courseId: 'c-welcome', userId: 'u-carla', completedModules: ['m1'], status: 'in-progress' },
  ];

  // ---------------- Fee statements (last 6 months) ----------------
  const statements: StoredStatement[] = [];
  const SEASON = [1.02, .97, 1.05, 1.0, 1.04, .99, 1.01, 1.03, .98, 1.05, 1.08, 1.0];
  for (const b of live.filter((x) => x.sales > 0)) {
    const r = rng('fees' + b.id);
    for (let k = 6; k >= 1; k--) {
      const p = new Date(now.getFullYear(), now.getMonth() - k, 1);
      const netSales = Math.round(b.sales * SEASON[p.getMonth()] * (.95 + r() * .1));
      const issuedAt = new Date(p.getFullYear(), p.getMonth() + 1, 1, 8).toISOString();
      const dueAt = new Date(p.getFullYear(), p.getMonth() + 1, 15, 17).toISOString();
      const unpaid = (k === 1) || (k === 2 && ['LIP-03', 'LAO-12', 'TAC-18'].includes(b.id)) || (k === 3 && b.id === 'LAO-12');
      const paidEarly = k === 1 && ['QC-06', 'MNL-07', 'DAS-04', 'CEB-15'].includes(b.id);
      const paid = !unpaid || paidEarly;
      statements.push({
        id: `RS-${b.id}-${p.getFullYear()}${String(p.getMonth() + 1).padStart(2, '0')}`, branchId: b.id, period: `${p.getFullYear()}-${String(p.getMonth() + 1).padStart(2, '0')}`,
        netSales, issuedAt, dueAt, salesSource: b.id === 'LIP-03' && k <= 2 ? 'manual' : 'pos',
        ...(paid ? { paidAt: new Date(+new Date(dueAt) - Math.round(r() * 8) * 864e5).toISOString(), method: r() > .5 ? 'Bank transfer' : 'GCash for Business', reference: `REF${Math.floor(1e7 + r() * 9e7)}` } : {}),
      });
    }
  }

  // ---------------- Integrations ----------------
  const integrations: FranchiseDB['integrations'] = {};
  for (const b of branches) {
    const pre = b.status === 'pre-opening';
    integrations[b.id] = [
      { id: 'pos', kind: 'pos', name: 'Branch POS', description: 'Sends each day’s sales and item counts, so royalty statements and reports fill themselves in.', status: pre ? 'not-connected' : b.id === 'LIP-03' ? 'error' : 'connected', lastSync: pre ? undefined : D(0, 6, 40), detail: b.id === 'LIP-03' ? 'The terminal hasn’t sent sales for 2 days. Check its internet connection.' : undefined },
      { id: 'accounting', kind: 'accounting', name: 'Accounting software', description: 'Posts royalty bills and supply invoices to your books (works with Xero or QuickBooks).', status: b.id === 'STB-01' || b.id === 'TAN-02' ? 'not-connected' : pre ? 'not-connected' : 'connected', lastSync: b.id === 'STB-01' || pre ? undefined : D(-1, 23, 0) },
      { id: 'payments', kind: 'payments', name: 'E-wallet payments', description: 'GCash and Maya payments at the counter and for Club orders.', status: pre ? 'not-connected' : 'connected', lastSync: pre ? undefined : D(0, 6, 41) },
      { id: 'bank', kind: 'bank', name: 'Bank feed', description: 'Matches your royalty remittances with HQ so you don’t have to send proof of payment.', status: 'not-connected' },
    ];
  }

  // ---------------- Communication ----------------
  const announcements: StoredAnnouncement[] = [
    {
      id: 'AN-31', title: 'Ube Cheese Ensaymada launches on the 15th', category: 'Product', postedAt: D(-3, 9), postedBy: 'Teresa Pidol-Ocampo', pinned: true, requireAck: true, audience: 'all',
      body: 'Our December Club exclusive goes on sale at every branch on the 15th. Read the new spec in the Library and finish the 10-minute course before then. Ube halaya and gift boxes ship with this week’s supply orders.',
      readBy: ['u-rico'], ackBy: [],
    },
    {
      id: 'AN-30', title: 'New price and promo policy from 1 January', category: 'Policy', postedAt: D(-9, 14), postedBy: 'Jun Villanueva', pinned: false, requireAck: true, audience: 'franchisee',
      body: 'Spanish Bread goes to ₱62 and Mamon to ₱48. Local discounts of up to 15% no longer need HQ approval; anything bigger still does. The full policy is in the Library.',
      readBy: [], ackBy: [],
    },
    {
      id: 'AN-29', title: 'Holiday bake schedule for the 24th and 31st', category: 'Operations', postedAt: D(-5, 10), postedBy: 'Jun Villanueva', pinned: false, requireAck: false, audience: 'all',
      body: 'Open at 4:00 AM and close at 6:00 PM on both days. Expect three times the usual pandesal volume before 8:00 AM. Order extra flour and bags by the 18th so the commissary can deliver in time.',
      readBy: ['u-rico', 'u-ramon'], ackBy: [],
      poll: { question: 'Which Noche Buena bundle should we push at the counter?', options: ['Pandesal and cheese bread', 'Ensaymada box of 6', 'Ube Cheese Ensaymada pair'], base: [14, 9, 21], votes: { 'u-rico': 2 } },
    },
    {
      id: 'AN-28', title: 'Sto. Tomas hits 96% on-time Club pickups', category: 'Recognition', postedAt: D(-12, 16), postedBy: 'Teresa Pidol-Ocampo', pinned: false, requireAck: false, audience: 'all',
      body: 'Rico and the Sto. Tomas team packed 96% of Club pre-orders on time in November, the best in the network. Salamat po!',
      readBy: ['u-rico', 'u-ramon'], ackBy: [],
    },
    {
      id: 'AN-27', title: 'Survey: which commissary delivery days suit you?', category: 'Operations', postedAt: D(-6, 11), postedBy: 'Jun Villanueva', pinned: false, requireAck: false, audience: 'franchisee',
      body: 'We’re redoing truck routes for 2027. Tell us which pair of delivery days works best for your branches. The survey closes on the 20th.',
      readBy: [], ackBy: [],
      poll: { question: 'Best delivery days for your branches?', options: ['Monday and Thursday', 'Tuesday and Friday', 'Wednesday and Saturday'], base: [6, 4, 8], votes: {} },
    },
  ];
  const feedback: Feedback[] = [
    { id: 'FB-12', fromName: 'Ramon Malvar', branchId: 'LIP-03', branchName: byId['LIP-03'].name, topic: 'Systems', message: 'The Lipa POS keeps losing its connection in the afternoon. Can IT check the router settings?', at: D(-2, 15), status: 'replied', reply: 'IT will call you tomorrow at 10 AM to walk through it. Thanks for flagging.', repliedBy: 'Jun Villanueva' },
    { id: 'FB-13', fromName: 'Salitran Family Foods', branchId: 'DAS-04', branchName: byId['DAS-04'].name, topic: 'Supply', message: 'Eggs arrived with 4 cracked trays last delivery. Can we get credit?', at: D(-1, 9), status: 'new' },
    { id: 'FB-14', fromName: 'Dabaw Golden Crust', branchId: 'DVO-20', branchName: byId['DVO-20'].name, topic: 'Product', message: 'Customers are asking for a sugar-free pandesal. Any plans?', at: D(-4, 13), status: 'seen' },
  ];

  // ---------------- Marketing ----------------
  const templates: CampaignTemplate[] = [
    { id: 'T-UBE', title: 'Ube Cheese Ensaymada launch', channel: 'Poster', image: '/img/ube-ensaymada', headline: 'The ube one is here.', body: 'Ube glaze, a heap of cheese, only this December. Pre-order in the Pidol’s Bakeshop app.', startsAt: D(4), endsAt: D(35), fields: ['branch', 'dates'], guidance: 'Use as is. Only the branch name and dates change.' },
    { id: 'T-SUNRISE', title: 'Sunrise pandesal bundle', channel: 'Facebook post', image: '/img/pandesal', headline: 'Mainit pa! 25 pandesal for {price}.', body: 'Freshly baked from 5 AM. Come early, they go fast.', startsAt: D(0), endsAt: D(60), fields: ['price', 'hours', 'branch', 'dates'], guidance: 'Set a price no more than 15% below the suggested price. Hours must be within your opening hours.' },
    { id: 'T-NOCHE', title: 'Noche Buena bread box', channel: 'Tarpaulin', image: '/img/ensaymada', headline: 'Pre-order your Noche Buena bread box.', body: 'Ensaymada, cheese bread and pandesal, boxed and ready on the 24th.', startsAt: D(0), endsAt: D(14), fields: ['price', 'branch', 'dates'], guidance: 'Print at 3 × 6 ft. Keep the logo at the top left.' },
    { id: 'T-CLUB', title: 'Join the Bread Club', channel: 'Flyer', image: '/img/cheese-bread', headline: 'Order ahead. Skip the line.', body: 'Join the Pidol’s Bread Club for pre-orders, member prices and points.', startsAt: D(0), endsAt: D(365), fields: ['branch'], guidance: 'Hand out with every purchase over ₱150.' },
    { id: 'T-SMS', title: 'Fresh batch alert', channel: 'SMS blast', image: '/img/spanish-bread', headline: 'Fresh Spanish Bread out of the oven at {hours}!', body: 'Pidol’s {branch}. Reply STOP to opt out.', startsAt: D(0), endsAt: D(90), fields: ['hours', 'branch'], guidance: 'Only send to Club members who said yes to promos. No more than one text a day.' },
  ];
  const promos: LocalPromo[] = [
    { id: 'PR-21', branchId: 'STB-01', branchName: byId['STB-01'].name, templateId: 'T-SUNRISE', title: 'Sunrise pandesal bundle', headline: 'Mainit pa! 25 pandesal for ₱22.', price: 22, hours: '5:00 to 7:00 AM', startsAt: D(-10), endsAt: D(20), status: 'approved', createdBy: 'Ramon Malvar', createdAt: D(-12) },
    { id: 'PR-24', branchId: 'TAN-02', branchName: byId['TAN-02'].name, templateId: 'T-NOCHE', title: 'Noche Buena bread box', headline: 'Pre-order your Noche Buena bread box.', price: 499, startsAt: D(1), endsAt: D(13), status: 'submitted', createdBy: 'Ramon Malvar', createdAt: D(-1) },
    { id: 'PR-25', branchId: 'DAS-04', branchName: byId['DAS-04'].name, templateId: 'T-SUNRISE', title: 'Sunrise pandesal bundle', headline: 'Mainit pa! 25 pandesal for ₱18.', price: 18, hours: '5:00 to 8:00 AM', startsAt: D(2), endsAt: D(30), status: 'submitted', createdBy: 'Salitran Family Foods', createdAt: D(0, 7) },
  ];
  const leads: Lead[] = [
    { id: 'LD-1', branchId: 'STB-01', name: 'Sto. Tomas Central School PTA', contact: '+63 917 555 0101', kind: 'School or office', status: 'quoted', value: 18500, note: 'Christmas party for 300 pupils, 22 December.', createdAt: D(-6) },
    { id: 'LD-2', branchId: 'STB-01', name: 'Municipal Hall, HR office', contact: 'hr@ststomas.example', kind: 'Corporate order', status: 'new', value: 6000, note: 'Weekly Monday breakfast for 80 staff.', createdAt: D(-1) },
    { id: 'LD-3', branchId: 'STB-01', name: 'Reyes–Cruz wedding', contact: '+63 918 555 0144', kind: 'Event', status: 'contacted', value: 12000, note: 'Ensaymada favours, 150 pieces, 10 January.', createdAt: D(-3) },
    { id: 'LD-4', branchId: 'STB-01', name: 'Batangas Ports catering', contact: '+63 917 555 0177', kind: 'Catering', status: 'won', value: 24000, createdAt: D(-20) },
    { id: 'LD-5', branchId: 'TAN-02', name: 'Tanauan City College', contact: '+63 917 555 0188', kind: 'School or office', status: 'new', value: 9000, createdAt: D(-2) },
  ];

  // ---------------- Onboarding ----------------
  const targetOpening: Record<string, string> = { 'MKT-08': D(38), 'BAC-17': D(16) };
  const onboarding: OnboardingTask[] = [];
  const T = (branchId: string, phase: OnboardingTask['phase'], title: string, detail: string, owner: OnboardingTask['owner'], due: number, needsUpload: boolean, status: OnboardingTask['status'], o: Partial<OnboardingTask> = {}) =>
    onboarding.push({ id: `OB-${branchId}-${onboarding.length + 1}`, branchId, phase, title, detail, owner, dueAt: D(due), needsUpload, status, ...o });
  const plan = (b: string, shift: number, doneUpTo: number) => {
    const s = (i: number): OnboardingTask['status'] => (i <= doneUpTo ? 'done' : 'todo');
    const by = b === 'MKT-08' ? 'Carla Reyes' : 'Ilonggo Hearth OPC';
    let i = 0;
    T(b, 'Agreement', 'Sign the franchise agreement', 'Both parties sign. Upload the notarised copy.', 'franchisee', -60 + shift, true, s(++i), s(i) === 'done' ? { fileName: 'franchise-agreement-signed.pdf', doneAt: D(-58 + shift), doneBy: by } : {});
    T(b, 'Agreement', 'Pay the franchise fee', 'Pay through the bank and upload the deposit slip.', 'franchisee', -55 + shift, true, s(++i), s(i) === 'done' ? { fileName: 'deposit-slip.jpg', doneAt: D(-54 + shift), doneBy: by } : {});
    T(b, 'Site and build', 'HQ approves the store layout', 'HQ design checks the floor plan against the Kiosk standard.', 'hq', -40 + shift, false, s(++i), s(i) === 'done' ? { doneAt: D(-38 + shift), doneBy: 'Jun Villanueva' } : {});
    T(b, 'Site and build', 'Sign the lease', 'Upload the signed lease. It must run at least 3 years.', 'franchisee', -42 + shift, true, s(++i), s(i) === 'done' ? { fileName: 'lease-contract.pdf', doneAt: D(-44 + shift), doneBy: by } : {});
    T(b, 'Site and build', 'Finish the fit-out', 'Contractor finishes counters, signage, power and water. Upload photos of the finished store.', 'franchisee', 10 + shift, true, s(++i));
    T(b, 'Site and build', 'HQ ships the opening equipment', 'Ovens, proofer, display cases and the POS terminal.', 'hq', 14 + shift, false, s(++i));
    T(b, 'Permits', 'Barangay business clearance', 'Upload the clearance from the barangay hall.', 'franchisee', -15 + shift, true, s(++i), s(i) === 'done' ? { fileName: 'barangay-clearance.pdf', doneAt: D(-19 + shift), doneBy: by } : {});
    T(b, 'Permits', "Mayor's and business permit", 'Apply at the Business Permits and Licensing Office. Upload the permit.', 'franchisee', 5 + shift, true, b === 'MKT-08' ? 'submitted' : s(++i), b === 'MKT-08' ? { fileName: 'business-permit-application.pdf' } : {});
    T(b, 'Permits', 'Sanitary permit', 'Needs health certificates for every crew member first.', 'franchisee', 18 + shift, true, s(++i + 1));
    T(b, 'Permits', 'Fire Safety Inspection Certificate', 'Book the BFP inspection once the fit-out is done.', 'franchisee', 22 + shift, true, s(++i + 1));
    T(b, 'Team and training', 'Hire the opening crew', 'At least 2 bakers, 2 counter crew and a supervisor. Add them in the app.', 'franchisee', 12 + shift, false, s(++i + 1));
    T(b, 'Team and training', 'Crew finishes required courses', 'Welcome, Food safety, Pandesal and Counter service, in the Training tab.', 'franchisee', 28 + shift, false, s(++i + 1));
    T(b, 'Team and training', 'Owner finishes “Running a Pidol’s franchise”', 'The management course in the Training tab.', 'franchisee', 25 + shift, false, s(++i + 1));
    T(b, 'Launch', 'Pre-opening QA audit', 'HQ QA visits for a trial bake and a full audit.', 'hq', 33 + shift, false, s(++i + 1));
    T(b, 'Launch', 'Plan the opening day promo', 'Pick a template in Marketing and send it for approval.', 'franchisee', 30 + shift, false, s(++i + 1));
    T(b, 'Launch', 'Grand opening', 'Open the doors.', 'franchisee', 38 + shift, false, 'todo');
  };
  plan('MKT-08', 0, 4);
  plan('BAC-17', -22, 9);

  return {
    supplyItems, stock, supplyOrders, docs, inspections, library, courses, courseDue, team, staffProgress, trainingRecords,
    statements, integrations, announcements, feedback, templates, promos, leads, onboarding, targetOpening,
  };
}
