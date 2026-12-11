'use client';
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { useToast } from '@/components/Toasts';
import { ApprovalTimeline, Button, Modal, TextField } from '@/ds';
import { dayLong } from '@/lib/format';
import type { FranchiseApplication } from '@/services';
import { countHint, LIMITS } from '@/lib/limits';

export const PKG: Record<FranchiseApplication['packageId'], string> = { counter: 'Counter', store: 'Store', depot: 'Depot' };
const ORDER = ['inquiry', 'discovery', 'site', 'agreement', 'opening'] as const;
const LABEL = { inquiry: 'Inquiry', discovery: 'Discovery call', site: 'Site approval', agreement: 'Agreement', opening: 'Opening' };

export function stepsFor(a: FranchiseApplication) {
  const at = ORDER.indexOf(a.stage);
  return ORDER.map((s, i) => {
    const h = a.history.find((x) => x.label.toLowerCase().startsWith(LABEL[s].toLowerCase().split(' ')[0]));
    const status = i < at ? 'done' : i === at ? (s === 'site' && a.siteStatus === 'changes_requested' ? 'returned' : 'current') : 'pending';
    const waitDays = Math.max(0, Math.round((Date.now() - +new Date(a.history[a.history.length - 1]?.at || a.createdAt)) / 864e5));
    return {
      label: i === 0 ? `Inquiry · ${PKG[a.packageId]} package` : LABEL[s],
      actor: i === 0 ? a.name : h?.actor,
      time: i === 0 ? a.city : h ? dayLong(h.at) : undefined,
      sla: status === 'current' ? `waiting ${waitDays} day${waitDays === 1 ? '' : 's'}` : undefined,
      status,
    };
  });
}

/** Approve site / Request changes, with the permission check explained for view-only roles. */
export function SiteDecision({ app, onDecide }: { app: FranchiseApplication; onDecide: (d: 'approved' | 'changes_requested', note?: string) => Promise<unknown> }) {
  const { can } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const allowed = can('hq:approve');
  const waiting = app.stage === 'site' && app.siteStatus !== 'changes_requested';
  if (!waiting) return null;
  const run = async (d: 'approved' | 'changes_requested', n?: string) => {
    setBusy(true);
    try {
      await onDecide(d, n);
      toast({ tone: 'success', title: d === 'approved' ? `Site approved for ${app.name}` : `Changes requested from ${app.name}`, description: d === 'approved' ? 'Moved to Agreement.' : undefined });
      setOpen(false); setNote('');
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(false);
  };
  return (
    <>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button icon="circle-check" disabled={!allowed} loading={busy} aria-describedby={allowed ? undefined : `why-${app.id}`} onClick={() => run('approved')}>Approve site</Button>
        <Button variant="secondary" disabled={!allowed || busy} aria-describedby={allowed ? undefined : `why-${app.id}`} onClick={() => setOpen(true)}>Request changes</Button>
      </div>
      {!allowed && <p id={`why-${app.id}`} className="locked-note">Your role can see the pipeline but can’t approve sites. Ask an HQ manager.</p>}
      <Modal open={open} title="Request changes to the site" description={`${app.name}, ${app.city}`} onClose={() => setOpen(false)}
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button loading={busy} onClick={() => run('changes_requested', note.trim() || undefined)}>Send request</Button></>}>
        <TextField label="What needs to change?" maxLength={LIMITS.note} multiline rows={4} value={note} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value)} hint={countHint(note, LIMITS.note, "The applicant sees this note.")} />
      </Modal>
    </>
  );
}

export function Timeline({ app }: { app: FranchiseApplication }) {
  return <ApprovalTimeline steps={stepsFor(app)} label={`Steps for ${app.name}`} />;
}
