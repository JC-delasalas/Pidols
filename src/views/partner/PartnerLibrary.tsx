'use client';
// Partner app · SOPs, manuals, recipes and brand assets from HQ, with acknowledgements.
import { useState } from 'react';
import { PartnerShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, ChipGroup, EmptyState, Skeleton, StatusPill, TextField } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { api, type LibraryCategory, type LibraryDoc } from '@/services';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerfranchise.css';
import { ShowMore } from '@/components/ui/ShowMore';

const CATEGORIES: LibraryCategory[] = ['Operations', 'Recipes and specs', 'Food safety', 'Brand', 'Templates', 'Policies'];

/** Brand assets and printables are files; the download is mocked until the file server is connected. */
export function useMockDownload() {
  const toast = useToast();
  return (d: LibraryDoc) => toast({ tone: 'info', title: 'Download starts when the file server is connected', description: `${d.title}${d.size ? `, ${d.size}` : ''}.` });
}

function DocCard({ d, onDownload }: { d: LibraryDoc; onDownload: (d: LibraryDoc) => void }) {
  const guide = d.format === 'Guide';
  return (
    <li className="pf-item">
      <div className="pf-row pf-row--between">
        <a className="pf-doc-title" href={`/partner/library/${d.id}`}>{d.title}</a>
        {d.mustAcknowledge && (d.acknowledged
          ? <StatusPill tone="success" icon="circle-check" size="sm">Acknowledged</StatusPill>
          : <StatusPill tone="warning" icon="bookmark" size="sm">Read and acknowledge</StatusPill>)}
      </div>
      <p className="pf-sub">{d.category} · Version {d.version} · Updated {dayLong(d.updatedAt)} · {d.format}{d.size ? `, ${d.size}` : ''}</p>
      <p style={{ margin: 0, fontSize: 14 }}>{d.summary}</p>
      {d.changeNote && <p className="pf-note pf-note--info"><b>New version:</b> {d.changeNote}</p>}
      <div className="pf-row">
        {guide
          ? <Button variant="secondary" size="sm" href={`/partner/library/${d.id}`} iconRight="chevron-right" aria-label={`Open ${d.title}`}>Open</Button>
          : <Button variant="secondary" size="sm" icon="download" aria-label={`Download ${d.title}`} onClick={() => onDownload(d)}>Download</Button>}
      </div>
    </li>
  );
}

export default function PartnerLibrary() {
  useTitle('SOPs and brand');
  const { data: docs } = useApi(() => api.library.docs(), []);
  const download = useMockDownload();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');

  const all = docs || [];
  const toAck = all.filter((d) => d.mustAcknowledge && !d.acknowledged);
  const term = q.trim().toLowerCase();
  const shown = all.filter((d) => (cat === 'all' || d.category === cat) && (!term || `${d.title} ${d.summary} ${d.category}`.toLowerCase().includes(term)));
  const cats = CATEGORIES.filter((c) => all.some((d) => d.category === c));

  return (
    <PartnerShell page="partnertoday" active="more" title="SOPs and brand" subtitle="From HQ">
      <section aria-labelledby="lb-h" className="pf-hero">
        <h1 id="lb-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>SOPs and brand</h1>
        <p>Manuals, recipes, food safety, brand assets and templates. Always the latest version from HQ.</p>
      </section>

      {docs && toAck.length > 0 && (
        <section className="card" aria-labelledby="ack-h" style={{ border: '2px solid #f0b04f' }}>
          <h2 id="ack-h" className="serif pf-h2">Needs your acknowledgement</h2>
          <p className="pf-sub">Read {toAck.length === 1 ? 'this' : 'these'} and confirm you understand. HQ tracks who has.</p>
          <ul className="pf-list">{toAck.map((d) => <DocCard key={d.id} d={d} onDownload={download} />)}</ul>
        </section>
      )}

      <section className="card" aria-labelledby="all-h">
        <h2 id="all-h" className="serif pf-h2">All documents</h2>
        <TextField label="Search documents" type="search" icon="search" value={q} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} />
        <ChipGroup label="Category" value={cat} onChange={setCat} options={[{ value: 'all', label: 'All' }, ...cats.map((c) => ({ value: c, label: c }))]} />
        <p className="pf-sub" role="status">{docs ? `${shown.length} ${shown.length === 1 ? 'document' : 'documents'}` : 'Loading…'}</p>
        {!docs ? <Skeleton lines={6} /> : !shown.length ? (
          <EmptyState compact kind="no-results" title="No documents match" description="Try another word or pick All."
            action={<Button variant="secondary" onClick={() => { setQ(''); setCat('all'); }}>Clear search</Button>} />
        ) : (
          <ShowMore as="ul" className="pf-list" initial={5} noun="documents">{shown.map((d) => <DocCard key={d.id} d={d} onDownload={download} />)}</ShowMore>
        )}
      </section>
    </PartnerShell>
  );
}
