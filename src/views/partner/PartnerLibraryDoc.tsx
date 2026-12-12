'use client';
// Partner app · One SOP or brand document, with the "I've read and understood this" acknowledgement.
import { useState } from 'react';
import { PartnerShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, EmptyState, Icon, Skeleton, StatusPill } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { useParams } from '@/lib/router';
import { api } from '@/services';
import { useMockDownload } from './PartnerLibrary';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerfranchise.css';

export default function PartnerLibraryDoc() {
  const { id = '' } = useParams<{ id: string }>();
  const { data: d, loading } = useApi(() => api.library.doc(id), [id]);
  useTitle(d ? d.title : 'Document');
  const toast = useToast();
  const download = useMockDownload();
  const [busy, setBusy] = useState(false);

  const ack = async () => {
    setBusy(true);
    try {
      await api.library.acknowledge(id);
      toast({ tone: 'success', title: 'Acknowledged', description: 'HQ can see you’ve read this version. Salamat!' });
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(false);
  };

  const back = <a className="pf-back" href="/partner/library"><Icon name="chevron-left" size={18} />Back to SOPs and brand</a>;

  if (!d) {
    return (
      <PartnerShell page="partnertoday" active="more" title="Document" subtitle="SOPs and brand">
        <section aria-labelledby="doc-h" className="pf-hero">
          {back}
          <h1 id="doc-h" className="disp" style={{ fontSize: 34, color: 'var(--flour)' }}>{loading ? 'Loading document…' : 'Document not found'}</h1>
        </section>
        {loading ? <section className="card" aria-label="Loading"><Skeleton lines={8} /></section> : (
          <EmptyState kind="no-results" title="We can’t find this document" description="HQ may have removed it, or it isn’t shared with your role."
            action={<Button href="/partner/library">See all documents</Button>} />
        )}
      </PartnerShell>
    );
  }

  return (
    <PartnerShell page="partnertoday" active="more" title="Document" subtitle={d.category}>
      <section aria-labelledby="doc-h" className="pf-hero">
        {back}
        <h1 id="doc-h" className="disp" style={{ fontSize: 34, color: 'var(--flour)' }}>{d.title}</h1>
        <p>Version {d.version} · Updated {dayLong(d.updatedAt)} · {d.format}{d.size ? `, ${d.size}` : ''}</p>
      </section>

      {d.changeNote && (
        <section className="card" aria-labelledby="chg-h">
          <h2 id="chg-h" className="serif pf-h2">What changed in version {d.version}</h2>
          <p style={{ margin: 0 }}>{d.changeNote}</p>
        </section>
      )}

      <article className="card pf-article" aria-labelledby="doc-h">
        <p style={{ fontWeight: 600 }}>{d.summary}</p>
        {d.sections?.map((s) => (
          <div key={s.heading} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h2 className="serif">{s.heading}</h2>
            {s.body.split(/\n+/).map((para, k) => <p key={k}>{para}</p>)}
          </div>
        ))}
        {d.format !== 'Guide' && (
          <div><Button variant="secondary" icon="download" onClick={() => download(d)}>Download {d.format === 'Image pack' ? 'the pack' : 'the file'}</Button></div>
        )}
      </article>

      {d.mustAcknowledge && (
        <section className="card" aria-labelledby="ack-h">
          <h2 id="ack-h" className="serif pf-h2">Your acknowledgement</h2>
          <div role="status">
            {d.acknowledged ? (
              <StatusPill tone="success" icon="circle-check">Acknowledged, version {d.version}</StatusPill>
            ) : (
              <p className="pf-sub">HQ asks everyone to confirm they’ve read this version.</p>
            )}
          </div>
          {!d.acknowledged && <div><Button icon="check" loading={busy} onClick={ack}>I’ve read and understood this</Button></div>}
        </section>
      )}
    </PartnerShell>
  );
}
