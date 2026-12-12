'use client';
// Partner app · Permits, contracts, health certificates and inspection findings for one branch.
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { PartnerShell } from '@/components/Shells';
import { useToast } from '@/components/Toasts';
import { Button, EmptyState, Modal, Skeleton, StatusPill, TextField } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { api, type ComplianceDoc, type DocStatus, type Finding, type FindingSeverity, type Inspection } from '@/services';
import { BranchSwitcher } from './BranchSwitcher';
import { useBranchId } from './common';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerfranchise.css';
import { ShowMore } from '@/components/ShowMore';

const DAY = 864e5;
type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';
const STATUS: Record<DocStatus, { label: string; tone: Tone; icon: string }> = {
  valid: { label: 'Valid', tone: 'success', icon: 'circle-check' },
  expiring: { label: 'Expiring soon', tone: 'warning', icon: 'clock' },
  expired: { label: 'Expired', tone: 'danger', icon: 'triangle-alert' },
  missing: { label: 'Missing', tone: 'danger', icon: 'circle-x' },
  review: { label: 'HQ is reviewing', tone: 'info', icon: 'eye' },
  rejected: { label: 'Sent back', tone: 'danger', icon: 'circle-x' },
};
const RANK: Record<DocStatus, number> = { expired: 0, rejected: 1, missing: 2, expiring: 3, review: 4, valid: 5 };
const SEVERITY: Record<FindingSeverity, { label: string; tone: Tone }> = {
  critical: { label: 'Critical', tone: 'danger' }, major: { label: 'Major', tone: 'warning' }, minor: { label: 'Minor', tone: 'neutral' },
};
const sortDocs = (ds: ComplianceDoc[]) => [...ds].sort((a, b) => RANK[a.status] - RANK[b.status] || a.name.localeCompare(b.name));
const daysUntil = (iso: string) => Math.ceil((+new Date(iso) - Date.now()) / DAY);
const isoDate = (v: string) => (v ? new Date(v + 'T00:00:00').toISOString() : undefined);
const pct = (n: number) => `${Math.round(n * 100)}%`;

function DocPill({ status }: { status: DocStatus }) {
  const s = STATUS[status];
  return <StatusPill tone={s.tone} icon={s.icon} size="sm">{s.label}</StatusPill>;
}

function uploadLabel(d: ComplianceDoc) {
  if (d.status === 'missing') return 'Upload';
  if (d.status === 'rejected') return 'Upload again';
  return 'Upload renewal';
}

function DocRow({ d, operate, onUpload, contract }: { d: ComplianceDoc; operate: boolean; onUpload: (d: ComplianceDoc) => void; contract?: boolean }) {
  const left = d.expiresAt ? daysUntil(d.expiresAt) : null;
  return (
    <li className="pf-item">
      <div className="pf-row pf-row--between">
        <span className="pf-item__name">{d.holder ? `${d.holder}` : d.name}</span>
        <DocPill status={d.status} />
      </div>
      <p className="pf-sub">
        {d.holder ? `${d.name}, ` : ''}{d.issuer}{d.number ? `. No. ${d.number}` : ''}.
        {contract ? (
          <>{d.issuedAt && <> Term {dayLong(d.issuedAt)}</>}{d.expiresAt && <> to {dayLong(d.expiresAt)}</>}.{left !== null && <> <b>{left < 0 ? 'Ended' : left === 0 ? 'Ends today' : `Renews in ${left} ${left === 1 ? 'day' : 'days'}`}</b>.</>}</>
        ) : d.expiresAt ? (
          <> {left !== null && left < 0 ? 'Expired' : 'Expires'} <b>{dayLong(d.expiresAt)}</b>{left !== null && left >= 0 && left <= 60 ? ` (in ${left} ${left === 1 ? 'day' : 'days'})` : ''}.</>
        ) : null}
      </p>
      {d.status === 'rejected' && d.reviewNote && <p className="pf-note"><b>HQ’s note:</b> {d.reviewNote}</p>}
      {d.status === 'review' && <p className="pf-note pf-note--info">Uploaded{d.uploadedBy ? ` by ${d.uploadedBy}` : ''}{d.uploadedAt ? ` on ${dayLong(d.uploadedAt)}` : ''}. HQ will check it, usually within two working days.</p>}
      {operate && d.status !== 'review' && (
        <div><Button variant={d.status === 'valid' ? 'ghost' : 'secondary'} size="sm" icon="upload" aria-label={`${uploadLabel(d)}: ${d.holder ? `${d.name} for ${d.holder}` : d.name}`} onClick={() => onUpload(d)}>{uploadLabel(d)}</Button></div>
      )}
    </li>
  );
}

export default function PartnerCompliance() {
  useTitle('Permits and audits');
  const { can } = useAuth();
  const toast = useToast();
  const branchId = useBranchId();
  const operate = can('branch:operate');
  const { data: docs } = useApi(() => api.compliance.documents(branchId), [branchId]);
  const { data: inspections } = useApi(() => api.compliance.inspections(branchId), [branchId]);

  // Upload modal
  const [doc, setDoc] = useState<ComplianceDoc | null>(null);
  const [fileName, setFileName] = useState('');
  const [number, setNumber] = useState('');
  const [issued, setIssued] = useState('');
  const [expires, setExpires] = useState('');
  const [err, setErr] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const openUpload = (d: ComplianceDoc) => { setDoc(d); setFileName(''); setNumber(d.number || ''); setIssued(''); setExpires(''); setErr(undefined); };
  const upload = async () => {
    if (!doc) return;
    if (!fileName) { setErr('Choose a file to upload.'); return; }
    setBusy(true);
    try {
      await api.compliance.upload(doc.id, { fileName, number: number.trim() || undefined, issuedAt: isoDate(issued), expiresAt: isoDate(expires) });
      toast({ tone: 'success', title: `${doc.name} sent to HQ`, description: 'HQ will review it. You’ll see the result here.' });
      setDoc(null);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };

  // Fix modal
  const [fix, setFix] = useState<{ ins: Inspection; f: Finding } | null>(null);
  const [resolution, setResolution] = useState('');
  const [fixErr, setFixErr] = useState<string | undefined>();
  const [fixing, setFixing] = useState(false);
  const resolve = async () => {
    if (!fix) return;
    if (!resolution.trim()) { setFixErr('Say what you did to fix it.'); return; }
    setFixing(true);
    try {
      await api.compliance.resolveFinding(fix.ins.id, fix.f.id, resolution);
      toast({ tone: 'success', title: 'Marked as fixed', description: 'HQ QA can see what you did. Salamat!' });
      setFix(null);
    } catch (e) { setFixErr((e as Error).message); }
    setFixing(false);
  };

  const all = docs || [];
  const count = (s: DocStatus) => all.filter((d) => d.status === s).length;
  const permits = sortDocs(all.filter((d) => d.kind === 'permit' || d.kind === 'certificate' || d.kind === 'insurance'));
  const contracts = sortDocs(all.filter((d) => d.kind === 'contract'));
  const health = sortDocs(all.filter((d) => d.kind === 'health'));
  const lastQa = (inspections || []).find((i) => i.type === 'QA audit');
  const problems = count('expired') + count('missing') + count('rejected') + count('expiring');

  const sections: { id: string; title: string; sub: string; list: ComplianceDoc[]; contract?: boolean }[] = [
    { id: 'permits', title: 'Permits and certificates', sub: 'Business, sanitary and fire permits, certificates and insurance.', list: permits },
    { id: 'contracts', title: 'Contracts', sub: 'Your franchise agreement and the lease for this branch.', list: contracts, contract: true },
    { id: 'health', title: 'Health certificates', sub: 'Every crew member who handles food needs a current one.', list: health },
  ];

  return (
    <PartnerShell page="partnertoday" active="more" title="Permits and audits" subtitle="Compliance">
      <section aria-labelledby="cp-h" className="pf-hero">
        <h1 id="cp-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>Permits and audits</h1>
        <p role="status">{docs ? (problems ? `${problems} ${problems === 1 ? 'document needs' : 'documents need'} attention.` : 'All documents are in order.') : 'Checking your documents…'}</p>
        <BranchSwitcher tone="dark" />
      </section>

      <section className="card" aria-labelledby="cs-h">
        <h2 id="cs-h" className="serif pf-h2">Summary</h2>
        {!docs ? <Skeleton lines={3} /> : (
          <dl className="pf-stat">
            <div><dt>Valid</dt><dd>{count('valid')}</dd></div>
            <div><dt>Expiring soon</dt><dd>{count('expiring')}</dd></div>
            <div><dt>Expired</dt><dd>{count('expired')}</dd></div>
            <div><dt>Missing</dt><dd>{count('missing')}</dd></div>
            <div><dt>In review</dt><dd>{count('review')}</dd></div>
            {count('rejected') > 0 && <div><dt>Sent back</dt><dd>{count('rejected')}</dd></div>}
            <div><dt>Last QA audit{lastQa ? `, ${dayLong(lastQa.date)}` : ''}</dt><dd>{lastQa ? pct(lastQa.score) : '–'}</dd></div>
          </dl>
        )}
        {!operate && <p className="locked-note">You can see documents and findings. Only the franchisee or branch team can upload or mark findings fixed.</p>}
      </section>

      {sections.map((s) => (
        <section key={s.id} className="card" aria-labelledby={`cd-${s.id}`}>
          <h2 id={`cd-${s.id}`} className="serif pf-h2">{s.title}</h2>
          <p className="pf-sub">{s.sub}</p>
          {!docs ? <Skeleton lines={3} /> : !s.list.length ? (
            <EmptyState compact kind="first-use" icon="file-text" title="Nothing here yet" description="HQ adds the documents this branch needs." />
          ) : (
            <ShowMore items={s.list} phone={3} desktop={99} minShown={s.list.filter((d) => d.status !== 'valid').length} noun="documents">{(vis) => (
<ul className="pf-list">{vis.map((d) => <DocRow key={d.id} d={d} operate={operate} onUpload={openUpload} contract={s.contract} />)}</ul>
)}</ShowMore>
          )}
        </section>
      ))}

      <section className="card" aria-labelledby="ci-h">
        <h2 id="ci-h" className="serif pf-h2">Inspections and audits</h2>
        {!inspections ? <Skeleton lines={4} /> : !inspections.length ? (
          <EmptyState compact kind="first-use" icon="clipboard-check" title="No inspections yet" description="QA audits and government inspections show up here." />
        ) : (
          <ul className="pf-list">
            {inspections.map((ins) => {
              const open = ins.findings.filter((f) => f.status === 'open').length;
              return (
                <li key={ins.id} className="pf-item">
                  <div className="pf-row pf-row--between">
                    <h3 className="pf-h3">{ins.type}</h3>
                    <span className="num" style={{ fontWeight: 800, fontSize: 18 }}>{pct(ins.score)}<span className="sr-only"> score</span></span>
                  </div>
                  <p className="pf-sub">{dayLong(ins.date)}, by {ins.inspector}. {ins.findings.length ? `${ins.findings.length} ${ins.findings.length === 1 ? 'finding' : 'findings'}, ${open} open.` : 'No findings.'}</p>
                  {ins.findings.length > 0 && (
                    <ul className="pf-list" style={{ paddingLeft: 12, borderLeft: '3px solid #f3e6d8' }}>
                      {ins.findings.map((f) => {
                        const late = f.status === 'open' && daysUntil(f.dueAt) < 0;
                        return (
                          <li key={f.id} className="pf-item">
                            <span>{f.text}</span>
                            <div className="pf-row">
                              <StatusPill tone={SEVERITY[f.severity].tone} icon="triangle-alert" size="sm">{SEVERITY[f.severity].label}</StatusPill>
                              {f.status === 'resolved'
                                ? <StatusPill tone="success" icon="circle-check" size="sm">Fixed</StatusPill>
                                : <StatusPill tone={late ? 'danger' : 'warning'} icon="clock" size="sm">{late ? 'Overdue' : 'Open'}</StatusPill>}
                              <span className="pf-sub">{f.status === 'resolved' ? `Fixed ${f.resolvedAt ? dayLong(f.resolvedAt) : ''}` : `Fix by ${dayLong(f.dueAt)}`}</span>
                            </div>
                            {f.status === 'resolved' && f.resolution && <p className="pf-sub">What was done: {f.resolution}</p>}
                            {f.status === 'open' && operate && (
                              <div><Button variant="secondary" size="sm" icon="check" aria-label={`Mark fixed: ${f.text}`} onClick={() => { setFix({ ins, f }); setResolution(''); setFixErr(undefined); }}>Mark fixed</Button></div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Modal open={!!doc} onClose={() => setDoc(null)} title={doc ? `${uploadLabel(doc)}: ${doc.name}` : 'Upload'}
        description={doc ? `${doc.holder ? `For ${doc.holder}. ` : ''}HQ reviews every upload before it counts as valid.` : undefined}
        footer={<><Button variant="secondary" onClick={() => setDoc(null)}>Cancel</Button><Button icon="cloud-upload" loading={busy} onClick={upload}>Send to HQ</Button></>}>
        <div className="pf-form">
          <label className="pf-file">
            File (PDF or photo)
            <input type="file" accept=".pdf,image/*" aria-describedby={err ? 'up-err' : undefined} onChange={(e) => { setFileName(e.target.files?.[0]?.name || ''); setErr(undefined); }} />
          </label>
          <TextField label="Document number" optional value={number} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNumber(e.target.value)} />
          <TextField label="Issue date" type="date" value={issued} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setIssued(e.target.value)} />
          <TextField label="Expiry date" type="date" value={expires} hint="Leave blank if it doesn’t expire." onChange={(e: React.ChangeEvent<HTMLInputElement>) => setExpires(e.target.value)} />
          {err && <p id="up-err" className="pf-note" role="alert">{err}</p>}
        </div>
      </Modal>

      <Modal open={!!fix} onClose={() => setFix(null)} title="Mark finding as fixed" description={fix?.f.text}
        footer={<><Button variant="secondary" onClick={() => setFix(null)}>Cancel</Button><Button icon="check" loading={fixing} onClick={resolve}>Mark fixed</Button></>}>
        <TextField label="What did you do to fix it?" multiline rows={4} value={resolution} error={fixErr} hint="HQ QA sees this note."
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => { setResolution(e.target.value); setFixErr(undefined); }} />
      </Modal>
    </PartnerShell>
  );
}
