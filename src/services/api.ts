// The contract between the UI and the back end.
// The UI only ever talks to an `Api`. Today it is the in-browser mock (services/mock);
// set VITE_API_MODE=http and VITE_API_BASE_URL to use the HTTP client (services/http) instead.
import type {
  AuditEntry, Batch, Branch, BranchToday, Cart, FranchiseApplication, HqOverview, Membership,
  Order, OrderStatus, Oven, PaymentMethod, PlanDef, Product, Role, Session, ShelfItem, User,
  VelxsyraIdentity, WastageEntry, Promo, Voucher, RewardItem, Loyalty, FreshBatch,
  Announcement, BranchCompliance, BranchCustomers, CampaignTemplate, ComplianceDoc, CourseWithProgress, FeeStatement,
  Feedback, Inspection, Integration, InventoryLine, Lead, LibraryDoc, LocalPromo, NetworkTraining, OnboardingSummary,
  OnboardingTask, SupplyItem, SupplyOrder, TeamTraining, TrainingRecord, UnitKpi, FindingSeverity,
} from './types';

export interface AuthApi {
  /** Demo accounts shown on the sign-in page (mock only; the real API may return an empty list). */
  listDemoAccounts(): Promise<User[]>;
  /** `as` is the role tab the person picked; `remember: false` keeps the session for this tab only. */
  signInWithPassword(email: string, password: string, opts?: { as?: 'franchisee' | 'branch' | 'hq'; remember?: boolean }): Promise<Session>;
  requestOtp(phone: string): Promise<{ sentTo: string; demoCode?: string }>;
  verifyOtp(phone: string, code: string): Promise<Session>;
  signInAsDemo(userId: string): Promise<Session>;
  /** Build the URL that starts the "Login with Velxsyra" OAuth 2.0 + PKCE flow. */
  velxsyraAuthorizeUrl(state: string, codeChallenge: string): string;
  /** Mock identity provider only: the identities offered on the consent screen. */
  velxsyraIdentities(): Promise<VelxsyraIdentity[]>;
  /** Mock identity provider only: issues an authorization code for an identity. */
  velxsyraIssueCode(sub: string, codeChallenge: string): Promise<string>;
  exchangeVelxsyraCode(code: string, codeVerifier: string): Promise<Session>;
  currentSession(): Promise<Session | null>;
  signOut(): Promise<void>;
}

export interface CatalogApi {
  products(): Promise<Product[]>;
  branches(): Promise<Branch[]>;
  searchBranches(query: string): Promise<Branch[]>;
  plans(): Promise<PlanDef[]>;
}

export interface ClubApi {
  membership(): Promise<Membership>;
  changePlan(planId: PlanDef['id'], billing: Membership['billing']): Promise<Membership>;
  skipNextBox(): Promise<Membership>;
  setPlanStatus(status: Membership['status']): Promise<Membership>;
  updateNotifications(n: Partial<Membership['notify']>): Promise<Membership>;
  getCart(): Promise<Cart>;
  saveCart(cart: Cart): Promise<Cart>;
  placeOrder(input: { usePoints: boolean; method: PaymentMethod }): Promise<Order>;
  myOrders(): Promise<Order[]>;
  order(id: string): Promise<Order | null>;
  /** Home banners: drops, bundles and seasonal boxes. */
  promos(): Promise<Promo[]>;
  /** Vouchers: deals you can claim, plus the ones you've claimed or redeemed. */
  vouchers(): Promise<Voucher[]>;
  claimVoucher(id: string): Promise<Voucher>;
  /** Rewards catalogue: free items for points. */
  rewards(): Promise<RewardItem[]>;
  redeemReward(id: string): Promise<Voucher>;
  loyalty(): Promise<Loyalty>;
  /** What comes out of the oven next at a branch ("Mainit pa" times). */
  freshBatches(branchId: string): Promise<FreshBatch[]>;
  toggleFavourite(productId: string): Promise<Membership>;
  /** Put a past order's items back in the bag. */
  reorder(orderId: string): Promise<Cart>;
}

export interface PartnerApi {
  today(branchId: string): Promise<BranchToday>;
  clubOrders(branchId: string): Promise<Order[]>;
  setOrderStatus(orderId: string, status: OrderStatus): Promise<Order>;
  ovens(branchId: string): Promise<Oven[]>;
  batches(branchId: string): Promise<Batch[]>;
  updateBatch(batchId: string, patch: Partial<Batch>): Promise<Batch>;
  shelf(branchId: string): Promise<ShelfItem[]>;
  logWastage(entry: Omit<WastageEntry, 'id' | 'at' | 'by' | 'value'>): Promise<WastageEntry>;
  wastage(branchId: string): Promise<WastageEntry[]>;
  /** Fixed "now" for the demo bake day so schedules line up; the real API returns server time. */
  clock(): Promise<string>;
}

export interface HqApi {
  overview(): Promise<HqOverview>;
  applications(): Promise<FranchiseApplication[]>;
  decideSite(appId: string, decision: 'approved' | 'changes_requested', note?: string): Promise<FranchiseApplication>;
  audit(): Promise<AuditEntry[]>;
  users(): Promise<User[]>;
  setUserRole(userId: string, role: Role): Promise<User>;
  setUserActive(userId: string, active: boolean): Promise<User>;
}

/** Inventory levels and ordering from the commissary. */
export interface SupplyApi {
  catalog(): Promise<SupplyItem[]>;
  inventory(branchId: string): Promise<InventoryLine[]>;
  /** Record a stock count (order units on hand). Needs branch:operate. */
  updateCount(branchId: string, itemId: string, onHand: number): Promise<InventoryLine>;
  orders(branchId: string): Promise<SupplyOrder[]>;
  placeOrder(branchId: string, lines: { itemId: string; qty: number }[], note?: string): Promise<SupplyOrder>;
  /** Branch confirms a dispatched order arrived; adds it to stock. */
  receive(orderId: string): Promise<SupplyOrder>;
  /** HQ: every branch's orders. */
  allOrders(): Promise<SupplyOrder[]>;
  /** HQ (hq:approve): approve, dispatch or reject an order. */
  advance(orderId: string, status: 'approved' | 'dispatched' | 'rejected', note?: string): Promise<SupplyOrder>;
  /** HQ: branches with core items at or below their reorder point. */
  lowStock(): Promise<{ branchId: string; name: string; items: { name: string; onHand: number; reorderPoint: number; status: 'low' | 'out' }[] }[]>;
}

/** Permits, certificates, contracts and inspections. */
export interface ComplianceApi {
  documents(branchId: string): Promise<ComplianceDoc[]>;
  /** Upload a file for a document; it goes to HQ for review. */
  upload(docId: string, input: { fileName: string; number?: string; issuedAt?: string; expiresAt?: string }): Promise<ComplianceDoc>;
  inspections(branchId: string): Promise<Inspection[]>;
  resolveFinding(inspectionId: string, findingId: string, resolution: string): Promise<Inspection>;
  /** HQ */
  network(): Promise<BranchCompliance[]>;
  allDocuments(): Promise<ComplianceDoc[]>;
  allInspections(): Promise<Inspection[]>;
  review(docId: string, decision: 'approved' | 'rejected', note?: string): Promise<ComplianceDoc>;
  logInspection(input: { branchId: string; type: Inspection['type']; score: number; findings: { text: string; severity: FindingSeverity; dueAt: string }[] }): Promise<Inspection>;
}

/** SOPs, operations manuals, recipes and brand assets. */
export interface LibraryApi {
  docs(): Promise<LibraryDoc[]>;
  doc(id: string): Promise<LibraryDoc | null>;
  acknowledge(id: string): Promise<LibraryDoc>;
  /** HQ (hq:approve): publish a new version; everyone has to acknowledge again if required. */
  publish(id: string, input: { version: string; changeNote: string; mustAcknowledge: boolean }): Promise<LibraryDoc>;
}

/** Learning management: courses, progress and team completion. */
export interface TrainingApi {
  courses(): Promise<CourseWithProgress[]>;
  course(id: string): Promise<CourseWithProgress | null>;
  completeModule(courseId: string, moduleId: string): Promise<TrainingRecord>;
  submitQuiz(courseId: string, answers: number[]): Promise<{ score: number; passed: boolean; record: TrainingRecord }>;
  team(branchId: string): Promise<TeamTraining>;
  /** HQ */
  network(): Promise<NetworkTraining[]>;
  remind(branchId: string): Promise<void>;
}

/** Royalties, fees, unit KPIs and POS / accounting connections. Branch calls need branch:finance. */
export interface FinanceApi {
  statements(branchId: string): Promise<FeeStatement[]>;
  /** Record a remittance made through the bank or e-wallet. */
  recordPayment(statementId: string, input: { method: string; reference: string }): Promise<FeeStatement>;
  units(branchIds: string[]): Promise<UnitKpi[]>;
  integrations(branchId: string): Promise<Integration[]>;
  setIntegration(branchId: string, integrationId: string, connect: boolean): Promise<Integration>;
  syncIntegration(branchId: string, integrationId: string): Promise<Integration>;
  /** HQ */
  allStatements(): Promise<FeeStatement[]>;
  networkUnits(): Promise<UnitKpi[]>;
  remind(statementId: string): Promise<FeeStatement>;
}

/** Announcements, polls and two-way feedback. */
export interface CommsApi {
  announcements(): Promise<Announcement[]>;
  markRead(id: string): Promise<Announcement>;
  acknowledge(id: string): Promise<Announcement>;
  vote(id: string, option: number): Promise<Announcement>;
  myFeedback(): Promise<Feedback[]>;
  sendFeedback(input: { branchId: string; topic: Feedback['topic']; message: string }): Promise<Feedback>;
  /** HQ */
  post(input: { title: string; body: string; category: Announcement['category']; audience: Announcement['audience']; requireAck: boolean; pinned: boolean; poll?: { question: string; options: string[] } }): Promise<Announcement>;
  allFeedback(): Promise<Feedback[]>;
  reply(id: string, reply: string): Promise<Feedback>;
}

/** Co-branded campaigns, local promos and local customer / lead tracking. */
export interface MarketingApi {
  templates(): Promise<CampaignTemplate[]>;
  promos(branchId: string): Promise<LocalPromo[]>;
  createPromo(input: { branchId: string; templateId: string; headline: string; price?: number; hours?: string; startsAt: string; endsAt: string }): Promise<LocalPromo>;
  leads(branchId: string): Promise<Lead[]>;
  addLead(input: Omit<Lead, 'id' | 'createdAt' | 'status'>): Promise<Lead>;
  setLeadStatus(id: string, status: Lead['status']): Promise<Lead>;
  customers(branchId: string): Promise<BranchCustomers>;
  /** HQ */
  allPromos(): Promise<LocalPromo[]>;
  decidePromo(id: string, decision: 'approved' | 'changes_requested', note?: string): Promise<LocalPromo>;
}

/** Opening checklist for pre-opening branches. */
export interface OnboardingApi {
  tasks(branchId: string): Promise<OnboardingTask[]>;
  /** Franchisee marks a task done, or submits its file for HQ approval. */
  submit(taskId: string, fileName?: string): Promise<OnboardingTask>;
  /** HQ */
  summaries(): Promise<OnboardingSummary[]>;
  approve(taskId: string): Promise<OnboardingTask>;
}

export interface FranchiseApi {
  apply(input: Omit<FranchiseApplication, 'id' | 'stage' | 'createdAt' | 'history' | 'siteStatus'>): Promise<FranchiseApplication>;
}

export interface Api {
  mode: 'mock' | 'http';
  auth: AuthApi;
  catalog: CatalogApi;
  club: ClubApi;
  partner: PartnerApi;
  hq: HqApi;
  franchise: FranchiseApi;
  supply: SupplyApi;
  compliance: ComplianceApi;
  library: LibraryApi;
  training: TrainingApi;
  finance: FinanceApi;
  comms: CommsApi;
  marketing: MarketingApi;
  onboarding: OnboardingApi;
  /** Mock only: restore the seeded demo data. */
  resetDemo?(): Promise<void>;
  /** Fires after any write so screens can refresh. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
}

export class ApiError extends Error {
  constructor(public status: number, message: string, public field?: string) {
    super(message);
  }
}
