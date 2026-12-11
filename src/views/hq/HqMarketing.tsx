'use client';
// HQ portal · Marketing: local promo approvals and the co-branded campaign templates
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { HqShell } from '@/components/Shells';
import { useToast } from '@/components/Toasts';
import { Button, EmptyState, Icon, Modal, Skeleton, StatusPill, TextField } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong, peso } from '@/lib/format';
import { api, type CampaignTemplate, type LocalPromo } from '@/services';
import '@/styles/pages/partnerportal.css';
import '@/styles/pages/hqcomply.css';
import { countHint, LIMITS } from '@/lib/limits';

const FIELD: Record<CampaignTemplate['fields'][number], string> = { price: 'Price', dates: 'Dates', hours: 'Hours', branch: 'Branch name' };
const range = (a: string, b: string) => `${dayLong(a)} to ${dayLong(b)}`;
const STATUS: Record<LocalPromo['status'], { label: string; tone: string; icon: string }> = {
  submitted: { label: 'Waiting', tone: 'info', icon: 'clock' },
  approved: { label: 'Approved', tone: 'success', icon: 'circle-check' },
  changes_requested: { label: 'Changes requested', tone: 'warning', icon: 'pencil' },
};

export default function HqMarketing() {
  useTitle('Marketing');
  const { can } = useAuth();
  const allowed = can('hq:approve');
  const toast = useToast();
  const { data: promos } = useApi(() => api.marketing.allPromos(), []);
  const { data: tmpl } = useApi(() => api.marketing.templates(), []);
  const [busy, setBusy] = useState<string | null>(null);
  const [changes, setChanges] = useState<LocalPromo | null>(null);
  const [note, setNote] = useState('');

  const byNew = (a: LocalPromo, b: LocalPromo) => +new Date(b.createdAt) - +new Date(a.createdAt);
  const waiting = (promos || []).filter((p) => p.status === 'submitted').sort(byNew);
  const done = (promos || []).filter((p) => p.status !== 'submitted').sort(byNew);
  const now = Date.now();

  const decide = async (p: LocalPromo, d: 'approved' | 'changes_requested', n?: string) => {
    setBusy(p.id);
    try {
      await api.marketing.decidePromo(p.id, d, n);
      toast({ tone: 'success', title: d === 'approved' ? `Promo approved for ${p.branchName}` : `Changes requested from ${p.branchName}`, description: d === 'approved' ? 'The branch can print and post it now.' : 'They see your note and can send it again.' });
      setChanges(null); setNote('');
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(null);
  };

  const promoDetails = (p: LocalPromo) => (
    <dl className="kv">
      <dt>Template</dt><dd>{p.title}</dd>
      {p.price != null && <><dt>Price</dt><dd>{peso(p.price)}</dd></>}
      {p.hours && <><dt>Hours</dt><dd>{p.hours}</dd></>}
      <dt>Runs</dt><dd>{range(p.startsAt, p.endsAt)}</dd>
      <dt>Requested by</dt><dd>{p.createdBy}, {dayLong(p.createdAt)}</dd>
    </dl>
  );

  return (
    <HqShell page="partnerportal" active="marketing" heading="Marketing">
      <div className="hq-pad hq-cx" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44, margin: 0 }}>Marketing</h1>
        <p style={{ margin: 0, fontSize: 15, maxWidth: 720 }}>Branches make local versions of HQ campaigns. Check each one against the price policy before it goes up.</p>

        <section className="tile" aria-labelledby="mk-wait">
          <div className="sec-head">
            <div><h2 id="mk-wait" className="serif">Local promos waiting for approval</h2><p className="muted">Newest first.</p></div>
            {promos && <p role="status" style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{waiting.length ? `${waiting.length} waiting` : 'All caught up'}</p>}
          </div>
          <p className="hint"><span aria-hidden="true" style={{ flex: 'none', display: 'inline-flex' }}><Icon name="info" size={18} /></span><span><b>Price policy:</b> discounts over 15% below the suggested price need a reason. Hours must be inside the branch’s opening hours.</span></p>
          {!allowed && <p id="why-promo" className="locked-note">Your role can see this but can’t approve promos. Ask an HQ manager.</p>}
          {!promos ? <Skeleton lines={5} /> : !waiting.length ? <EmptyState kind="done" compact icon="circle-check" title="Nothing waiting" description="New local promos from branches will show here." /> : (
            <ul className="cards">
              {waiting.map((p) => (
                <li key={p.id}>
                  <div><h3>{p.branchName}</h3><p className="meta">{p.branchId} · {p.id}</p></div>
                  <p style={{ fontWeight: 700, fontSize: 16 }}>“{p.headline}”</p>
                  {promoDetails(p)}
                  <div className="actions" style={{ marginTop: 'auto' }}>
                    <Button size="sm" icon="circle-check" disabled={!allowed} loading={busy === p.id} aria-describedby={allowed ? undefined : 'why-promo'} onClick={() => decide(p, 'approved')}>Approve<span className="sr-only"> promo for {p.branchName}</span></Button>
                    <Button size="sm" variant="secondary" icon="pencil" disabled={!allowed || busy === p.id} aria-describedby={allowed ? undefined : 'why-promo'} onClick={() => { setChanges(p); setNote(''); }}>Request changes<span className="sr-only"> from {p.branchName}</span></Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="tile" aria-labelledby="mk-done">
          <div className="sec-head"><div><h2 id="mk-done" className="serif">Approved and past promos</h2></div></div>
          {!promos ? <Skeleton lines={4} /> : !done.length ? <EmptyState kind="first-use" compact icon="bookmark" title="No decided promos yet" /> : (
            <ul className="list-rows">
              {done.map((p) => {
                const ended = +new Date(p.endsAt) < now;
                const s = ended && p.status === 'approved' ? { label: 'Ended', tone: 'neutral', icon: 'history' } : STATUS[p.status];
                return (
                  <li key={p.id} style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
                    <div className="grow" style={{ flex: '1 1 240px' }}>
                      <p style={{ margin: 0, fontWeight: 800 }}>{p.branchName} · {p.title}</p>
                      <p className="meta">“{p.headline}”{p.price != null ? ` · ${peso(p.price)}` : ''}{p.hours ? ` · ${p.hours}` : ''} · {range(p.startsAt, p.endsAt)}</p>
                      {p.note && <p className="meta"><b>Note to branch:</b> {p.note}</p>}
                    </div>
                    <StatusPill tone={s.tone} icon={s.icon} size="sm">{s.label}</StatusPill>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="tile" aria-labelledby="mk-tmpl">
          <div className="sec-head"><div><h2 id="mk-tmpl" className="serif">Campaign templates</h2><p className="muted">What branches can localise, and how many have.</p></div></div>
          {!tmpl ? <Skeleton lines={6} /> : !tmpl.length ? <EmptyState kind="first-use" compact icon="bookmark" title="No templates yet" /> : (
            <ul className="cards">
              {tmpl.map((t) => {
                const branches = new Set((promos || []).filter((p) => p.templateId === t.id).map((p) => p.branchId)).size;
                return (
                  <li key={t.id}>
                    <img className="tmpl-img" src={`${t.image}-640.webp`} alt="" loading="lazy" width={640} height={400} />
                    <div className="pill-row"><StatusPill tone="neutral" size="sm">{t.channel}</StatusPill></div>
                    <h3>{t.title}</h3>
                    <p style={{ fontWeight: 700 }}>“{t.headline}”</p>
                    <dl className="kv">
                      <dt>Runs</dt><dd>{range(t.startsAt, t.endsAt)}</dd>
                      <dt>Branches can change</dt><dd>{t.fields.map((f) => FIELD[f]).join(', ')}</dd>
                      <dt>Local versions</dt><dd>{branches === 0 ? 'None yet' : `${branches} ${branches === 1 ? 'branch' : 'branches'}`}</dd>
                    </dl>
                    <p className="meta"><b>Guidance:</b> {t.guidance}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <Modal open={!!changes} title="Request changes to this promo" description={changes ? `${changes.branchName}: “${changes.headline}”` : undefined} onClose={() => setChanges(null)}
        footer={<><Button variant="secondary" onClick={() => setChanges(null)}>Cancel</Button><Button loading={!!changes && busy === changes.id} onClick={() => changes && decide(changes, 'changes_requested', note.trim() || undefined)}>Send request</Button></>}>
        <TextField label="What needs to change?" maxLength={LIMITS.note} multiline rows={4} value={note} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value)} hint={countHint(note, LIMITS.note, "The branch sees this note. For example: the price is more than 15% below suggested, please add a reason.")} />
      </Modal>
    </HqShell>
  );
}
