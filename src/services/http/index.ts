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
const get = <T>(p: string) => req<T>('GET', p);
const post = <T>(p: string, b?: unknown) => req<T>('POST', p, b ?? {});
const patch = <T>(p: string, b: unknown) => req<T>('PATCH', p, b);
const put = <T>(p: string, b: unknown) => req<T>('PUT', p, b);
const keep = (s: Session, remember = true) => { (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(s)); return s; };

export const httpApi: Api = {
  mode: 'http',
  subscribe(l) { listeners.add(l); return () => listeners.delete(l); },
  auth: {
    listDemoAccounts: () => get<User[]>('/auth/demo-accounts').catch(() => [] as User[]),
    signInWithPassword: (email, password, opts) => post<Session>('/auth/password', { email, password, as: opts?.as }).then((s) => keep(s, opts?.remember !== false)),
    requestOtp: (phone) => post('/auth/otp', { phone }),
    verifyOtp: (phone, code) => post<Session>('/auth/otp/verify', { phone, code }).then(keep),
    signInAsDemo: (userId) => post<Session>('/auth/demo', { userId }).then(keep),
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
    claimVoucher: (id) => post(`/me/vouchers/${id}/claim`),
    rewards: () => get('/rewards'),
    redeemReward: (id) => post(`/me/rewards/${id}/redeem`),
    loyalty: () => get('/me/loyalty'),
    freshBatches: (b) => get(`/branches/${b}/fresh`),
    toggleFavourite: (pid) => post(`/me/favourites/${pid}/toggle`),
    reorder: (id) => post(`/me/orders/${id}/reorder`),
  },
  partner: {
    clock: () => get<{ now: string }>('/time').then((r) => r.now),
    today: (b) => get(`/branches/${b}/today`),
    clubOrders: (b) => get(`/branches/${b}/club-orders`),
    setOrderStatus: (id, status) => patch(`/orders/${id}`, { status }),
    ovens: (b) => get(`/branches/${b}/ovens`),
    batches: (b) => get(`/branches/${b}/batches`),
    updateBatch: (id, p) => patch(`/batches/${id}`, p),
    shelf: (b) => get(`/branches/${b}/shelf`),
    wastage: (b) => get(`/branches/${b}/wastage`),
    logWastage: (e) => post(`/branches/${e.branchId}/wastage`, e),
  },
  hq: {
    overview: () => get('/hq/overview'),
    applications: () => get('/hq/applications'),
    decideSite: (id, decision, note) => post(`/hq/applications/${id}/site-decision`, { decision, note }),
    audit: () => get('/hq/audit'),
    users: () => get('/hq/users'),
    setUserRole: (id, role) => patch(`/hq/users/${id}`, { role }),
    setUserActive: (id, active) => patch(`/hq/users/${id}`, { active }),
  },
  franchise: {
    apply: (input) => post('/franchise/applications', input),
  },
  supply: {
    catalog: () => get('/supplies'),
    inventory: (b) => get(`/branches/${b}/inventory`),
    updateCount: (b, itemId, onHand) => put(`/branches/${b}/inventory/${itemId}`, { onHand }),
    orders: (b) => get(`/branches/${b}/supply-orders`),
    placeOrder: (b, lines, note) => post(`/branches/${b}/supply-orders`, { lines, note }),
    receive: (id) => post(`/supply-orders/${id}/receive`),
    allOrders: () => get('/hq/supply-orders'),
    advance: (id, status, note) => patch(`/hq/supply-orders/${id}`, { status, note }),
    lowStock: () => get('/hq/low-stock'),
  },
  compliance: {
    documents: (b) => get(`/branches/${b}/documents`),
    upload: (id, input) => post(`/documents/${id}/upload`, input),
    inspections: (b) => get(`/branches/${b}/inspections`),
    resolveFinding: (id, fid, resolution) => post(`/inspections/${id}/findings/${fid}/resolve`, { resolution }),
    network: () => get('/hq/compliance'),
    allDocuments: () => get('/hq/documents'),
    allInspections: () => get('/hq/inspections'),
    review: (id, decision, note) => post(`/hq/documents/${id}/review`, { decision, note }),
    logInspection: (input) => post('/hq/inspections', input),
  },
  library: {
    docs: () => get('/library'),
    doc: (id) => get(`/library/${id}`),
    acknowledge: (id) => post(`/library/${id}/acknowledge`),
    publish: (id, input) => post(`/hq/library/${id}/versions`, input),
  },
  training: {
    courses: () => get('/training/courses'),
    course: (id) => get(`/training/courses/${id}`),
    completeModule: (id, moduleId) => post(`/training/courses/${id}/modules/${moduleId}/complete`),
    submitQuiz: (id, answers) => post(`/training/courses/${id}/quiz`, { answers }),
    team: (b) => get(`/branches/${b}/training`),
    network: () => get('/hq/training'),
    remind: (b) => post(`/hq/training/${b}/remind`),
  },
  finance: {
    statements: (b) => get(`/branches/${b}/statements`),
    recordPayment: (id, input) => post(`/statements/${id}/payments`, input),
    units: (ids) => get('/units?branches=' + ids.map(encodeURIComponent).join(',')),
    integrations: (b) => get(`/branches/${b}/integrations`),
    setIntegration: (b, id, connect) => patch(`/branches/${b}/integrations/${id}`, { connect }),
    syncIntegration: (b, id) => post(`/branches/${b}/integrations/${id}/sync`),
    allStatements: () => get('/hq/statements'),
    networkUnits: () => get('/hq/units'),
    remind: (id) => post(`/hq/statements/${id}/remind`),
  },
  comms: {
    announcements: () => get('/announcements'),
    markRead: (id) => post(`/announcements/${id}/read`),
    acknowledge: (id) => post(`/announcements/${id}/acknowledge`),
    vote: (id, option) => post(`/announcements/${id}/vote`, { option }),
    myFeedback: () => get('/me/feedback'),
    sendFeedback: (input) => post('/feedback', input),
    post: (input) => post('/hq/announcements', input),
    allFeedback: () => get('/hq/feedback'),
    reply: (id, reply) => post(`/hq/feedback/${id}/reply`, { reply }),
  },
  marketing: {
    templates: () => get('/marketing/templates'),
    promos: (b) => get(`/branches/${b}/promos`),
    createPromo: (input) => post(`/branches/${input.branchId}/promos`, input),
    leads: (b) => get(`/branches/${b}/leads`),
    addLead: (input) => post(`/branches/${input.branchId}/leads`, input),
    setLeadStatus: (id, status) => patch(`/leads/${id}`, { status }),
    customers: (b) => get(`/branches/${b}/customers`),
    allPromos: () => get('/hq/promos'),
    decidePromo: (id, decision, note) => post(`/hq/promos/${id}/decision`, { decision, note }),
  },
  onboarding: {
    tasks: (b) => get(`/branches/${b}/onboarding`),
    submit: (id, fileName) => post(`/onboarding/${id}/submit`, { fileName }),
    summaries: () => get('/hq/onboarding'),
    approve: (id) => post(`/hq/onboarding/${id}/approve`),
  },
};
