'use client';
// HQ portal · SOPs and brand library: versions, acknowledgement rates and publishing new versions
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { HqShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, EmptyState, Modal, ProgressBar, Select, Skeleton, StatusPill, Switch, TextField } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { api, type LibraryCategory, type LibraryDoc } from '@/services';
import '@/styles/pages/partnerportal.css';
import '@/styles/pages/hqcomply.css';
import { ShowMore } from '@/components/ui/ShowMore';

const CATS: LibraryCategory[] = ['Operations', 'Recipes and specs', 'Food safety', 'Brand', 'Templates', 'Policies'];
const AUD: Record<LibraryDoc['audience'], string> = { all: 'Everyone', franchisee: 'Franchisees' };

/** Suggest the next version number: 4.2 → 4.3, 2026.1 → 2026.2. */
function bump(v: string) {
  const m = v.match(/^(.*?)(\d+)$/);
  return m ? m[1] + (Number(m[2]) + 1) : v + '.1';
}

export default function HqLibrary() {
  useTitle('SOPs and brand');
  const { can } = useAuth();
  const allowed = can('hq:approve');
  const { data: docs } = useApi(() => api.library.docs(), []);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [pub, setPub] = useState<LibraryDoc | null>(null);
  const term = q.trim().toLowerCase();
  const rows = (docs || []).filter((d) => (cat === 'all' || d.category === cat) && (!term || `${d.title} ${d.summary} ${d.category}`.toLowerCase().includes(term)))
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
  const mustAck = (docs || []).filter((d) => d.mustAcknowledge);
  const avgAck = mustAck.length ? mustAck.reduce((a, d) => a + (d.ackRate || 0), 0) / mustAck.length : 0;
  const lowAck = mustAck.filter((d) => (d.ackRate || 0) < .8).length;

  return (
    <HqShell page="partnerportal" active="library" heading="SOPs and brand">
      <div className="hq-pad hq-cx" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44, margin: 0 }}>SOPs and brand</h1>
        <p style={{ margin: 0, fontSize: 15, maxWidth: 720 }}>The manuals, recipes and brand files every branch works from. Publish a new version when something changes and ask people to read it again.</p>
        {!allowed && <p id="why-pub" className="locked-note">Your role can see this but can’t publish new versions. Ask an HQ manager.</p>}

        {!docs ? <Skeleton lines={3} /> : (
          <ul className="tiles" aria-label="Library at a glance">
            <li><p className="t-label">Documents</p><p className="t-num">{docs.length}</p><p className="t-sub">Across {new Set(docs.map((d) => d.category)).size} categories</p></li>
            <li><p className="t-label">Must acknowledge</p><p className="t-num">{mustAck.length}</p><p className="t-sub">People confirm they read them</p></li>
            <li><p className="t-label">Average acknowledged</p><p className="t-num">{Math.round(avgAck * 100)}%</p><p className="t-sub">Of the people who must</p></li>
            <li><p className="t-label">Below 80% acknowledged</p><p className="t-num">{lowAck}</p><p className="t-sub">Worth a reminder</p></li>
          </ul>
        )}

        <div className="filters">
          <div className="grow"><TextField label="Search the library" icon="search" type="search" value={q} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} hint="Title or summary" /></div>
          <div className="sel"><Select label="Category" value={cat} onChange={(v: string) => setCat(v)} options={[{ value: 'all', label: 'All categories' }, ...CATS.map((c) => ({ value: c, label: c }))]} /></div>
        </div>
        <p role="status" aria-live="polite" style={{ margin: 0, fontSize: 14 }}>{docs ? `Showing ${rows.length} of ${docs.length} documents` : ''}</p>

        <section className="tile" aria-labelledby="lib-h">
          <h2 id="lib-h" className="serif" style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Documents</h2>
          {!docs ? <Skeleton lines={8} /> : !rows.length ? <EmptyState kind="no-results" compact icon="search" title="No documents match" description="Try another word or category." /> : (
            <ShowMore as="ul" className="cards" initial={6} noun="documents">
              {rows.map((d) => {
                const rate = Math.round((d.ackRate || 0) * 100);
                return (
                  <li key={d.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                      <h3>{d.title}</h3>
                      <StatusPill tone="neutral" size="sm">v{d.version}</StatusPill>
                    </div>
                    <dl className="kv">
                      <dt>Category</dt><dd>{d.category}</dd>
                      <dt>For</dt><dd>{AUD[d.audience]}</dd>
                      <dt>Format</dt><dd>{d.format}{d.size ? `, ${d.size}` : ''}</dd>
                      <dt>Updated</dt><dd>{dayLong(d.updatedAt)}</dd>
                      <dt>Must read</dt><dd>{d.mustAcknowledge ? 'Yes, everyone acknowledges' : 'No'}</dd>
                    </dl>
                    {d.changeNote && <p className="meta"><b>What changed:</b> {d.changeNote}</p>}
                    {d.mustAcknowledge
                      ? <ProgressBar value={rate} max={100} size="sm" tone={rate >= 90 ? 'success' : rate >= 70 ? 'warning' : 'danger'} label={`${rate}% acknowledged v${d.version}`} showValue />
                      : <p className="meta">No acknowledgement needed.</p>}
                    <details>
                      <summary>Read the summary{d.sections?.length ? ` and ${d.sections.length} sections` : ''}<span className="sr-only"> of {d.title}</span></summary>
                      <p>{d.summary}</p>
                      {d.sections?.map((s) => <div key={s.heading}><h4>{s.heading}</h4><p>{s.body}</p></div>)}
                    </details>
                    <div style={{ marginTop: 'auto' }}>
                      <Button size="sm" variant="secondary" icon="upload" disabled={!allowed} aria-describedby={allowed ? undefined : 'why-pub'} onClick={() => setPub(d)}>Publish new version<span className="sr-only"> of {d.title}</span></Button>
                    </div>
                  </li>
                );
              })}
            </ShowMore>
          )}
        </section>
      </div>
      {pub && <Publish doc={pub} onClose={() => setPub(null)} />}
    </HqShell>
  );
}

function Publish({ doc, onClose }: { doc: LibraryDoc; onClose: () => void }) {
  const toast = useToast();
  const [version, setVersion] = useState(bump(doc.version));
  const [change, setChange] = useState('');
  const [again, setAgain] = useState(doc.mustAcknowledge);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | undefined>();
  const save = async () => {
    if (!version.trim()) { setErr('Enter a version number.'); return; }
    if (version.trim() === doc.version) { setErr(`Use a number other than ${doc.version}.`); return; }
    setErr(undefined); setBusy(true);
    try {
      await api.library.publish(doc.id, { version: version.trim(), changeNote: change, mustAcknowledge: again });
      toast({ tone: 'success', title: `${doc.title} v${version.trim()} published`, description: again ? 'Everyone will be asked to read and acknowledge it again.' : 'Branches see the new version now.' });
      onClose();
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(false);
  };
  return (
    <Modal open title="Publish a new version" description={`${doc.title}, now v${doc.version}`} onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={busy} icon="upload" onClick={save}>Publish</Button></>}>
      <div className="hq-cx-modal">
        <TextField label="New version number" value={version} error={err} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVersion(e.target.value)} />
        <TextField label="What changed" multiline rows={4} value={change} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setChange(e.target.value)} hint="One or two lines. Branches see this at the top of the document." />
        <Switch label="Everyone must acknowledge again" description="Resets the acknowledgement rate to zero for this version." checked={again} onChange={(v: boolean) => setAgain(v)} />
      </div>
    </Modal>
  );
}
