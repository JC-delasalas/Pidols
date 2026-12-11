'use client';
// Partner app · Marketing: HQ-approved campaigns and local versions, leads, and local customers.
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { PartnerShell } from '@/components/Shells';
import { useToast } from '@/components/Toasts';
import { Button, EmptyState, Icon, Modal, ProgressBar, Select, Skeleton, StatusPill, Tabs, TextField } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong, pesoWhole } from '@/lib/format';
import { api, type CampaignTemplate, type Lead, type LocalPromo } from '@/services';
import { BranchSwitcher } from './BranchSwitcher';
import { useBranchId } from './common';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerbiz.css';
import { countHint, LIMITS } from '@/lib/limits';

const LEAD_STATUS: { value: Lead['status']; label: string }[] = [
  { value: 'new', label: 'New' }, { value: 'contacted', label: 'Contacted' }, { value: 'quoted', label: 'Quoted' }, { value: 'won', label: 'Won' }, { value: 'lost', label: 'Lost' },
];
const LEAD_KINDS: Lead['kind'][] = ['Catering', 'Corporate order', 'School or office', 'Event'];
const ymd = (iso: string) => iso.slice(0, 10);
const toIso = (d: string) => new Date(d + 'T00:00:00').toISOString();

function fill(text: string, v: { price?: string; hours?: string; branch: string }) {
  return text
    .replace(/\{price\}/g, v.price ? pesoWhole(Number(v.price)) : '[price]')
    .replace(/\{hours\}/g, v.hours?.trim() || '[hours]')
    .replace(/\{branch\}/g, v.branch);
}

function PromoPill({ p }: { p: LocalPromo }) {
  if (p.status === 'approved') return <StatusPill status="approved" size="sm" />;
  if (p.status === 'changes_requested') return <StatusPill tone="warning" icon="pencil" size="sm">Changes requested</StatusPill>;
  return <StatusPill tone="info" icon="clock" size="sm">Waiting for HQ</StatusPill>;
}

export default function PartnerMarketing() {
  useTitle('Marketing');
  const { can } = useAuth();
  const toast = useToast();
  const branchId = useBranchId();
  const operate = can('branch:operate');
  const { data: branches } = useApi(() => api.catalog.branches(), []);
  const { data: templates } = useApi(() => api.marketing.templates(), []);
  const { data: promos } = useApi(() => api.marketing.promos(branchId), [branchId]);
  const { data: leads } = useApi(() => api.marketing.leads(branchId), [branchId]);
  const { data: crm } = useApi(() => api.marketing.customers(branchId), [branchId]);
  const branchName = branches?.find((b) => b.id === branchId)?.name || branchId;
  const [tab, setTab] = useState('campaigns');

  // Local version of a template
  const [tpl, setTpl] = useState<CampaignTemplate | null>(null);
  const [price, setPrice] = useState('');
  const [hours, setHours] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [promoErr, setPromoErr] = useState<string>();
  const [saving, setSaving] = useState(false);

  // New lead
  const [leadOpen, setLeadOpen] = useState(false);
  const [lead, setLead] = useState({ name: '', contact: '', kind: LEAD_KINDS[0] as Lead['kind'], value: '', note: '' });
  const [leadErr, setLeadErr] = useState<{ field?: string; msg: string }>();

  function startPromo(t: CampaignTemplate) {
    setTpl(t); setPrice(''); setHours(''); setStart(ymd(t.startsAt)); setEnd(ymd(t.endsAt)); setPromoErr(undefined);
  }
  async function sendPromo() {
    if (!tpl) return;
    if (tpl.fields.includes('price') && !(Number(price) > 0)) { setPromoErr('Enter the promo price.'); return; }
    if (tpl.fields.includes('hours') && !hours.trim()) { setPromoErr('Enter the hours.'); return; }
    if (!start || !end || end < start) { setPromoErr('The end date must be on or after the start date.'); return; }
    setSaving(true);
    try {
      await api.marketing.createPromo({
        branchId, templateId: tpl.id, headline: fill(tpl.headline, { price, hours, branch: branchName }),
        price: tpl.fields.includes('price') ? Number(price) : undefined, hours: tpl.fields.includes('hours') ? hours.trim() : undefined,
        startsAt: toIso(start), endsAt: toIso(end),
      });
      toast({ tone: 'success', title: 'Sent to HQ for approval', description: 'You’ll see the decision under “Your promos”.' });
      setTpl(null);
    } catch (e) {
      setPromoErr((e as Error).message);
      toast({ tone: 'danger', title: (e as Error).message });
    } finally { setSaving(false); }
  }

  async function setStatus(l: Lead, status: string) {
    try { await api.marketing.setLeadStatus(l.id, status as Lead['status']); toast({ tone: 'success', title: `${l.name}: ${LEAD_STATUS.find((s) => s.value === status)?.label}` }); }
    catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
  }
  async function addLead() {
    if (!lead.name.trim()) { setLeadErr({ field: 'name', msg: 'Enter who the lead is.' }); return; }
    if (!lead.contact.trim()) { setLeadErr({ field: 'contact', msg: 'Enter a mobile number or email.' }); return; }
    setSaving(true);
    try {
      await api.marketing.addLead({ branchId, name: lead.name, contact: lead.contact, kind: lead.kind, value: lead.value ? Number(lead.value) : undefined, note: lead.note.trim() || undefined });
      toast({ tone: 'success', title: 'Lead added' });
      setLeadOpen(false);
    } catch (e) {
      setLeadErr({ msg: (e as Error).message });
    } finally { setSaving(false); }
  }

  const vals = { price, hours, branch: branchName };

  const campaigns = (
    <div className="pb-stack" style={{ paddingTop: 12 }}>
      <section aria-labelledby="tpl-h" className="pb-stack">
        <h2 id="tpl-h" className="serif pb-h2">Approved campaigns</h2>
        <p className="pb-sub">Made by HQ. Make a local version with your price, hours and dates; HQ approves it before it goes out.</p>
        {!templates ? <Skeleton lines={6} /> : (
          <ul className="pb-list">
            {templates.map((t) => (
              <li key={t.id} className="pb-box">
                <img className="pb-promo-img" src={`${t.image}-640.webp`} alt="" loading="lazy" />
                <h3 className="pb-h3">{t.title}</h3>
                <span className="pb-meta">{t.channel}, {dayLong(t.startsAt)} to {dayLong(t.endsAt)}</span>
                <p style={{ margin: 0 }}><b>{fill(t.headline, { branch: branchName })}</b> {fill(t.body, { branch: branchName })}</p>
                <p className="pb-note"><b>How to use it:</b> {t.guidance}</p>
                <div className="pb-actions"><Button size="sm" variant="primary" icon="copy" onClick={() => startPromo(t)}>Make a local version<span className="sr-only"> of {t.title}</span></Button></div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="promo-h" className="pb-stack">
        <h2 id="promo-h" className="serif pb-h2">Your promos</h2>
        {!promos ? <Skeleton lines={3} /> : !promos.length ? <p className="pb-sub">No local promos yet.</p> : (
          <ul className="list-rows">
            {promos.map((p) => (
              <li key={p.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                <div className="pb-row">
                  <span className="pb-grow"><b>{p.title}</b><br /><span className="pb-meta">{dayLong(p.startsAt)} to {dayLong(p.endsAt)}{p.price ? `, ${pesoWhole(p.price)}` : ''}{p.hours ? `, ${p.hours}` : ''}</span></span>
                  <PromoPill p={p} />
                </div>
                <span>“{p.headline}”</span>
                {p.status === 'changes_requested' && p.note && <p className="pb-reply"><b>HQ says:</b> {p.note}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );

  const leadsPanel = (
    <section aria-labelledby="lead-h" className="pb-stack" style={{ paddingTop: 12 }}>
      <div className="pb-row">
        <h2 id="lead-h" className="serif pb-h2 pb-grow">Leads</h2>
        {operate && <Button size="sm" variant="primary" icon="plus" onClick={() => { setLead({ name: '', contact: '', kind: LEAD_KINDS[0], value: '', note: '' }); setLeadErr(undefined); setLeadOpen(true); }}>Add lead</Button>}
      </div>
      {!operate && <p className="locked-note"><Icon name="lock" size={16} />Only the franchisee and branch team can update leads.</p>}
      {!leads ? <Skeleton lines={4} /> : !leads.length ? <EmptyState compact icon="users" title="No leads yet" description="Add catering, office and event enquiries so nobody gets forgotten." /> : (
        <>
          <p className="pb-sub" role="status">{leads.filter((l) => !['won', 'lost'].includes(l.status)).length} open, worth {pesoWhole(leads.filter((l) => !['won', 'lost'].includes(l.status)).reduce((a, l) => a + (l.value || 0), 0))}</p>
          <ul className="pb-list">
            {leads.map((l) => (
              <li key={l.id} className="pb-box">
                <div className="pb-row">
                  <span className="pb-grow"><b>{l.name}</b><br /><span className="pb-meta">{l.kind}, {l.contact}, added {dayLong(l.createdAt)}</span></span>
                  {l.value != null && <b className="num">{pesoWhole(l.value)}</b>}
                </div>
                {l.note && <p style={{ margin: 0 }}>{l.note}</p>}
                {operate
                  ? <Select label={`Status for ${l.name}`} options={LEAD_STATUS} value={l.status} onChange={(v: string) => setStatus(l, v)} />
                  : <span>Status: <b>{LEAD_STATUS.find((s) => s.value === l.status)?.label}</b></span>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );

  const customersPanel = (
    <section aria-labelledby="cust-h" className="pb-stack" style={{ paddingTop: 12 }}>
      <h2 id="cust-h" className="serif pb-h2">Customers at {branchName}</h2>
      {!crm ? <Skeleton lines={4} /> : !crm.members ? <EmptyState compact icon="users" title="No customers yet" description="Bread Club members show up here once the branch opens." /> : (
        <>
          <dl className="pb-stat">
            <div><dt>Bread Club members</dt><dd>{crm.members.toLocaleString('en-PH')}</dd></div>
            <div><dt>New this month</dt><dd>{crm.newThisMonth.toLocaleString('en-PH')}</dd></div>
            <div><dt>Repeat customers</dt><dd>{Math.round(crm.repeatRate * 100)}%</dd></div>
          </dl>
          <h3 className="pb-h3">Top products</h3>
          <div className="pb-stack">
            {crm.topProducts.map((p) => <ProgressBar key={p.name} value={Math.round(p.share * 100)} max={100} size="sm" label={`${p.name}: ${Math.round(p.share * 100)}% of sales`} />)}
          </div>
        </>
      )}
    </section>
  );

  return (
    <PartnerShell page="partnertoday" active="more" title="Marketing" subtitle="Campaigns, leads, customers">
      <section aria-labelledby="mk-h" className="pb-hero">
        <h1 id="mk-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>Marketing</h1>
        <p>HQ-approved campaigns, your local promos, catering leads and your regulars.</p>
        <BranchSwitcher tone="dark" />
      </section>

      <div className="card">
        <Tabs label="Marketing" variant="pill" value={tab} onChange={setTab} tabs={[
          { id: 'campaigns', label: 'Campaigns', content: campaigns },
          { id: 'leads', label: 'Leads', count: leads?.filter((l) => l.status === 'new').length || undefined, content: leadsPanel },
          { id: 'customers', label: 'Customers', content: customersPanel },
        ]} />
      </div>

      <Modal open={!!tpl} onClose={() => setTpl(null)} title={tpl ? `Local version: ${tpl.title}` : 'Local version'}
        description="Only the fields HQ allows can change. It goes to HQ for approval."
        footer={<><Button variant="ghost" onClick={() => setTpl(null)}>Cancel</Button><Button variant="primary" loading={saving} onClick={sendPromo}>Send for approval</Button></>}>
        {tpl && (
          <div className="pb-stack">
            <dl className="kv"><dt>Branch</dt><dd>{branchName}</dd><dt>Channel</dt><dd>{tpl.channel}</dd></dl>
            {tpl.fields.includes('price') && <TextField label="Promo price (₱)" type="number" inputMode="decimal" min={1} max={100000} value={price} onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setPrice(e.target.value); setPromoErr(undefined); }} />}
            {tpl.fields.includes('hours') && <TextField label="Hours" maxLength={LIMITS.short} hint="For example 5:00 AM to 9:00 AM" value={hours} onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setHours(e.target.value); setPromoErr(undefined); }} />}
            {tpl.fields.includes('dates') ? (
              <div className="pb-row">
                <label className="pb-date">Starts<input type="date" value={start} onChange={(e) => { setStart(e.target.value); setPromoErr(undefined); }} /></label>
                <label className="pb-date">Ends<input type="date" value={end} min={start} onChange={(e) => { setEnd(e.target.value); setPromoErr(undefined); }} /></label>
              </div>
            ) : <p className="pb-sub">Runs {dayLong(tpl.startsAt)} to {dayLong(tpl.endsAt)}, set by HQ.</p>}
            <div className="pb-preview" aria-live="polite">
              <span className="pb-meta">Preview</span>
              <b>{fill(tpl.headline, vals)}</b>
              <span>{fill(tpl.body, vals)}</span>
            </div>
            {promoErr && <p className="pb-err" role="alert">{promoErr}</p>}
          </div>
        )}
      </Modal>

      <Modal open={leadOpen} onClose={() => setLeadOpen(false)} title="Add lead" description={`For ${branchName}.`}
        footer={<><Button variant="ghost" onClick={() => setLeadOpen(false)}>Cancel</Button><Button variant="primary" loading={saving} onClick={addLead}>Add lead</Button></>}>
        <div className="pb-stack">
          <TextField label="Who" maxLength={LIMITS.name} hint="A person, company, school or event" value={lead.name} error={leadErr?.field === 'name' ? leadErr.msg : undefined}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setLead({ ...lead, name: e.target.value }); setLeadErr(undefined); }} />
          <TextField label="Mobile or email" maxLength={LIMITS.short} value={lead.contact} error={leadErr?.field === 'contact' ? leadErr.msg : undefined}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setLead({ ...lead, contact: e.target.value }); setLeadErr(undefined); }} />
          <Select label="Kind" options={LEAD_KINDS.map((k) => ({ value: k, label: k }))} value={lead.kind} onChange={(v: string) => setLead({ ...lead, kind: v as Lead['kind'] })} />
          <TextField label="Estimated value (₱)" optional type="number" inputMode="decimal" min={0} max={100000000} value={lead.value} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLead({ ...lead, value: e.target.value })} />
          <TextField label="Note" maxLength={LIMITS.note} optional multiline rows={3} value={lead.note} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLead({ ...lead, note: e.target.value })} hint={countHint(lead.note, LIMITS.note)} />
          {leadErr && !leadErr.field && <p className="pb-err" role="alert">{leadErr.msg}</p>}
        </div>
      </Modal>
    </PartnerShell>
  );
}
