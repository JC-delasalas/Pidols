// Mock implementations of the franchise-management APIs. Same rules a NestJS server would apply:
// role permissions, branch ownership, and an audit entry for every change.
import { ApiError, type Api } from '../api';
import { checkLength, LIMITS as L } from '@/lib/limits';

const len = (fields: Parameters<typeof checkLength>[0]) => checkLength(fields, (msg, field) => { throw new ApiError(400, msg, field); });
import { can } from '../roles';
import type {
  Announcement, BranchCompliance, ComplianceDoc, CourseWithProgress, DocStatus, FeeStatement, InventoryLine,
  LibraryDoc, Permission, Role, TeamTraining, TrainingRecord, UnitKpi, User,
} from '../types';
import type { DB } from './seed';
import { rng, type StoredAnnouncement, type StoredDoc, type StoredLibraryDoc, type StoredStatement } from './seedFranchise';

export interface MockCtx {
  db(): DB;
  commit(): void;
  need(p: Permission): User;
  needBranch(branchId: string, p: Permission): User;
  me(): User;
  audit(actor: string, action: string, target: string): void;
  wrap<T>(fn: () => T | Promise<T>): Promise<T>;
  id(prefix: string): string;
}

const DAY = 864e5;
const branchName = (db: DB, id: string) => db.branches.find((b) => b.id === id)?.name || id;

// ---------- derived views ----------
function invLine(db: DB, branchId: string, itemId: string): InventoryLine {
  const it = db.supplyItems.find((i) => i.id === itemId)!;
  const s = db.stock[branchId][itemId];
  const status = s.onHand <= 0 ? 'out' : s.onHand <= s.reorderPoint ? 'low' : 'ok';
  return {
    ...it, branchId, ...s, status,
    suggested: status === 'ok' ? 0 : Math.max(0, Math.ceil(s.par - s.onHand)),
    daysLeft: s.dailyUse ? Math.floor(s.onHand / s.dailyUse) : 99,
  };
}

function docStatus(d: StoredDoc, now = Date.now()): DocStatus {
  if (d.review === 'rejected') return 'rejected';
  if (d.review === 'pending') return 'review';
  if (!d.fileName) return 'missing';
  if (d.expiresAt && +new Date(d.expiresAt) < now) return 'expired';
  if (d.expiresAt && +new Date(d.expiresAt) < now + 45 * DAY) return 'expiring';
  return 'valid';
}
const docView = (d: StoredDoc): ComplianceDoc => {
  const { review: _r, ...rest } = d;
  return { ...rest, status: docStatus(d) };
};

function statementView(db: DB, s: StoredStatement): FeeStatement {
  const royaltyRate = .05, marketingRate = .02, techFee = 2500;
  const royalty = Math.round(s.netSales * royaltyRate), marketingFund = Math.round(s.netSales * marketingRate);
  const [y, m] = s.period.split('-').map(Number);
  const status: FeeStatement['status'] = s.paidAt ? 'paid' : +new Date(s.dueAt) < Date.now() ? 'overdue' : +new Date(s.issuedAt) > Date.now() ? 'upcoming' : 'due';
  return {
    ...s, branchName: branchName(db, s.branchId), periodLabel: new Date(y, m - 1, 1).toLocaleString('en-PH', { month: 'long', year: 'numeric' }),
    royaltyRate, royalty, marketingRate, marketingFund, techFee, total: royalty + marketingFund + techFee, status,
  };
}

/** The branch's latest issued statement, so Today and Royalties show the same amount and status. */
export function latestStatement(db: DB, branchId: string): FeeStatement | null {
  const list = db.statements.filter((s) => s.branchId === branchId).map((s) => statementView(db, s)).filter((s) => s.status !== 'upcoming');
  return list.sort((a, b) => b.period.localeCompare(a.period))[0] || null;
}

const SEASON = [1.02, .97, 1.05, 1.0, 1.04, .99, 1.01, 1.03, .98, 1.05, 1.08, 1.0];
function unitKpi(db: DB, branchId: string): UnitKpi {
  const b = db.branches.find((x) => x.id === branchId)!;
  const r = rng('kpi' + b.id);
  const now = new Date();
  const dayOfMonth = now.getDate(), daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  // branch.sales is month-to-date everywhere (HQ overview, reports, partner Today), so this month = b.sales
  // and earlier months are full months scaled from the same run rate.
  const fullMonth = b.sales * daysInMonth / Math.max(1, dayOfMonth);
  const trend = Array.from({ length: 12 }, (_, k) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + k, 1);
    return k === 11 ? b.sales : Math.round(fullMonth * SEASON[d.getMonth()] / SEASON[now.getMonth()] * (.92 + r() * .14));
  });
  const cogsPct = +(.37 + r() * .07 + (b.wastage || 0) * .4).toFixed(3);
  const laborPct = +(.15 + r() * .06).toFixed(3);
  const rentPct = +({ Kiosk: .07, Inline: .1, Standalone: .12 }[b.type as 'Kiosk'] ?? .1 + r() * .02).toFixed(3);
  const transactions = Math.round(trend[11] / (95 + r() * 40));
  return {
    branchId, name: b.name, type: b.type, sales: trend[11], salesLastMonth: trend[10], transactions, avgTicket: transactions ? trend[11] / transactions : 0,
    cogsPct, laborPct, rentPct, marginPct: b.sales ? +(1 - cogsPct - laborPct - rentPct - .07 - (b.wastage || 0)).toFixed(3) : 0,
    wastagePct: b.wastage, sellThrough: b.sellThrough, audit: b.audit, trend,
  };
}

function announcementView(a: StoredAnnouncement, u: User, db: DB, hq: boolean): Announcement {
  const { readBy, ackBy, poll, ...rest } = a;
  const results = poll ? poll.base.map((n, i) => n + Object.values(poll.votes).filter((v) => v === i).length) : undefined;
  const audienceUsers = db.users.filter((x) => x.active && (a.audience === 'all' ? ['branch_staff', 'franchisee'].includes(x.role) : x.role === a.audience));
  const rate = (ids: string[]) => audienceUsers.length ? audienceUsers.filter((x) => ids.includes(x.id)).length / audienceUsers.length : 0;
  return {
    ...rest, read: readBy.includes(u.id), acknowledged: ackBy.includes(u.id),
    poll: poll ? { question: poll.question, options: poll.options, results: results!, myVote: poll.votes[u.id] } : undefined,
    ...(hq ? { readRate: rate(readBy), ackRate: rate(ackBy) } : {}),
  };
}

function canSeeDoc(d: StoredLibraryDoc, u: User): boolean {
  return can(u.role, 'hq:view') || d.audience === 'all' || u.role === 'franchisee';
}

function libraryView(d: StoredLibraryDoc, u: User, db: DB, hq: boolean): LibraryDoc {
  const { ackBy, ...rest } = d;
  const people = db.users.filter((x) => x.active && (d.audience === 'all' ? ['branch_staff', 'franchisee'].includes(x.role) : x.role === 'franchisee'));
  return { ...rest, acknowledged: ackBy.includes(u.id), ...(hq ? { ackRate: people.length ? people.filter((x) => ackBy.includes(x.id)).length / people.length : 0 } : {}) };
}

function courseView(db: DB, courseId: string, u: User): CourseWithProgress {
  const c = db.courses.find((x) => x.id === courseId)!;
  const rec = db.trainingRecords.find((r) => r.courseId === courseId && r.userId === u.id);
  return { ...c, progress: rec ? { ...rec, dueAt: db.courseDue[courseId] } : { courseId, userId: u.id, completedModules: [], status: 'not-started', dueAt: db.courseDue[courseId] } };
}

function personStatus(db: DB, memberId: string, userId: string | undefined, courseId: string): 'done' | 'in-progress' | 'due' | 'overdue' {
  let st: 'done' | 'in-progress' | undefined;
  if (userId) {
    const r = db.trainingRecords.find((x) => x.userId === userId && x.courseId === courseId);
    st = r?.status === 'completed' ? 'done' : r?.status === 'in-progress' ? 'in-progress' : undefined;
  } else st = db.staffProgress[memberId]?.[courseId]?.status;
  if (st === 'done') return 'done';
  if (+new Date(db.courseDue[courseId]) < Date.now()) return 'overdue';
  return st || 'due';
}

function teamTraining(db: DB, branchId: string): TeamTraining {
  const courses = db.courses.filter((c) => c.required);
  const people = db.team.filter((t) => t.branchId === branchId).map((t) => {
    const role: Role = t.title.startsWith('Franchisee') ? 'franchisee' : 'branch_staff';
    const mine = courses.filter((c) => c.audience.includes(role as 'franchisee'));
    return { ...t, courses: Object.fromEntries(mine.map((c) => [c.id, personStatus(db, t.id, t.userId, c.id)])) };
  });
  return { courses: courses.map((c) => ({ id: c.id, title: c.title, required: c.required })), people };
}

function compliance(db: DB, branchId: string): BranchCompliance {
  const b = db.branches.find((x) => x.id === branchId)!;
  const docs = db.docs.filter((d) => d.branchId === branchId).map((d) => docStatus(d));
  const ins = db.inspections.filter((i) => i.branchId === branchId).sort((a, c) => +new Date(c.date) - +new Date(a.date));
  const lastAudit = ins.find((i) => i.type === 'QA audit');
  const open = ins.flatMap((i) => i.findings.filter((f) => f.status === 'open'));
  const criticalOpen = open.filter((f) => f.severity === 'critical').length;
  const expired = docs.filter((s) => s === 'expired').length, missing = docs.filter((s) => s === 'missing').length;
  const pre = b.status === 'pre-opening';
  const flag = criticalOpen || (!pre && (expired || missing > 1)) ? 'non-compliant' : (open.length || docs.includes('expiring') || missing) ? 'watch' : 'ok';
  return {
    branchId, name: b.name, franchisee: b.franchisee, status: b.status, auditScore: lastAudit?.score ?? null, lastAudit: lastAudit?.date,
    openFindings: open.length, criticalOpen, expiring: docs.filter((s) => s === 'expiring').length, expired, missing, inReview: docs.filter((s) => s === 'review').length, flag,
  };
}

export function franchiseApis(ctx: MockCtx): Pick<Api, 'supply' | 'compliance' | 'library' | 'training' | 'finance' | 'comms' | 'marketing' | 'onboarding'> {
  const { wrap, need, needBranch, audit, commit, id } = ctx;
  const db = () => ctx.db();
  const nowIso = () => new Date().toISOString();
  /** Partner or HQ: anyone who works for Pidol's. */
  const staff = () => { const u = ctx.me(); if (!can(u.role, 'branch:view') && !can(u.role, 'hq:view')) throw new ApiError(403, 'Your role can’t see this.'); return u; };
  const isHq = (u: User) => can(u.role, 'hq:view');
  /** Branch read access, or any HQ role (HQ sees every branch). */
  const viewBranch = (branchId: string) => { const u = ctx.me(); return can(u.role, 'hq:view') ? u : needBranch(branchId, 'branch:view'); };

  return {
    // ================= Supplies =================
    supply: {
      catalog: () => wrap(() => { staff(); return db().supplyItems; }),
      inventory: (branchId) => wrap(() => {
        needBranch(branchId, 'branch:view');
        return db().supplyItems.map((i) => invLine(db(), branchId, i.id));
      }),
      updateCount: (branchId, itemId, onHand) => wrap(() => {
        const u = needBranch(branchId, 'branch:operate');
        if (!Number.isFinite(onHand) || onHand < 0) throw new ApiError(400, 'Enter a count of 0 or more.', 'onHand');
        const s = db().stock[branchId]?.[itemId];
        if (!s) throw new ApiError(404, 'Item not found.');
        s.onHand = onHand; s.countedAt = nowIso(); s.countedBy = u.name;
        audit(u.name, `Counted stock: ${db().supplyItems.find((i) => i.id === itemId)?.name} = ${onHand}`, branchId);
        commit(); return invLine(db(), branchId, itemId);
      }),
      orders: (branchId) => wrap(() => { needBranch(branchId, 'branch:view'); return db().supplyOrders.filter((o) => o.branchId === branchId); }),
      placeOrder: (branchId, lines, note) => wrap(() => {
        len([['Note', note, L.note]]);
        const u = needBranch(branchId, 'branch:operate');
        const clean = lines.filter((l) => l.qty > 0);
        if (!clean.length) throw new ApiError(400, 'Add at least one item to the order.');
        const ls = clean.map((l) => {
          const it = db().supplyItems.find((i) => i.id === l.itemId);
          if (!it) throw new ApiError(400, 'One of the items is no longer sold by the commissary.');
          return { itemId: it.id, name: it.name, unit: it.unit, qty: Math.round(l.qty), unitPrice: it.price };
        });
        const o = {
          id: 'SO-' + (1049 + db().supplyOrders.filter((x) => +x.id.slice(3) >= 1049).length), branchId, branchName: branchName(db(), branchId), lines: ls,
          total: ls.reduce((a, l) => a + l.qty * l.unitPrice, 0), status: 'submitted' as const, note: note?.trim() || undefined, createdAt: nowIso(), createdBy: u.name,
          history: [{ label: 'Order submitted', actor: u.name, at: nowIso() }],
        };
        db().supplyOrders.unshift(o);
        audit(u.name, `Placed supply order (${ls.length} items)`, o.id);
        commit(); return o;
      }),
      receive: (orderId) => wrap(() => {
        const o = db().supplyOrders.find((x) => x.id === orderId);
        if (!o) throw new ApiError(404, 'Order not found.');
        const u = needBranch(o.branchId, 'branch:operate');
        if (o.status !== 'dispatched') throw new ApiError(400, 'Only orders on the truck can be received.');
        o.status = 'delivered'; o.history.push({ label: 'Received at branch', actor: u.name, at: nowIso() });
        for (const l of o.lines) { const s = db().stock[o.branchId]?.[l.itemId]; if (s) { s.onHand += l.qty; s.countedAt = nowIso(); s.countedBy = u.name; } }
        audit(u.name, 'Received supply order', o.id);
        commit(); return o;
      }),
      allOrders: () => wrap(() => { need('hq:view'); return db().supplyOrders; }),
      advance: (orderId, status, note) => wrap(() => {
        len([['Reason', note, L.note]]);
        const u = need('hq:approve');
        const o = db().supplyOrders.find((x) => x.id === orderId);
        if (!o) throw new ApiError(404, 'Order not found.');
        const ok = (status === 'approved' && o.status === 'submitted') || (status === 'rejected' && o.status === 'submitted') || (status === 'dispatched' && o.status === 'approved');
        if (!ok) throw new ApiError(400, `This order is already ${o.status}.`);
        o.status = status;
        if (status === 'approved') { const lead = Math.max(...o.lines.map((l) => db().supplyItems.find((i) => i.id === l.itemId)?.leadDays || 2)); o.eta = new Date(Date.now() + lead * DAY).toISOString(); }
        if (status === 'rejected') o.note = note;
        o.history.push({ label: status === 'approved' ? 'Approved by commissary' : status === 'dispatched' ? 'Dispatched' : `Rejected${note ? ': ' + note : ''}`, actor: u.name, at: nowIso() });
        audit(u.name, status === 'approved' ? 'Approved supply order' : status === 'dispatched' ? 'Dispatched supply order' : 'Rejected supply order', o.id);
        commit(); return o;
      }),
      lowStock: () => wrap(() => {
        need('hq:view');
        return db().branches.filter((b) => b.status !== 'suspended').map((b) => ({
          branchId: b.id, name: b.name,
          items: db().supplyItems.filter((i) => i.core).map((i) => invLine(db(), b.id, i.id)).filter((l) => l.status !== 'ok' && b.status === 'open')
            .map((l) => ({ name: l.name, onHand: l.onHand, reorderPoint: l.reorderPoint, status: l.status as 'low' | 'out' })),
        })).filter((x) => x.items.length);
      }),
    },

    // ================= Compliance =================
    compliance: {
      documents: (branchId) => wrap(() => { needBranch(branchId, 'branch:view'); return db().docs.filter((d) => d.branchId === branchId).map(docView); }),
      upload: (docId, input) => wrap(() => {
        len([['Document number', input.number, L.reference]]);
        const d = db().docs.find((x) => x.id === docId);
        if (!d) throw new ApiError(404, 'Document not found.');
        const u = needBranch(d.branchId, 'branch:operate');
        if (!input.fileName) throw new ApiError(400, 'Choose a file to upload.', 'file');
        if (input.expiresAt && +new Date(input.expiresAt) < Date.now()) throw new ApiError(400, 'That expiry date has already passed. Upload the renewed document.', 'expiresAt');
        Object.assign(d, { fileName: input.fileName, number: input.number || d.number, issuedAt: input.issuedAt || nowIso(), expiresAt: input.expiresAt || d.expiresAt, uploadedAt: nowIso(), uploadedBy: u.name, review: 'pending', reviewNote: undefined });
        audit(u.name, `Uploaded ${d.name}${d.holder ? ' for ' + d.holder : ''}`, d.branchId);
        commit(); return docView(d);
      }),
      inspections: (branchId) => wrap(() => { needBranch(branchId, 'branch:view'); return db().inspections.filter((i) => i.branchId === branchId).sort((a, b) => +new Date(b.date) - +new Date(a.date)); }),
      resolveFinding: (inspectionId, findingId, resolution) => wrap(() => {
        len([['Your note', resolution, L.note]]);
        const i = db().inspections.find((x) => x.id === inspectionId);
        if (!i) throw new ApiError(404, 'Inspection not found.');
        const u = needBranch(i.branchId, 'branch:operate');
        if (!resolution.trim()) throw new ApiError(400, 'Say what you did to fix it.', 'resolution');
        const f = i.findings.find((x) => x.id === findingId)!;
        f.status = 'resolved'; f.resolvedAt = nowIso(); f.resolution = resolution.trim();
        audit(u.name, `Resolved audit finding: ${f.text}`, i.id);
        commit(); return i;
      }),
      network: () => wrap(() => { need('hq:view'); return db().branches.map((b) => compliance(db(), b.id)); }),
      allDocuments: () => wrap(() => { need('hq:view'); return db().docs.map(docView); }),
      allInspections: () => wrap(() => { need('hq:view'); return [...db().inspections].sort((a, b) => +new Date(b.date) - +new Date(a.date)); }),
      review: (docId, decision, note) => wrap(() => {
        len([['Note', note, L.note]]);
        const u = need('hq:approve');
        const d = db().docs.find((x) => x.id === docId);
        if (!d) throw new ApiError(404, 'Document not found.');
        if (d.review !== 'pending') throw new ApiError(400, 'This document isn’t waiting for review.');
        if (decision === 'approved') { d.review = undefined; d.reviewNote = undefined; }
        else { d.review = 'rejected'; d.reviewNote = note || 'Please upload a clearer copy.'; }
        audit(u.name, `${decision === 'approved' ? 'Approved' : 'Rejected'} ${d.name}`, d.branchId);
        commit(); return docView(d);
      }),
      logInspection: (input) => wrap(() => {
        len(input.findings.map((f, k) => [`Finding ${k + 1}`, f.text, L.short] as [string, string, number]));
        const u = need('hq:approve');
        if (!(input.score >= 0 && input.score <= 1)) throw new ApiError(400, 'Enter a score from 0 to 100.', 'score');
        const b = db().branches.find((x) => x.id === input.branchId);
        if (!b) throw new ApiError(404, 'Branch not found.');
        const ins = {
          id: 'IN-' + (200 + db().inspections.length), branchId: b.id, branchName: b.name, date: nowIso(), type: input.type, inspector: u.name, score: input.score,
          findings: input.findings.filter((f) => f.text.trim()).map((f, k) => ({ id: 'F' + (k + 1), text: f.text.trim(), severity: f.severity, status: 'open' as const, dueAt: f.dueAt })),
        };
        db().inspections.unshift(ins);
        if (input.type === 'QA audit') b.audit = input.score;
        audit(u.name, `Logged ${input.type} (${Math.round(input.score * 100)}%)`, b.id);
        commit(); return ins;
      }),
    },

    // ================= Library =================
    library: {
      docs: () => wrap(() => {
        const u = staff();
        return db().library.filter((d) => canSeeDoc(d, u)).map((d) => libraryView(d, u, db(), isHq(u)));
      }),
      // The single-item endpoint applies the same audience rule as the list (audit finding 6).
      doc: (docId) => wrap(() => { const u = staff(); const d = db().library.find((x) => x.id === docId); return d && canSeeDoc(d, u) ? libraryView(d, u, db(), isHq(u)) : null; }),
      acknowledge: (docId) => wrap(() => {
        const u = staff();
        const d = db().library.find((x) => x.id === docId);
        if (!d || !canSeeDoc(d, u)) throw new ApiError(404, 'Document not found.');
        if (!d.ackBy.includes(u.id)) { d.ackBy.push(u.id); audit(u.name, `Acknowledged ${d.title} v${d.version}`, d.id); commit(); }
        return libraryView(d, u, db(), isHq(u));
      }),
      publish: (docId, input) => wrap(() => {
        len([['Version number', input.version, L.version], ['What changed', input.changeNote, L.note]]);
        const u = need('hq:approve');
        const d = db().library.find((x) => x.id === docId);
        if (!d) throw new ApiError(404, 'Document not found.');
        if (!input.version.trim()) throw new ApiError(400, 'Enter a version number.', 'version');
        if (input.version.trim() === d.version) throw new ApiError(400, 'Use a new version number.', 'version');
        Object.assign(d, { version: input.version.trim(), changeNote: input.changeNote.trim() || undefined, mustAcknowledge: input.mustAcknowledge, updatedAt: nowIso(), ackBy: [] });
        audit(u.name, `Published ${d.title} v${d.version}`, d.id);
        commit(); return libraryView(d, u, db(), true);
      }),
    },

    // ================= Training =================
    training: {
      courses: () => wrap(() => {
        const u = staff();
        return db().courses.filter((c) => isHq(u) || c.audience.includes(u.role as 'franchisee')).map((c) => courseView(db(), c.id, u));
      }),
      course: (courseId) => wrap(() => { const u = staff(); return db().courses.some((c) => c.id === courseId) ? courseView(db(), courseId, u) : null; }),
      completeModule: (courseId, moduleId) => wrap(() => {
        const u = staff();
        let rec = db().trainingRecords.find((r) => r.courseId === courseId && r.userId === u.id);
        if (!rec) { rec = { courseId, userId: u.id, completedModules: [], status: 'in-progress' }; db().trainingRecords.push(rec); }
        if (!rec.completedModules.includes(moduleId)) rec.completedModules.push(moduleId);
        if (rec.status === 'not-started') rec.status = 'in-progress';
        commit(); return { ...rec, dueAt: db().courseDue[courseId] } as TrainingRecord;
      }),
      submitQuiz: (courseId, answers) => wrap(() => {
        const u = staff();
        const c = db().courses.find((x) => x.id === courseId);
        if (!c) throw new ApiError(404, 'Course not found.');
        let rec = db().trainingRecords.find((r) => r.courseId === courseId && r.userId === u.id);
        if (!rec) { rec = { courseId, userId: u.id, completedModules: [], status: 'in-progress' }; db().trainingRecords.push(rec); }
        if (rec.completedModules.length < c.modules.length) throw new ApiError(400, 'Finish every lesson before the quiz.');
        if (answers.length !== c.quiz.length || answers.some((a) => a == null || a < 0)) throw new ApiError(400, 'Answer every question.');
        const score = c.quiz.filter((q, i) => q.answer === answers[i]).length / c.quiz.length;
        const passed = score >= c.passMark;
        rec.score = score;
        if (passed) { rec.status = 'completed'; rec.completedAt = nowIso(); audit(u.name, `Completed course: ${c.title} (${Math.round(score * 100)}%)`, c.id); }
        commit(); return { score, passed, record: { ...rec, dueAt: db().courseDue[courseId] } };
      }),
      team: (branchId) => wrap(() => { viewBranch(branchId); return teamTraining(db(), branchId); }),
      network: () => wrap(() => {
        need('hq:view');
        return db().branches.filter((b) => b.status !== 'suspended').map((b) => {
          const t = teamTraining(db(), b.id);
          const cells = t.people.flatMap((p) => Object.values(p.courses));
          return { branchId: b.id, name: b.name, people: t.people.length, completion: cells.length ? cells.filter((c) => c === 'done').length / cells.length : 0, overdue: cells.filter((c) => c === 'overdue').length };
        });
      }),
      remind: (branchId) => wrap(() => { const u = need('hq:approve'); audit(u.name, 'Sent training reminder', branchId); commit(); }),
    },

    // ================= Finance =================
    finance: {
      statements: (branchId) => wrap(() => {
        needBranch(branchId, 'branch:finance');
        return db().statements.filter((s) => s.branchId === branchId).map((s) => statementView(db(), s)).sort((a, b) => b.period.localeCompare(a.period));
      }),
      recordPayment: (statementId, input) => wrap(() => {
        len([['Reference number', input.reference, L.reference]]);
        const s = db().statements.find((x) => x.id === statementId);
        if (!s) throw new ApiError(404, 'Statement not found.');
        const u = needBranch(s.branchId, 'branch:finance');
        if (s.paidAt) throw new ApiError(400, 'This statement is already paid.');
        if (!input.reference.trim()) throw new ApiError(400, 'Enter the reference number from your bank or e-wallet receipt.', 'reference');
        Object.assign(s, { paidAt: nowIso(), method: input.method, reference: input.reference.trim() });
        audit(u.name, `Recorded royalty remittance (${input.method})`, s.id);
        commit(); return statementView(db(), s);
      }),
      units: (branchIds) => wrap(() => {
        const ids = branchIds.filter((b) => { needBranch(b, 'branch:finance'); return true; });
        // A branch with no sales yet (pre-opening) has nothing to report; leaving it out avoids NaN charts.
        return ids.filter((b) => (db().branches.find((x) => x.id === b)?.sales || 0) > 0).map((b) => unitKpi(db(), b));
      }),
      integrations: (branchId) => wrap(() => { needBranch(branchId, 'branch:finance'); return db().integrations[branchId] || []; }),
      setIntegration: (branchId, integrationId, connect) => wrap(() => {
        const u = needBranch(branchId, 'branch:finance');
        const it = db().integrations[branchId]?.find((x) => x.id === integrationId);
        if (!it) throw new ApiError(404, 'Integration not found.');
        it.status = connect ? 'connected' : 'not-connected'; it.lastSync = connect ? nowIso() : undefined; it.detail = undefined;
        audit(u.name, `${connect ? 'Connected' : 'Disconnected'} ${it.name}`, branchId);
        commit(); return it;
      }),
      syncIntegration: (branchId, integrationId) => wrap(() => {
        const u = needBranch(branchId, 'branch:finance');
        const it = db().integrations[branchId]?.find((x) => x.id === integrationId);
        if (!it) throw new ApiError(404, 'Integration not found.');
        if (it.status === 'not-connected') throw new ApiError(400, 'Connect it first.');
        it.status = 'connected'; it.lastSync = nowIso(); it.detail = undefined;
        audit(u.name, `Synced ${it.name}`, branchId);
        commit(); return it;
      }),
      allStatements: () => wrap(() => { need('hq:view'); return db().statements.map((s) => statementView(db(), s)).sort((a, b) => b.period.localeCompare(a.period) || a.branchName.localeCompare(b.branchName)); }),
      networkUnits: () => wrap(() => { need('hq:view'); return db().branches.filter((b) => b.sales > 0).map((b) => unitKpi(db(), b.id)); }),
      remind: (statementId) => wrap(() => {
        const u = need('hq:approve');
        const s = db().statements.find((x) => x.id === statementId);
        if (!s) throw new ApiError(404, 'Statement not found.');
        s.remindedAt = nowIso();
        audit(u.name, 'Sent royalty reminder', s.id);
        commit(); return statementView(db(), s);
      }),
    },

    // ================= Communication =================
    comms: {
      announcements: () => wrap(() => {
        const u = staff();
        const hq = isHq(u);
        return db().announcements.filter((a) => hq || a.audience === 'all' || a.audience === u.role)
          .sort((a, b) => Number(b.pinned) - Number(a.pinned) || +new Date(b.postedAt) - +new Date(a.postedAt))
          .map((a) => announcementView(a, u, db(), hq));
      }),
      markRead: (aid) => wrap(() => {
        const u = staff();
        const a = db().announcements.find((x) => x.id === aid);
        if (!a) throw new ApiError(404, 'Announcement not found.');
        if (!a.readBy.includes(u.id)) { a.readBy.push(u.id); commit(); }
        return announcementView(a, u, db(), isHq(u));
      }),
      acknowledge: (aid) => wrap(() => {
        const u = staff();
        const a = db().announcements.find((x) => x.id === aid);
        if (!a) throw new ApiError(404, 'Announcement not found.');
        if (!a.readBy.includes(u.id)) a.readBy.push(u.id);
        if (!a.ackBy.includes(u.id)) { a.ackBy.push(u.id); audit(u.name, 'Acknowledged announcement', a.id); }
        commit(); return announcementView(a, u, db(), isHq(u));
      }),
      vote: (aid, option) => wrap(() => {
        const u = staff();
        const a = db().announcements.find((x) => x.id === aid);
        if (!a?.poll) throw new ApiError(404, 'Poll not found.');
        if (option < 0 || option >= a.poll.options.length) throw new ApiError(400, 'Pick one of the options.');
        a.poll.votes[u.id] = option;
        if (!a.readBy.includes(u.id)) a.readBy.push(u.id);
        commit(); return announcementView(a, u, db(), isHq(u));
      }),
      myFeedback: () => wrap(() => { const u = staff(); return db().feedback.filter((f) => f.fromName === u.name); }),
      sendFeedback: (input) => wrap(() => {
        len([['Message', input.message, L.message]]);
        const u = needBranch(input.branchId, 'branch:view');
        if (input.message.trim().length < 5) throw new ApiError(400, 'Write a few words so HQ knows what you mean.', 'message');
        const f = { id: id('FB'), fromName: u.name, branchId: input.branchId, branchName: branchName(db(), input.branchId), topic: input.topic, message: input.message.trim(), at: nowIso(), status: 'new' as const };
        db().feedback.unshift(f);
        audit(u.name, `Sent feedback (${input.topic})`, input.branchId);
        commit(); return f;
      }),
      post: (input) => wrap(() => {
        len([['Title', input.title, L.title, 'title'], ['Message', input.body, L.message, 'body'], ['Poll question', input.poll?.question, L.short], ...(input.poll?.options || []).map((o, k) => [`Option ${k + 1}`, o, L.short] as [string, string, number])]);
        const u = need('hq:approve');
        if (!input.title.trim()) throw new ApiError(400, 'Give the announcement a title.', 'title');
        if (!input.body.trim()) throw new ApiError(400, 'Write the message.', 'body');
        const opts = input.poll?.options.map((o) => o.trim()).filter(Boolean) || [];
        if (input.poll && (!input.poll.question.trim() || opts.length < 2)) throw new ApiError(400, 'A poll needs a question and at least two options.', 'poll');
        const a: StoredAnnouncement = {
          id: id('AN'), title: input.title.trim(), body: input.body.trim(), category: input.category, postedAt: nowIso(), postedBy: u.name, pinned: input.pinned, requireAck: input.requireAck, audience: input.audience,
          readBy: [u.id], ackBy: [], poll: input.poll ? { question: input.poll.question.trim(), options: opts, base: opts.map(() => 0), votes: {} } : undefined,
        };
        if (a.pinned) db().announcements.forEach((x) => { x.pinned = false; });
        db().announcements.unshift(a);
        audit(u.name, 'Posted announcement', a.title);
        commit(); return announcementView(a, u, db(), true);
      }),
      allFeedback: () => wrap(() => { need('hq:view'); return db().feedback; }),
      reply: (fid, reply) => wrap(() => {
        len([['Reply', reply, L.note]]);
        const u = need('hq:approve');
        const f = db().feedback.find((x) => x.id === fid);
        if (!f) throw new ApiError(404, 'Feedback not found.');
        if (!reply.trim()) throw new ApiError(400, 'Write a reply.', 'reply');
        Object.assign(f, { reply: reply.trim(), repliedBy: u.name, status: 'replied' });
        audit(u.name, 'Replied to feedback', f.id);
        commit(); return f;
      }),
    },

    // ================= Marketing =================
    marketing: {
      templates: () => wrap(() => { staff(); return db().templates; }),
      promos: (branchId) => wrap(() => { needBranch(branchId, 'branch:view'); return db().promos.filter((p) => p.branchId === branchId); }),
      createPromo: (input) => wrap(() => {
        len([['Headline', input.headline, L.short], ['Hours', input.hours, L.short]]);
        const u = needBranch(input.branchId, 'branch:finance');
        const t = db().templates.find((x) => x.id === input.templateId);
        if (!t) throw new ApiError(404, 'Template not found.');
        if (!input.startsAt || !input.endsAt || input.endsAt < input.startsAt) throw new ApiError(400, 'The end date must be on or after the start date.', 'endsAt');
        if (t.fields.includes('price') && !(input.price! > 0)) throw new ApiError(400, 'Enter the promo price.', 'price');
        const p = {
          id: id('PR'), branchId: input.branchId, branchName: branchName(db(), input.branchId), templateId: t.id, title: t.title, headline: input.headline.trim() || t.headline,
          price: input.price, hours: input.hours, startsAt: input.startsAt, endsAt: input.endsAt, status: 'submitted' as const, createdBy: u.name, createdAt: nowIso(),
        };
        db().promos.unshift(p);
        audit(u.name, `Sent local promo for approval: ${t.title}`, input.branchId);
        commit(); return p;
      }),
      leads: (branchId) => wrap(() => { needBranch(branchId, 'branch:view'); return db().leads.filter((l) => l.branchId === branchId).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)); }),
      addLead: (input) => wrap(() => {
        len([['Who', input.name, L.name, 'name'], ['Mobile or email', input.contact, L.short, 'contact'], ['Note', input.note, L.note, 'note']]);
        const u = needBranch(input.branchId, 'branch:operate');
        if (!input.name.trim()) throw new ApiError(400, 'Enter who the lead is.', 'name');
        if (!input.contact.trim()) throw new ApiError(400, 'Enter a mobile number or email.', 'contact');
        const l = { ...input, name: input.name.trim(), contact: input.contact.trim(), id: id('LD'), status: 'new' as const, createdAt: nowIso() };
        db().leads.unshift(l);
        audit(u.name, `Added lead: ${l.name}`, input.branchId);
        commit(); return l;
      }),
      setLeadStatus: (lid, status) => wrap(() => {
        const l = db().leads.find((x) => x.id === lid);
        if (!l) throw new ApiError(404, 'Lead not found.');
        const u = needBranch(l.branchId, 'branch:operate');
        l.status = status;
        audit(u.name, `Lead ${l.name} marked ${status}`, l.branchId);
        commit(); return l;
      }),
      customers: (branchId) => wrap(() => {
        needBranch(branchId, 'branch:view');
        const b = db().branches.find((x) => x.id === branchId)!;
        const r = rng('crm' + branchId);
        const members = b.sales ? Math.round(b.sales / 1e4 + r() * 40) : 0;
        return {
          members, newThisMonth: Math.round(members * (.05 + r() * .06)), repeatRate: b.sales ? +(.55 + r() * .25).toFixed(2) : 0,
          topProducts: b.sales ? [{ name: 'Pandesal', share: .41 }, { name: 'Double Cheese Bread', share: .17 }, { name: 'Ensaymada', share: .14 }, { name: 'Spanish Bread', share: .12 }] : [],
        };
      }),
      allPromos: () => wrap(() => { need('hq:view'); return db().promos; }),
      decidePromo: (pid, decision, note) => wrap(() => {
        len([['Note', note, L.note]]);
        const u = need('hq:approve');
        const p = db().promos.find((x) => x.id === pid);
        if (!p) throw new ApiError(404, 'Promo not found.');
        if (p.status !== 'submitted') throw new ApiError(400, 'This promo isn’t waiting for approval.');
        p.status = decision; p.note = decision === 'changes_requested' ? (note || 'Please check the price against the policy.') : undefined;
        audit(u.name, decision === 'approved' ? 'Approved local promo' : 'Requested promo changes', p.id);
        commit(); return p;
      }),
    },

    // ================= Onboarding =================
    onboarding: {
      tasks: (branchId) => wrap(() => { viewBranch(branchId); return db().onboarding.filter((t) => t.branchId === branchId); }),
      submit: (taskId, fileName) => wrap(() => {
        const t = db().onboarding.find((x) => x.id === taskId);
        if (!t) throw new ApiError(404, 'Task not found.');
        const u = needBranch(t.branchId, 'branch:finance');
        if (t.owner === 'hq') throw new ApiError(403, 'HQ completes this step.');
        if (t.needsUpload && !fileName) throw new ApiError(400, 'Upload the file for this step.', 'file');
        if (t.needsUpload) { t.status = 'submitted'; t.fileName = fileName; }
        else { t.status = 'done'; t.doneAt = nowIso(); t.doneBy = u.name; }
        audit(u.name, `${t.needsUpload ? 'Submitted' : 'Completed'} opening step: ${t.title}`, t.branchId);
        commit(); return t;
      }),
      summaries: () => wrap(() => {
        need('hq:view');
        return Object.keys(db().targetOpening).map((bid) => {
          const ts = db().onboarding.filter((t) => t.branchId === bid);
          const b = db().branches.find((x) => x.id === bid)!;
          return { branchId: bid, name: b.name, franchisee: b.franchisee, done: ts.filter((t) => t.status === 'done').length, total: ts.length, waiting: ts.filter((t) => t.status === 'submitted' || (t.owner === 'hq' && t.status === 'todo')).length, targetOpening: db().targetOpening[bid] };
        });
      }),
      approve: (taskId) => wrap(() => {
        const u = need('hq:approve');
        const t = db().onboarding.find((x) => x.id === taskId);
        if (!t) throw new ApiError(404, 'Task not found.');
        if (t.status === 'done') throw new ApiError(400, 'Already done.');
        if (t.owner === 'franchisee' && t.status !== 'submitted') throw new ApiError(400, 'The franchisee hasn’t submitted this step yet.');
        t.status = 'done'; t.doneAt = nowIso(); t.doneBy = u.name;
        audit(u.name, `${t.owner === 'hq' ? 'Completed' : 'Approved'} opening step: ${t.title}`, t.branchId);
        commit(); return t;
      }),
    },
  };
}
