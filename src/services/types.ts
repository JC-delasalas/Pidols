// Domain types shared by the UI and every API implementation (mock today, HTTP later).

export type Role =
  | 'customer'
  | 'branch_staff'
  | 'franchisee'
  | 'hq_viewer'
  | 'hq_manager'
  | 'hq_admin';

export type Permission =
  | 'club:use'
  | 'branch:view'
  | 'branch:operate'
  | 'branch:finance'
  | 'hq:view'
  | 'hq:approve'
  | 'hq:admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  title: string; // job title shown in the UI, e.g. "Head baker"
  branchIds: string[]; // branches the user works at or owns ("*" = all)
  homeBranchId?: string; // customers: their usual branch
  memberSince?: string; // ISO date
  active: boolean;
}

export interface Session {
  token: string;
  user: User;
  provider: 'password' | 'otp' | 'velxsyra' | 'demo';
  issuedAt: string;
  expiresAt: string;
}

/** Menu sections, in the order of the Pidol's menu. */
export type MenuSection = 'piece' | 'pack' | 'share' | 'boxes' | 'jars' | 'coffee';
export interface ProductVariant { id: string; label: string; price: number }
export interface Product {
  id: string;
  name: string;
  unit: string;
  price: number; // pesos; with variants, the lowest variant price
  image: string; // base path without size/extension: `${image}-640.webp` and `${image}.webp`
  alt?: string;
  category: 'breads' | 'pastries' | 'cakes';
  section: MenuSection;
  clubOnly?: boolean;
  description: string;
  samplePrice?: boolean; // price is a placeholder until Pidol's sets it
  variants?: ProductVariant[]; // flavours or sizes; the cart key is `${productId}:${variantId}`
  tags?: ('bestseller' | 'new' | 'club')[];
}

export interface Branch {
  id: string;
  name: string;
  region: string;
  area: string;
  franchisee: string;
  type: string;
  status: 'open' | 'pre-opening' | 'suspended';
  sales: number;
  sellThrough: number | null;
  wastage: number | null;
  audit: number | null;
  address?: string;
  phone?: string;
}

export type FulfilmentMode = 'pickup' | 'delivery';
export type PaymentMethod = 'gcash' | 'maya' | 'card' | 'cash';
export type OrderStatus = 'placed' | 'confirmed' | 'baking' | 'ready' | 'picked_up' | 'cancelled';

export interface OrderLine {
  productId: string;
  /** Bag key, `${productId}:${variantId}` when a flavour or size was chosen, so "Order again" keeps it. */
  key?: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  plan?: string;
  branchId: string;
  mode: FulfilmentMode;
  slotDate: string; // ISO date (yyyy-mm-dd)
  slotTime: string; // "7:00 AM"
  /** Delivery address (delivery orders only). */
  address?: string;
  lines: OrderLine[];
  extras?: string; // free text lines like "Premium Bread Box × 2"
  subtotal: number;
  pointsUsed: number;
  discount: number;
  total: number;
  method: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  pointsEarned: number;
}

export interface Cart {
  mode: FulfilmentMode;
  branchId: string;
  slotTime: string;
  /** Keyed by product id, or `${productId}:${variantId}` for a flavour or size. */
  qty: Record<string, number>;
  /** A voucher from Rewards to use on this order. */
  voucherId?: string;
  /** Delivery address, required when mode is delivery. */
  address?: string;
}

export interface PlanDef {
  id: 'classic' | 'gold' | 'family';
  name: string;
  boxes: string;
  perks: string;
  chip: string;
  monthly: number;
  quarterly: number;
}

export interface Membership {
  userId: string;
  planId: PlanDef['id'];
  billing: 'month' | 'quarter';
  status: 'active' | 'paused' | 'cancelled';
  boxesThisMonth: number;
  boxesPerMonth: number;
  nextBox: string; // ISO datetime
  skippedNext: boolean;
  points: number;
  orders: number;
  notify: { freshBatch: boolean; exclusive: boolean; promos: boolean };
  favourites?: string[]; // product ids
}

/* ---------- Bread Club: promos, vouchers, rewards and Suki tiers ---------- */
export interface Promo {
  id: string;
  label: string; // small line above the title, e.g. "Club exclusive"
  title: string;
  body: string;
  image: string; // /img/menu/<name> base path
  alt: string;
  tone: 'ube' | 'oven' | 'butter' | 'red';
  cta: { label: string; href?: string; productId?: string; dealId?: string };
  endsAt?: string;
}
export interface Voucher {
  id: string;
  title: string; // "₱50 off"
  detail: string; // "On orders of ₱300 or more"
  kind: 'amount' | 'percent' | 'free-item';
  value: number; // pesos off, percent off, or 0 for a free item
  minSpend?: number;
  section?: MenuSection; // percent vouchers that only apply to one section
  productId?: string; // free-item vouchers
  maxOff?: number;
  endsAt: string;
  source: 'deal' | 'reward';
  status: 'available' | 'claimed' | 'used' | 'expired';
}
export interface RewardItem { id: string; productId: string; name: string; points: number; image: string }
export type SukiTier = 'Kapitbahay' | 'Suki' | 'Ka-Pidol';
export interface Loyalty {
  points: number;
  lifetimePoints: number;
  tier: SukiTier;
  nextTier?: SukiTier;
  toNextTier?: number; // lifetime points still needed
  perks: string[];
  rate: string; // "1 point per ₱10, 2 points on weekends"
  history: { id: string; at: string; label: string; points: number }[];
}
export interface FreshBatch { id: string; product: string; productId?: string; outAt: string; branchName: string }

export interface Oven { id: string; name: string; meta: string }

export interface Batch {
  id: string;
  oven: string;
  product: string;
  qty: number;
  actual?: number;
  unit: string;
  proofStart: string;
  bakeStart: string;
  bakeEnd: string;
  status?: 'planned' | 'proofing' | 'baking' | 'ready' | 'done';
}

export interface ShelfItem {
  id: string;
  name: string;
  onShelf: number;
  unit: string;
  unitCost: number;
  bakedAt: string;
  windowMins: number;
  state: 'fresh' | 'aging' | 'day-old' | 'sold-out';
}

export interface WastageEntry {
  id: string;
  branchId: string;
  productId: string;
  qty: number;
  reason: string;
  note?: string;
  value: number;
  at: string;
  by: string;
}

export interface BranchToday {
  branch: Branch;
  sales: number;
  salesVsLastWeek: number;
  wastageValue: number;
  wastageDelta: number;
  toPack: number;
  royalty: { month: string; due: string; amount: number; status: 'due' | 'paid' | 'overdue' } | null;
}

export type PipelineStage = 'inquiry' | 'discovery' | 'site' | 'agreement' | 'opening';

export interface FranchiseApplication {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  packageId: 'counter' | 'store' | 'depot';
  city: string;
  site: 'own' | 'lease' | 'looking';
  stage: PipelineStage;
  siteStatus?: 'waiting' | 'approved' | 'changes_requested';
  createdAt: string;
  history: { label: string; actor?: string; at: string }[];
}

export interface AuditEntry { id: string; at: string; actor: string; action: string; target: string }

export interface HqOverview {
  branches: Branch[];
  regions: string[];
  monthly: { labels: string[]; thisYear: (number | null)[]; lastYear: number[] };
  funnel: { stage: PipelineStage; label: string; n: number }[];
  newThisMonth: Record<'counter' | 'store' | 'depot', number>;
  clubMembers: number;
  drop: { name: string; preorders: number; onTime: number; busiest: string };
}

export interface VelxsyraIdentity {
  sub: string;
  name: string;
  email: string;
  picture?: string;
  linkedUserId: string;
}

/* ======================================================================================
 * Franchise management: supplies, compliance, library, training, finance, comms,
 * marketing and onboarding. Shared by the partner app (franchisees and branch teams)
 * and the HQ portal.
 * ==================================================================================== */

// ---------- Inventory and supply chain ----------
export type SupplyCategory = 'dry' | 'dairy' | 'fillings' | 'packaging' | 'cleaning';

/** Something a branch orders from the Pidol's commissary. */
export interface SupplyItem {
  id: string;
  name: string;
  category: SupplyCategory;
  unit: string; // what one order unit is, e.g. "sack (25 kg)"
  price: number; // pesos per order unit
  core: boolean; // a core item a branch must never run out of
  leadDays: number; // days from order to delivery
}

/** A supply item with this branch's stock level. */
export interface InventoryLine extends SupplyItem {
  branchId: string;
  onHand: number; // in order units
  par: number; // the level to restock up to
  reorderPoint: number; // restock when on hand is at or below this
  dailyUse: number; // average order units used per day
  countedAt: string;
  countedBy?: string;
  status: 'ok' | 'low' | 'out';
  suggested: number; // order units needed to get back to par
  daysLeft: number;
}

export type SupplyOrderStatus = 'submitted' | 'approved' | 'dispatched' | 'delivered' | 'rejected';
export interface SupplyOrderLine { itemId: string; name: string; unit: string; qty: number; unitPrice: number }
export interface SupplyOrder {
  id: string;
  branchId: string;
  branchName: string;
  lines: SupplyOrderLine[];
  total: number;
  status: SupplyOrderStatus;
  note?: string;
  createdAt: string;
  createdBy: string;
  eta?: string; // ISO date
  history: { label: string; actor?: string; at: string }[];
}

// ---------- Compliance and documents ----------
export type DocKind = 'permit' | 'certificate' | 'contract' | 'insurance' | 'health';
export type DocStatus = 'valid' | 'expiring' | 'expired' | 'missing' | 'review' | 'rejected';
export interface ComplianceDoc {
  id: string;
  branchId: string;
  kind: DocKind;
  name: string; // "Sanitary permit"
  issuer: string; // "City Health Office"
  holder?: string; // a person, for health certificates
  number?: string;
  issuedAt?: string;
  expiresAt?: string;
  fileName?: string;
  uploadedAt?: string;
  uploadedBy?: string;
  reviewNote?: string;
  required: boolean;
  status: DocStatus; // computed from the dates and review state
}

export type FindingSeverity = 'minor' | 'major' | 'critical';
export interface Finding {
  id: string;
  text: string;
  severity: FindingSeverity;
  status: 'open' | 'resolved';
  dueAt: string;
  resolvedAt?: string;
  resolution?: string;
}
export interface Inspection {
  id: string;
  branchId: string;
  branchName: string;
  date: string;
  type: 'QA audit' | 'Mystery shopper' | 'Sanitary inspection' | 'Fire safety inspection';
  inspector: string;
  score: number; // 0..1
  findings: Finding[];
}

export interface BranchCompliance {
  branchId: string;
  name: string;
  franchisee: string;
  status: Branch['status'];
  auditScore: number | null;
  lastAudit?: string;
  openFindings: number;
  criticalOpen: number;
  expiring: number;
  expired: number;
  missing: number;
  inReview: number;
  flag: 'ok' | 'watch' | 'non-compliant';
}

// ---------- SOPs, manuals and brand assets ----------
export type LibraryCategory = 'Operations' | 'Recipes and specs' | 'Food safety' | 'Brand' | 'Templates' | 'Policies';
export interface LibraryDoc {
  id: string;
  title: string;
  category: LibraryCategory;
  version: string;
  updatedAt: string;
  format: 'Guide' | 'PDF' | 'Template' | 'Image pack';
  size?: string;
  summary: string;
  sections?: { heading: string; body: string }[];
  mustAcknowledge: boolean;
  audience: 'all' | 'franchisee';
  changeNote?: string;
  acknowledged: boolean; // for the signed-in user
  ackRate?: number; // HQ only: share of users who acknowledged
}

// ---------- Training (LMS) ----------
export interface CourseModule { id: string; title: string; minutes: number; body: string }
export interface QuizQuestion { id: string; q: string; options: string[]; answer: number }
export interface Course {
  id: string;
  title: string;
  summary: string;
  category: 'Onboarding' | 'Food safety' | 'Production' | 'Service' | 'Management';
  audience: ('branch_staff' | 'franchisee')[];
  required: boolean;
  minutes: number;
  modules: CourseModule[];
  quiz: QuizQuestion[];
  passMark: number; // 0..1
}
export interface TrainingRecord {
  courseId: string;
  userId: string;
  completedModules: string[];
  status: 'not-started' | 'in-progress' | 'completed';
  score?: number;
  completedAt?: string;
  dueAt?: string;
}
export interface CourseWithProgress extends Course { progress: TrainingRecord }

export interface TeamMember { id: string; name: string; title: string; branchId: string; userId?: string; healthCertExpires?: string }
export interface TeamTraining {
  courses: { id: string; title: string; required: boolean }[];
  people: (TeamMember & { courses: Record<string, 'done' | 'in-progress' | 'due' | 'overdue'> })[];
}
export interface NetworkTraining { branchId: string; name: string; people: number; completion: number; overdue: number }

// ---------- Finance: royalties, fees, unit reporting, integrations ----------
export interface FeeStatement {
  id: string;
  branchId: string;
  branchName: string;
  period: string; // "2026-11"
  periodLabel: string; // "November 2026"
  netSales: number;
  royaltyRate: number;
  royalty: number;
  marketingRate: number;
  marketingFund: number;
  techFee: number;
  total: number;
  issuedAt: string;
  dueAt: string;
  status: 'upcoming' | 'due' | 'overdue' | 'paid';
  salesSource: 'pos' | 'manual';
  paidAt?: string;
  method?: string;
  reference?: string;
  remindedAt?: string;
}

export interface UnitKpi {
  branchId: string;
  name: string;
  type: string;
  sales: number; // this month to date
  salesLastMonth: number;
  transactions: number;
  avgTicket: number;
  cogsPct: number;
  laborPct: number;
  rentPct: number;
  marginPct: number; // store-level margin after royalty and fees
  wastagePct: number | null;
  sellThrough: number | null;
  audit: number | null;
  trend: number[]; // last 12 months net sales
}

export interface Integration {
  id: string;
  kind: 'pos' | 'accounting' | 'payments' | 'bank';
  name: string;
  description: string;
  status: 'connected' | 'not-connected' | 'error';
  lastSync?: string;
  detail?: string;
}

// ---------- Communication ----------
export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: 'Policy' | 'Product' | 'Operations' | 'Marketing' | 'Recognition';
  postedAt: string;
  postedBy: string;
  pinned: boolean;
  requireAck: boolean;
  audience: 'all' | 'franchisee' | 'branch_staff';
  poll?: { question: string; options: string[]; results: number[]; myVote?: number };
  read: boolean; // signed-in user
  acknowledged: boolean; // signed-in user
  readRate?: number; // HQ only
  ackRate?: number; // HQ only
}
export interface Feedback {
  id: string;
  fromName: string;
  branchId: string;
  branchName: string;
  topic: 'Product' | 'Supply' | 'Systems' | 'Marketing' | 'Other';
  message: string;
  at: string;
  status: 'new' | 'seen' | 'replied';
  reply?: string;
  repliedBy?: string;
}

// ---------- Marketing and local CRM ----------
export interface CampaignTemplate {
  id: string;
  title: string;
  channel: 'Poster' | 'Facebook post' | 'Tarpaulin' | 'Flyer' | 'SMS blast';
  image: string;
  headline: string;
  body: string;
  startsAt: string;
  endsAt: string;
  fields: ('price' | 'dates' | 'hours' | 'branch')[];
  guidance: string;
}
export interface LocalPromo {
  id: string;
  branchId: string;
  branchName: string;
  templateId: string;
  title: string;
  headline: string;
  price?: number;
  hours?: string;
  startsAt: string;
  endsAt: string;
  status: 'submitted' | 'approved' | 'changes_requested';
  note?: string;
  createdBy: string;
  createdAt: string;
}
export interface Lead {
  id: string;
  branchId: string;
  name: string;
  contact: string;
  kind: 'Catering' | 'Corporate order' | 'School or office' | 'Event';
  status: 'new' | 'contacted' | 'quoted' | 'won' | 'lost';
  value?: number;
  note?: string;
  createdAt: string;
}
export interface BranchCustomers { members: number; newThisMonth: number; repeatRate: number; topProducts: { name: string; share: number }[] }

// ---------- Onboarding (pre-opening branches) ----------
export interface OnboardingTask {
  id: string;
  branchId: string;
  phase: 'Agreement' | 'Site and build' | 'Permits' | 'Team and training' | 'Launch';
  title: string;
  detail: string;
  owner: 'franchisee' | 'hq';
  dueAt: string;
  needsUpload: boolean;
  status: 'todo' | 'submitted' | 'done';
  fileName?: string;
  doneAt?: string;
  doneBy?: string;
}
export interface OnboardingSummary { branchId: string; name: string; franchisee: string; done: number; total: number; waiting: number; targetOpening: string }
