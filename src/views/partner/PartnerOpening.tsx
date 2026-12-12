'use client';
// Partner app · Opening checklist for a pre-opening branch: every step to opening day, by phase.
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { PartnerShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, EmptyState, Icon, ProgressBar, Skeleton, StatusPill } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { api, type OnboardingTask } from '@/services';
import { BranchSwitcher } from './BranchSwitcher';
import { useBranchId } from './common';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerbiz.css';

const PHASES: OnboardingTask['phase'][] = ['Agreement', 'Site and build', 'Permits', 'Team and training', 'Launch'];
const DAY = 864e5;

function TaskPill({ t }: { t: OnboardingTask }) {
  if (t.status === 'done') return <StatusPill tone="success" icon="circle-check" size="sm">Done</StatusPill>;
  if (t.status === 'submitted') return <StatusPill tone="info" icon="clock" size="sm">Waiting for HQ</StatusPill>;
  if (t.owner === 'hq') return <StatusPill tone="info" icon="building-2" size="sm">Waiting for HQ</StatusPill>;
  return <StatusPill tone="neutral" size="sm">To do</StatusPill>;
}

export default function PartnerOpening() {
  useTitle('Opening checklist');
  const { can } = useAuth();
  const toast = useToast();
  const branchId = useBranchId();
  const finance = can('branch:finance');
  const { data: tasks } = useApi(() => api.onboarding.tasks(branchId), [branchId]);
  const { data: branches } = useApi(() => api.catalog.branches(), []);
  const branchName = branches?.find((b) => b.id === branchId)?.name || branchId;
  const [files, setFiles] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const list = tasks || [];
  const done = list.filter((t) => t.status === 'done').length;
  const grand = list.find((t) => t.title === 'Grand opening');
  const daysLeft = grand ? Math.ceil((+new Date(grand.dueAt) - Date.now()) / DAY) : null;
  const mineLeft = list.filter((t) => t.owner === 'franchisee' && t.status === 'todo').length;

  async function submit(t: OnboardingTask) {
    const file = files[t.id];
    if (t.needsUpload && !file) { toast({ tone: 'warning', title: 'Choose the file for this step first.' }); return; }
    setBusy(t.id);
    try {
      await api.onboarding.submit(t.id, t.needsUpload ? file : undefined);
      toast({ tone: 'success', title: t.needsUpload ? 'Sent to HQ' : 'Step done', description: t.needsUpload ? 'HQ will check the file and mark the step done.' : t.title });
      setFiles((f) => { const n = { ...f }; delete n[t.id]; return n; });
    } catch (e) {
      toast({ tone: 'danger', title: (e as Error).message });
    } finally { setBusy(null); }
  }

  return (
    <PartnerShell page="partnertoday" active="more" title="Opening checklist" subtitle={branchName}>
      <section aria-labelledby="op-h" className="pb-hero">
        <h1 id="op-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>Opening checklist</h1>
        <BranchSwitcher tone="dark" />
        {!tasks ? <Skeleton lines={2} /> : list.length > 0 && (
          <div role="status" className="pb-stack">
            {daysLeft != null && (
              <p className="pb-big" style={{ color: 'var(--butter)' }}>
                {daysLeft > 0 ? `${daysLeft} day${daysLeft === 1 ? '' : 's'}` : daysLeft === 0 ? 'Today!' : 'Opening day has passed'}
                {daysLeft > 0 && <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--flour)' }}> to opening</span>}
              </p>
            )}
            {grand && <p>Target opening {dayLong(grand.dueAt)}. {mineLeft ? `${mineLeft} step${mineLeft === 1 ? '' : 's'} left for you.` : 'Nothing left for you right now.'}</p>}
            <div style={{ background: '#fbf5ee', borderRadius: 14, padding: '10px 12px', color: 'var(--oven)' }}>
              <ProgressBar value={done} max={Math.max(list.length, 1)} label={`${done} of ${list.length} steps done`} showValue />
            </div>
          </div>
        )}
      </section>

      {tasks && !list.length && (
        <div className="card">
          <EmptyState kind="done" icon="store" title={`${branchName} is already open`} description="There’s no opening checklist for this branch. Kain na!" />
        </div>
      )}

      {list.length > 0 && !finance && <p className="locked-note"><Icon name="lock" size={16} />Only the franchisee can mark opening steps done or upload files.</p>}

      {PHASES.map((phase) => {
        const items = list.filter((t) => t.phase === phase);
        if (!items.length) return null;
        const pid = `ph-${phase.replace(/\W+/g, '-')}`;
        const phaseDone = items.filter((t) => t.status === 'done').length;
        return (
          <section key={phase} className="card" aria-labelledby={pid}>
            <div className="pb-row">
              <h2 id={pid} className="serif pb-h2 pb-grow">{phase}</h2>
              <span className="pb-meta">{phaseDone} of {items.length} done</span>
            </div>
            <ul className="list-rows">
              {items.map((t) => {
                const overdue = t.status !== 'done' && +new Date(t.dueAt) < Date.now();
                const inputId = `file-${t.id}`;
                return (
                  <li key={t.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                    <div className="pb-row">
                      <h3 className="pb-h3 pb-grow">{t.title}</h3>
                      <TaskPill t={t} />
                    </div>
                    <p style={{ margin: 0 }}>{t.detail}</p>
                    <span className="pb-meta">
                      {t.owner === 'hq' ? 'HQ' : 'You'}
                      {t.status === 'done'
                        ? `, done${t.doneBy ? ` by ${t.doneBy}` : ''}${t.doneAt ? ` on ${dayLong(t.doneAt)}` : ''}`
                        : <>, due {dayLong(t.dueAt)}{overdue && <b className="pb-bad"> (overdue)</b>}</>}
                      {t.fileName && `. File: ${t.fileName}`}
                    </span>
                    {t.status === 'todo' && (t.owner === 'hq' ? (
                      <span className="pb-tag" style={{ fontSize: 14 }}><Icon name="building-2" size={16} />HQ does this step</span>
                    ) : finance && (t.needsUpload ? (
                      <div className="pb-row" style={{ alignItems: 'flex-end' }}>
                        <label className="pb-file pb-grow" htmlFor={inputId}>File for “{t.title}”
                          <input id={inputId} type="file" accept=".pdf,image/*" onChange={(e) => { const f = e.target.files?.[0]; setFiles((m) => ({ ...m, [t.id]: f ? f.name : '' })); }} />
                        </label>
                        <Button size="sm" variant="primary" icon="upload" loading={busy === t.id} disabled={!files[t.id]} onClick={() => submit(t)}>Send to HQ<span className="sr-only"> for {t.title}</span></Button>
                      </div>
                    ) : (
                      <div className="pb-actions"><Button size="sm" variant="primary" icon="check" loading={busy === t.id} onClick={() => submit(t)}>Mark done<span className="sr-only">: {t.title}</span></Button></div>
                    )))}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </PartnerShell>
  );
}
