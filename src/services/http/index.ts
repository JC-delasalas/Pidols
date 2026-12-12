// HTTP implementation of the same Api contract, for the NestJS back end.
// Endpoints are listed in docs/API.md. Switch to it with NEXT_PUBLIC_API_MODE=http.
import { ApiError, type Api } from '../api';
import type { Session, User } from '../types';

const BASE = (process.env.NEXT_PUBLIC_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:4000/api/v1';
const VELXSYRA_AUTHORIZE = (process.env.NEXT_PUBLIC_VELXSYRA_AUTHORIZE_URL as string | undefined) || 'https://auth.velxsyra.com/oauth2/authorize';
const VELXSYRA_CLIENT_ID = (process.env.NEXT_PUBLIC_VELXSYRA_CLIENT_ID as string | undefined) || 'pidols-web';
const SESSION_KEY = 'pidols.session';
const listeners = new Set<() => void>();

function token() {
  try { return (JSON.parse(localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY) || 'null') as Session | null)?.token; } catch { return undefined; }
}

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token() ? { Authorization: 'Bearer ' + token() } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'include',
  });
  if (!res.ok) {
    let msg = res.statusText, field: string | undefined;
    // NestJS error body: { statusCode, message: string | string[], error, field? }
    try {
      const j = await res.json();
      msg = Array.isArray(j.message) ? j.message.join(' ') : j.message || msg;
      field = j.field;
    } catch { /* not JSON */ }
    throw new ApiError(res.status, msg, field);
  }
  if (method !== 'GET') listeners.forEach((l) => l());
  return res.status === 204 ? (undefined as T) : res.json();
}
/**
 * One path segment: ids only (letters, digits, - and _), then encoded. Stops a crafted route param such as
 * "../../hq/onboarding/X/approve" from sending the user's token to an endpoint they never meant to call.
 */
function seg(v: string | number): string {
  const s = String(v);
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(s)) throw new ApiError(400, 'That link isn’t valid.');
  return encodeURIComponent(s);
}
const get = <T>(p: string) => req<T>('GET', p);
const post = <T>(p: string, b?: unknown) => req<T>('POST', p, b ?? {});
const patch = <T>(p: string, b: unknown) => req<T>('PATCH', p, b);
const put = <T>(p: string, b: unknown) => req<T>('PUT', p, b);
const keep = (s: Session, remember = true) => { (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(s)); return s; };

export const httpApi: Api = {
  mode: 'http',
  subscribe(l) { listeners.add(l); return () => listeners.delete(l); },
  auth: {
    // Demo accounts exist only in the mock; the real API must never offer them.
    listDemoAccounts: async () => [] as User[],
    signInWithPassword: (email, password, opts) => post<Session>('/auth/password', { email, password, as: opts?.as }).then((s) => keep(s, opts?.remember !== false)),
    requestOtp: (phone) => post('/auth/otp', { phone }),
    verifyOtp: (phone, code) => post<Session>('/auth/otp/verify', { phone, code }).then(keep),
    signInAsDemo: async () => { throw new ApiError(404, 'Demo accounts aren’t available here.'); },
    velxsyraAuthorizeUrl(state, codeChallenge) {
      const q = new URLSearchParams({ response_type: 'code', client_id: VELXSYRA_CLIENT_ID, redirect_uri: location.origin + '/auth/velxsyra/callback', scope: 'openid profile email', state, code_challenge: codeChallenge, code_challenge_method: 'S256' });
      return VELXSYRA_AUTHORIZE + '?' + q.toString();
    },
    velxsyraIdentities: async () => [],
    velxsyraIssueCode: async () => { throw new ApiError(501, 'Handled by Velxsyra in production.'); },
    exchangeVelxsyraCode: (code, codeVerifier) => post<Session>('/auth/velxsyra/token', { code, codeVerifier, redirectUri: location.origin + '/auth/velxsyra/callback' }).then(keep),
    currentSession: () => get<Session>('/auth/session').catch(() => null),
    signOut: async () => { await post('/auth/signout').catch(() => undefined); localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY); listeners.forEach((l) => l()); },
  },
  catalog: {
    products: () => get('/products'),
    branches: () => get('/branches'),
    searchBranches: (q) => get('/branches?q=' + encodeURIComponent(q)),
    plans: () => get('/plans'),
  },
  club: {
    membership: () => get('/me/membership'),
    changePlan: (planId, billing) => put('/me/membership', { planId, billing }),
    skipNextBox: () => post('/me/membership/skip'),
    setPlanStatus: (status) => patch('/me/membership', { status }),
    updateNotifications: (n) => patch('/me/membership/notify', n),
    getCart: () => get('/me/cart'),
    saveCart: (cart) => put('/me/cart', cart),
    placeOrder: (input) => post('/me/orders', input),
    myOrders: () => get('/me/orders'),
    order: (id) => get('/me/orders/' + encodeURIComponent(id)),
    promos: () => get('/promos'),
    vouchers: () => get('/me/vouchers'),
    claimVoucher: (id) => post(`/me/vouchers/${seg(id)}/claim`),
    rewards: () => get('/rewards'),
    redeemReward: (id) => post(`/me/rewards/${seg(id)}/redeem`),
    loyalty: () => get('/me/loyalty'),
    freshBatches: (b) => get(`/branches/${seg(b)}/fresh`),
    toggleFavourite: (pid) => post(`/me/favourites/${seg(pid)}/toggle`),
    reorder: (id) => post(`/me/orders/${seg(id)}/reorder`),
  },
  partner: {
    clock: () => get<{ now: string }>('/time').then((r) => r.now),
    today: (b) => get(`/branches/${seg(b)}/today`),
    clubOrders: (b) => get(`/branches/${seg(b)}/club-orders`),
    setOrderStatus: (id, status) => patch(`/orders/${seg(id)}`, { status }),
    ovens: (b) => get(`/branches/${seg(b)}/ovens`),
    batches: (b) => get(`/branches/${seg(b)}/batches`),
    updateBatch: (id, p) => patch(`/batches/${seg(id)}`, p),
    shelf: (b) => get(`/branches/${seg(b)}/shelf`),
    wastage: (b) => get(`/branches/${seg(b)}/wastage`),
    logWastage: (e) => post(`/branches/${seg(e.branchId)}/wastage`, e),
  },
  hq: {
    overview: () => get('/hq/overview'),
    applications: () => get('/hq/applications'),
    decideSite: (id, decision, note) => post(`/hq/applications/${seg(id)}/site-decision`, { decision, note }),
    audit: () => get('/hq/audit'),
    users: () => get('/hq/users'),
    setUserRole: (id, role) => patch(`/hq/users/${seg(id)}`, { role }),
    setUserActive: (id, active) => patch(`/hq/users/${seg(id)}`, { active }),
  },
  franchise: {
    apply: (input) => post('/franchise/applications', input),
  },
  supply: {
    catalog: () => get('/supplies'),
    inventory: (b) => get(`/branches/${seg(b)}/inventory`),
    updateCount: (b, itemId, onHand) => put(`/branches/${seg(b)}/inventory/${seg(itemId)}`, { onHand }),
    orders: (b) => get(`/branches/${seg(b)}/supply-orders`),
    placeOrder: (b, lines, note) => post(`/branches/${seg(b)}/supply-orders`, { lines, note }),
    receive: (id) => post(`/supply-orders/${seg(id)}/receive`),
    allOrders: () => get('/hq/supply-orders'),
    advance: (id, status, note) => patch(`/hq/supply-orders/${seg(id)}`, { status, note }),
    lowStock: () => get('/hq/low-stock'),
  },
  compliance: {
    documents: (b) => get(`/branches/${seg(b)}/documents`),
    upload: (id, input) => post(`/documents/${seg(id)}/upload`, input),
    inspections: (b) => get(`/branches/${seg(b)}/inspections`),
    resolveFinding: (id, fid, resolution) => post(`/inspections/${seg(id)}/findings/${seg(fid)}/resolve`, { resolution }),
    network: () => get('/hq/compliance'),
    allDocuments: () => get('/hq/documents'),
    allInspections: () => get('/hq/inspections'),
    review: (id, decision, note) => post(`/hq/documents/${seg(id)}/review`, { decision, note }),
    logInspection: (input) => post('/hq/inspections', input),
  },
  library: {
    docs: () => get('/library'),
    doc: (id) => get(`/library/${seg(id)}`),
    acknowledge: (id) => post(`/library/${seg(id)}/acknowledge`),
    publish: (id, input) => post(`/hq/library/${seg(id)}/versions`, input),
  },
  training: {
    courses: () => get('/training/courses'),
    course: (id) => get(`/training/courses/${seg(id)}`),
    completeModule: (id, moduleId) => post(`/training/courses/${seg(id)}/modules/${seg(moduleId)}/complete`),
    submitQuiz: (id, answers) => post(`/training/courses/${seg(id)}/quiz`, { answers }),
    team: (b) => get(`/branches/${seg(b)}/training`),
    network: () => get('/hq/training'),
    remind: (b) => post(`/hq/training/${seg(b)}/remind`),
  },
  finance: {
    statements: (b) => get(`/branches/${seg(b)}/statements`),
    recordPayment: (id, input) => post(`/statements/${seg(id)}/payments`, input),
    units: (ids) => get('/units?branches=' + ids.map(encodeURIComponent).join(',')),
    integrations: (b) => get(`/branches/${seg(b)}/integrations`),
    setIntegration: (b, id, connect) => patch(`/branches/${seg(b)}/integrations/${seg(id)}`, { connect }),
    syncIntegration: (b, id) => post(`/branches/${seg(b)}/integrations/${seg(id)}/sync`),
    allStatements: () => get('/hq/statements'),
    networkUnits: () => get('/hq/units'),
    remind: (id) => post(`/hq/statements/${seg(id)}/remind`),
  },
  comms: {
    announcements: () => get('/announcements'),
    markRead: (id) => post(`/announcements/${seg(id)}/read`),
    acknowledge: (id) => post(`/announcements/${seg(id)}/acknowledge`),
    vote: (id, option) => post(`/announcements/${seg(id)}/vote`, { option }),
    myFeedback: () => get('/me/feedback'),
    sendFeedback: (input) => post('/feedback', input),
    post: (input) => post('/hq/announcements', input),
    allFeedback: () => get('/hq/feedback'),
    reply: (id, reply) => post(`/hq/feedback/${seg(id)}/reply`, { reply }),
  },
  marketing: {
    templates: () => get('/marketing/templates'),
    promos: (b) => get(`/branches/${seg(b)}/promos`),
    createPromo: (input) => post(`/branches/${seg(input.branchId)}/promos`, input),
    leads: (b) => get(`/branches/${seg(b)}/leads`),
    addLead: (input) => post(`/branches/${seg(input.branchId)}/leads`, input),
    setLeadStatus: (id, status) => patch(`/leads/${seg(id)}`, { status }),
    customers: (b) => get(`/branches/${seg(b)}/customers`),
    allPromos: () => get('/hq/promos'),
    decidePromo: (id, decision, note) => post(`/hq/promos/${seg(id)}/decision`, { decision, note }),
  },
  onboarding: {
    tasks: (b) => get(`/branches/${seg(b)}/onboarding`),
    submit: (id, fileName) => post(`/onboarding/${seg(id)}/submit`, { fileName }),
    summaries: () => get('/hq/onboarding'),
    approve: (id) => post(`/hq/onboarding/${seg(id)}/approve`),
  },
};
