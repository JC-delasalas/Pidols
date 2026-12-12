'use client';
// HQ portal · Compliance: branch flags, document review, inspections and franchise agreements
import { useMemo, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { HqShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, EmptyState, Modal, SegmentedControl, Select, Skeleton, StatusPill, TextField } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { api, type BranchCompliance, type ComplianceDoc, type FindingSeverity, type Inspection } from '@/services';
import '@/styles/pages/partnerportal.css';
import '@/styles/pages/hqcomply.css';
import { ShowMore, useShowMore } from '@/components/ui/ShowMore';

const DAY = 864e5;
const FLAG: Record<BranchCompliance['flag'], { label: string; tone: string; icon: string }> = {
  ok: { label: 'OK', tone: 'success', icon: 'circle-check' },
  watch: { label: 'Watch', tone: 'warning', icon: 'triangle-alert' },
  'non-compliant': { label: 'Non-compliant', tone: 'danger', icon: 'circle-x' },
};
const RANK: Record<BranchCompliance['flag'], number> = { 'non-compliant': 0, watch: 1, ok: 2 };
const SEV: Record<FindingSeverity, { label: string; tone: string; icon: string }> = {
  minor: { label: 'Minor', tone: 'neutral', icon: 'info' },
  major: { label: 'Major', tone: 'warning', icon: 'triangle-alert' },
  critical: { label: 'Critical', tone: 'danger', icon: 'circle-alert' },
};
const TYPES: Inspection['type'][] = ['QA audit', 'Mystery shopper', 'Sanitary inspection', 'Fire safety inspection'];
const pct = (v: number) => Math.round(v * 100) + '%';
const daysUntil = (d: string) => Math.ceil((+new Date(d) - Date.now()) / DAY);
const isoIn = (days: number) => { const d = new Date(Date.now() + days * DAY); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

function Locked({ id, what }: { id: string; what: string }) {
  return <p id={id} className="locked-note">Your role can see this but can’t {what}. Ask an HQ manager.</p>;
}

export default function HqCompliance() {
  useTitle('Compliance');
  const { can } = useAuth();
  const allowed = can('hq:approve');
  const toast = useToast();
  const { data: net } = useApi(() => api.compliance.network(), []);
  const { data: docs } = useApi(() => api.compliance.allDocuments(), []);
  const { data: ins } = useApi(() => api.compliance.allInspections(), []);
  const [flag, setFlag] = useState('all');
  const [busy, setBusy] = useState<string | null>(null);
  const [reject, setReject] = useState<ComplianceDoc | null>(null);
  const [note, setNote] = useState('');
  const [logOpen, setLogOpen] = useState(false);

  const names = useMemo(() => Object.fromEntries((net || []).map((b) => [b.branchId, b.name])), [net]);
  const rows = useMemo(() => [...(net || [])]
    .filter((b) => flag === 'all' || b.flag === flag)
    .sort((a, b) => RANK[a.flag] - RANK[b.flag] || b.criticalOpen - a.criticalOpen || (b.expired + b.missing) - (a.expired + a.missing) || b.openFindings - a.openFindings || a.name.localeCompare(b.name)), [net, flag]);
  const review = (docs || []).filter((d) => d.status === 'review');
  const expiring = (docs || []).filter((d) => d.expiresAt && d.fileName && d.status !== 'review' && daysUntil(d.expiresAt) >= 0 && daysUntil(d.expiresAt) <= 45)
    .sort((a, b) => +new Date(a.expiresAt!) - +new Date(b.expiresAt!));
  const agreements = (docs || []).filter((d) => d.kind === 'contract' && d.name === 'Franchise agreement')
    .sort((a, b) => +new Date(a.expiresAt || 0) - +new Date(b.expiresAt || 0));
  // Long tables start short: the flagged branches and the agreements ending soonest first, then "Show all".
  const rowsSM = useShowMore(rows, 8, 'branches', 'cx-branch-tbl');
  const agSM = useShowMore(agreements, 6, 'agreements', 'cx-agree-tbl');
  const count = (f: BranchCompliance['flag']) => (net || []).filter((b) => b.flag === f).length;
  const critical = (net || []).reduce((a, b) => a + b.criticalOpen, 0);

  const decide = async (d: ComplianceDoc, decision: 'approved' | 'rejected', n?: string) => {
    setBusy(d.id);
    try {
      await api.compliance.review(d.id, decision, n);
      toast({ tone: 'success', title: decision === 'approved' ? `${d.name} approved` : `${d.name} sent back`, description: decision === 'approved' ? `${names[d.branchId] || d.branchId} is up to date.` : 'The branch sees your note and can upload again.' });
      setReject(null); setNote('');
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(null);
  };

  return (
    <HqShell page="partnerportal" active="compliance" heading="Compliance">
      <div className="hq-pad hq-cx" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <div className="sec-head">
          <h1 className="disp" style={{ fontSize: 44, margin: 0 }}>Compliance</h1>
          <Button icon="clipboard-check" disabled={!allowed || !net} aria-describedby={allowed ? undefined : 'why-log'} onClick={() => setLogOpen(true)}>Log an inspection</Button>
        </div>
        {!allowed && <Locked id="why-log" what="approve documents or log inspections" />}

        {!net || !docs ? <Skeleton lines={3} /> : (
          <ul className="tiles" aria-label="Compliance at a glance">
            <li><p className="t-label">Non-compliant branches</p><p className="t-num">{count('non-compliant')}</p><p className="t-sub">{count('watch')} more on watch</p></li>
            <li><p className="t-label">On watch</p><p className="t-num">{count('watch')}</p><p className="t-sub">Open findings or papers expiring</p></li>
            <li><p className="t-label">Documents waiting for review</p><p className="t-num">{review.length}</p><p className="t-sub">Uploaded by branches</p></li>
            <li><p className="t-label">Open critical findings</p><p className="t-num">{critical}</p><p className="t-sub">Fix these first</p></li>
          </ul>
        )}

        <section className="tile" aria-labelledby="cx-net">
          <div className="sec-head">
            <div><h2 id="cx-net" className="serif">Branches</h2><p className="muted">Problems first. A branch is non-compliant with a critical finding, an expired permit, or more than one missing document.</p></div>
            <SegmentedControl tone="brand" label="Show" value={flag} onChange={setFlag} options={[{ value: 'all', label: 'All' }, { value: 'non-compliant', label: 'Non-compliant' }, { value: 'watch', label: 'Watch' }, { value: 'ok', label: 'OK' }]} />
          </div>
          <p role="status" aria-live="polite" className="small" style={{ margin: 0 }}>{net ? `Showing ${rowsSM.rows.length} of ${net.length} ${net.length === 1 ? 'branch' : 'branches'}` : ''}</p>
          {!net ? <Skeleton lines={6} /> : !rows.length ? <EmptyState kind="no-results" compact icon="filter" title="No branches with that flag" description="Pick another filter to see more." /> : (
            <><div className="tbl-wrap" tabIndex={0} role="region" aria-label="Branch compliance table, scrolls sideways">
              <table className="tbl" id="cx-branch-tbl">
                <caption className="sr-only">Branch compliance</caption>
                <thead><tr><th scope="col">Branch</th><th scope="col">Flag</th><th scope="col">Last audit</th><th scope="col">Open findings</th><th scope="col">Documents</th></tr></thead>
                <tbody>
                  {rowsSM.rows.map((b) => {
                    const f = FLAG[b.flag];
                    const docBits = [b.expired && `${b.expired} expired`, b.missing && `${b.missing} missing`, b.expiring && `${b.expiring} expiring`, b.inReview && `${b.inReview} in review`].filter(Boolean);
                    return (
                      <tr key={b.branchId}>
                        <td><b>{b.name}</b><div className="meta">{b.branchId} · {b.franchisee}{b.status === 'pre-opening' ? ' · Pre-opening' : ''}</div></td>
                        <td><StatusPill tone={f.tone} icon={f.icon} size="sm">{f.label}</StatusPill></td>
                        <td>{b.auditScore == null ? <span className="muted">No audit yet</span> : <><b>{pct(b.auditScore)}</b><div className="meta">{b.lastAudit ? dayLong(b.lastAudit) : ''}</div></>}</td>
                        <td>{b.openFindings ? <>{b.openFindings} open{b.criticalOpen ? <div style={{ color: '#a9090b', fontWeight: 700, fontSize: 13 }}>{b.criticalOpen} critical</div> : null}</> : <span className="muted">None</span>}</td>
                        <td>{docBits.length ? docBits.join(', ') : <span className="muted">All in order</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {rowsSM.toggle}
            </>
          )}
        </section>

        <div className="bento">
          <section className="tile span-7" aria-labelledby="cx-review">
            <div className="sec-head"><div><h2 id="cx-review" className="serif">Waiting for review</h2><p className="muted">Check the file matches the details, then approve or send it back.</p></div></div>
            {!docs ? <Skeleton lines={4} /> : !review.length ? <EmptyState kind="done" compact icon="circle-check" title="Nothing to review" description="New uploads from branches will show here." /> : (
              <ul className="list-rows">
                {review.map((d) => (
                  <li key={d.id} style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
                    <div className="grow" style={{ flex: '1 1 260px' }}>
                      <p style={{ margin: 0, fontWeight: 800 }}>{d.name}{d.holder ? ` · ${d.holder}` : ''}</p>
                      <dl className="kv" style={{ marginTop: 6 }}>
                        <dt>Branch</dt><dd>{names[d.branchId] || d.branchId}</dd>
                        {d.number && <><dt>Number</dt><dd>{d.number}</dd></>}
                        <dt>Expires</dt><dd>{d.expiresAt ? dayLong(d.expiresAt) : 'No expiry given'}</dd>
                        <dt>File</dt><dd style={{ overflowWrap: 'anywhere' }}>{d.fileName}</dd>
                        {d.uploadedBy && <><dt>Uploaded</dt><dd>{d.uploadedBy}{d.uploadedAt ? `, ${dayLong(d.uploadedAt)}` : ''}</dd></>}
                      </dl>
                    </div>
                    <div className="actions">
                      <Button size="sm" icon="circle-check" disabled={!allowed} loading={busy === d.id} aria-describedby={allowed ? undefined : 'why-log'} onClick={() => decide(d, 'approved')}>Approve</Button>
                      <Button size="sm" variant="secondary" icon="x" disabled={!allowed || busy === d.id} aria-describedby={allowed ? undefined : 'why-log'} onClick={() => { setReject(d); setNote(''); }}>Reject</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="tile span-5" aria-labelledby="cx-exp">
            <div className="sec-head"><div><h2 id="cx-exp" className="serif">Expiring in 45 days</h2><p className="muted">Remind the branch to renew before the date.</p></div></div>
            {!docs ? <Skeleton lines={4} /> : !expiring.length ? <EmptyState kind="done" compact icon="calendar" title="Nothing expiring soon" /> : (
              <ShowMore as="ul" className="list-rows" initial={12} noun="documents">
                {expiring.map((d) => {
                  const left = daysUntil(d.expiresAt!);
                  return (
                    <li key={d.id}>
                      <div className="grow"><p style={{ margin: 0, fontWeight: 700 }}>{d.name}{d.holder ? ` · ${d.holder}` : ''}</p><p className="meta">{names[d.branchId] || d.branchId} · {dayLong(d.expiresAt!)}</p></div>
                      <StatusPill tone={left <= 14 ? 'danger' : 'warning'} icon="clock" size="sm">{left === 0 ? 'Today' : `${plural(left, 'day')} left`}</StatusPill>
                    </li>
                  );
                })}
              </ShowMore>
            )}
          </section>
        </div>

        <section className="tile" aria-labelledby="cx-ins">
          <div className="sec-head"><div><h2 id="cx-ins" className="serif">Recent inspections</h2><p className="muted">Audits, mystery shoppers and government inspections, newest first.</p></div></div>
          {!ins ? <Skeleton lines={5} /> : !ins.length ? <EmptyState kind="first-use" compact icon="clipboard-check" title="No inspections yet" /> : (
            <ShowMore as="ul" className="cards" initial={3} noun="inspections">
              {ins.slice(0, 9).map((i) => {
                const open = i.findings.filter((f) => f.status === 'open').length;
                return (
                  <li key={i.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                      <div><h3>{i.type}</h3><p className="meta">{i.branchName} · {dayLong(i.date)} · {i.inspector}</p></div>
                      <StatusPill tone={i.score >= .9 ? 'success' : i.score >= .8 ? 'warning' : 'danger'} size="sm">{pct(i.score)}</StatusPill>
                    </div>
                    {i.findings.length ? (
                      <>
                        <p className="small" style={{ margin: 0 }}>{plural(i.findings.length, 'finding')}, {open} open</p>
                        <ul className="find-list">
                          {i.findings.map((f) => (
                            <li key={f.id}>
                              <StatusPill tone={SEV[f.severity].tone} icon={SEV[f.severity].icon} size="sm">{SEV[f.severity].label}</StatusPill>
                              <span className="grow">{f.text}<span className="meta" style={{ display: 'block' }}>{f.status === 'resolved' ? `Fixed${f.resolvedAt ? ' ' + dayLong(f.resolvedAt) : ''}${f.resolution ? `: ${f.resolution}` : ''}` : `Open, due ${dayLong(f.dueAt)}`}</span></span>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : <p className="small" style={{ margin: 0 }}>No findings. Galing!</p>}
                  </li>
                );
              })}
            </ShowMore>
          )}
        </section>

        <section className="tile" aria-labelledby="cx-fa">
          <div className="sec-head"><div><h2 id="cx-fa" className="serif">Franchise agreements</h2><p className="muted">Start renewal talks when less than a year is left.</p></div></div>
          {!docs ? <Skeleton lines={4} /> : !agreements.length ? <EmptyState kind="first-use" compact icon="file-text" title="No agreements on file" /> : (
            <><div className="tbl-wrap" tabIndex={0} role="region" aria-label="Franchise agreements table, scrolls sideways">
              <table className="tbl" id="cx-agree-tbl">
                <caption className="sr-only">Franchise agreements</caption>
                <thead><tr><th scope="col">Branch</th><th scope="col">Agreement</th><th scope="col">Start</th><th scope="col">End</th><th scope="col">Years left</th><th scope="col">Status</th></tr></thead>
                <tbody>
                  {agSM.rows.map((d) => {
                    const years = d.expiresAt ? (+new Date(d.expiresAt) - Date.now()) / (365.25 * DAY) : null;
                    return (
                      <tr key={d.id}>
                        <td><b>{names[d.branchId] || d.branchId}</b></td>
                        <td>{d.number || <span className="muted">No number</span>}</td>
                        <td>{d.issuedAt ? dayLong(d.issuedAt) : '—'}</td>
                        <td>{d.expiresAt ? dayLong(d.expiresAt) : '—'}</td>
                        <td>{years == null ? '—' : years < 0 ? 'Ended' : years.toFixed(1)}</td>
                        <td>{!d.fileName ? <StatusPill tone="danger" icon="circle-x" size="sm">Missing</StatusPill>
                          : years != null && years < 0 ? <StatusPill tone="danger" icon="circle-x" size="sm">Expired</StatusPill>
                          : years != null && years < 1 ? <StatusPill tone="warning" icon="calendar" size="sm">Renewal due</StatusPill>
                          : <StatusPill tone="success" icon="circle-check" size="sm">Active</StatusPill>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {agSM.toggle}
            </>
          )}
        </section>
      </div>

      <Modal open={!!reject} title={`Reject ${reject?.name || 'document'}`} description={reject ? `${names[reject.branchId] || reject.branchId}${reject.holder ? `, ${reject.holder}` : ''}` : undefined} onClose={() => setReject(null)}
        footer={<><Button variant="secondary" onClick={() => setReject(null)}>Cancel</Button><Button variant="danger" loading={!!reject && busy === reject.id} onClick={() => reject && decide(reject, 'rejected', note.trim() || undefined)}>Send back to branch</Button></>}>
        <TextField label="What’s wrong with it?" multiline rows={4} value={note} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value)} hint="The branch sees this note. For example: the photo is blurry, or the expiry date doesn’t match." />
      </Modal>

      {logOpen && net && <LogInspection branches={net} onClose={() => setLogOpen(false)} />}
    </HqShell>
  );
}

type Row = { key: number; text: string; severity: FindingSeverity; dueAt: string };

function LogInspection({ branches, onClose }: { branches: BranchCompliance[]; onClose: () => void }) {
  const toast = useToast();
  const [branchId, setBranchId] = useState(branches[0]?.branchId || '');
  const [type, setType] = useState<Inspection['type']>('QA audit');
  const [score, setScore] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [next, setNext] = useState(1);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | undefined>();
  const n = Number(score);
  const addRow = () => { setRows((r) => [...r, { key: next, text: '', severity: 'minor', dueAt: isoIn(14) }]); setNext(next + 1); };
  const set = (key: number, patch: Partial<Row>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...patch } : x)));

  const save = async () => {
    if (score.trim() === '' || !(n >= 0 && n <= 100)) { setErr('Enter a score from 0 to 100.'); return; }
    setErr(undefined); setBusy(true);
    try {
      await api.compliance.logInspection({ branchId, type, score: n / 100, findings: rows.filter((r) => r.text.trim()).map((r) => ({ text: r.text, severity: r.severity, dueAt: new Date(r.dueAt + 'T17:00:00').toISOString() })) });
      const b = branches.find((x) => x.branchId === branchId);
      toast({ tone: 'success', title: `${type} logged for ${b?.name || branchId}`, description: rows.some((r) => r.text.trim()) ? 'The branch sees the findings in their app.' : undefined });
      onClose();
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(false);
  };

  return (
    <Modal open size="lg" title="Log an inspection" description="Findings go to the branch to fix by the due date." onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={save}>Save inspection</Button></>}>
      <div className="hq-cx-modal">
        <div className="field-row">
          <Select label="Branch" value={branchId} onChange={(v: string) => setBranchId(v)} options={branches.map((b) => ({ value: b.branchId, label: `${b.name} (${b.branchId})` }))} />
          <Select label="Type" value={type} onChange={(v: string) => setType(v as Inspection['type'])} options={TYPES.map((t) => ({ value: t, label: t }))} />
          <TextField label="Score out of 100" type="number" min={0} max={100} inputMode="numeric" value={score} error={err} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setScore(e.target.value)} />
        </div>
        <fieldset style={{ border: 0, margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <legend style={{ fontWeight: 800, fontSize: 16, marginBottom: 6 }}>Findings</legend>
          {!rows.length && <p className="muted" style={{ margin: 0, fontSize: 14 }}>No findings yet. Add one for each thing the branch needs to fix.</p>}
          {rows.map((r, k) => (
            <div key={r.key} className="repeat-row" role="group" aria-label={`Finding ${k + 1}`}>
              <div className="grow"><TextField label={`Finding ${k + 1}`} value={r.text} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set(r.key, { text: e.target.value })} placeholder="What needs fixing" /></div>
              <div className="fixed"><Select label="Severity" value={r.severity} onChange={(v: string) => set(r.key, { severity: v as FindingSeverity })} options={[{ value: 'minor', label: 'Minor' }, { value: 'major', label: 'Major' }, { value: 'critical', label: 'Critical' }]} /></div>
              <div className="fixed"><TextField label="Fix by" type="date" value={r.dueAt} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set(r.key, { dueAt: e.target.value })} /></div>
              <Button variant="ghost" icon="trash-2" onClick={() => setRows((x) => x.filter((y) => y.key !== r.key))}>Remove finding {k + 1}</Button>
            </div>
          ))}
          <div><Button variant="secondary" icon="plus" onClick={addRow}>Add a finding</Button></div>
        </fieldset>
      </div>
    </Modal>
  );
}
