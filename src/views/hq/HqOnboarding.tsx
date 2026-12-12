'use client';
// HQ portal · Openings: checklists for branches getting ready to open
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { HqShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, EmptyState, ProgressBar, Skeleton, StatusPill } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { api, type OnboardingSummary, type OnboardingTask } from '@/services';
import '@/styles/pages/partnerportal.css';
import '@/styles/pages/hqops.css';

const PHASES: OnboardingTask['phase'][] = ['Agreement', 'Site and build', 'Permits', 'Team and training', 'Launch'];
const daysTo = (iso: string) => Math.ceil((+new Date(iso) - Date.now()) / 864e5);
const toGo = (iso: string) => { const d = daysTo(iso); return d > 1 ? `${d} days to go` : d === 1 ? 'Tomorrow' : d === 0 ? 'Today' : `${-d} days past target`; };

function TaskPill({ t }: { t: OnboardingTask }) {
  if (t.status === 'done') return <StatusPill tone="success" icon="circle-check" size="sm">Done</StatusPill>;
  if (t.status === 'submitted') return <StatusPill tone="info" icon="file-text" size="sm">Waiting for HQ review</StatusPill>;
  if (t.owner === 'hq') return <StatusPill tone="warning" icon="clock" size="sm">HQ to do</StatusPill>;
  return <StatusPill tone="neutral" icon="user" size="sm">Franchisee to do</StatusPill>;
}

function TaskRow({ t, allowed }: { t: OnboardingTask; allowed: boolean }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const canAct = t.status === 'submitted' || (t.owner === 'hq' && t.status === 'todo');
  const run = async () => {
    setBusy(true);
    try {
      await api.onboarding.approve(t.id);
      toast({ tone: 'success', title: t.status === 'submitted' ? `Approved: ${t.title}` : `Marked done: ${t.title}` });
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(false);
  };
  const late = t.status !== 'done' && +new Date(t.dueAt) < Date.now();
  return (
    <li className="task">
      <div className="task__top">
        <p><b>{t.title}</b></p>
        <TaskPill t={t} />
      </div>
      <p className="muted">{t.detail}</p>
      <p>
        {t.owner === 'hq' ? 'Owner: HQ' : 'Owner: franchisee'} · {late ? <b style={{ color: '#a9090b' }}>Late, was due {dayLong(t.dueAt)}</b> : `Due ${dayLong(t.dueAt)}`}
        {t.status === 'done' && t.doneAt ? ` · Done ${dayLong(t.doneAt)}${t.doneBy ? ` by ${t.doneBy}` : ''}` : ''}
      </p>
      {t.fileName && <p>File: <b>{t.fileName}</b></p>}
      {canAct && (
        <div className="actions">
          <Button size="sm" icon="circle-check" loading={busy} disabled={!allowed} aria-describedby={allowed ? undefined : 'onb-why'} onClick={run}>
            {t.status === 'submitted' ? 'Approve' : 'Mark done'}<span className="sr-only">: {t.title}</span>
          </Button>
        </div>
      )}
    </li>
  );
}

function Checklist({ s, allowed }: { s: OnboardingSummary; allowed: boolean }) {
  const { data: tasks, error } = useApi(() => api.onboarding.tasks(s.branchId), [s.branchId]);
  return (
    <section className="tile" aria-labelledby="cl-h" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h2 id="cl-h" className="serif tile-h">{s.name} checklist</h2>
        <p className="note muted">{s.franchisee}. Target opening {dayLong(s.targetOpening)}.</p>
      </div>
      {error ? <EmptyState kind="error" compact title="Couldn’t load the checklist" description={error.message} />
        : !tasks ? <Skeleton lines={8} />
        : !tasks.length ? <EmptyState compact kind="first-use" icon="list-checks" title="No steps yet" description="The opening checklist appears once the agreement is signed." />
        : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {PHASES.map((ph) => {
              const ts = tasks.filter((t) => t.phase === ph);
              if (!ts.length) return null;
              const done = ts.filter((t) => t.status === 'done').length;
              const pid = `ph-${ph.replace(/\W+/g, '-')}`;
              return (
                <div key={ph} role="group" aria-labelledby={pid}>
                  <h3 id={pid} style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 800 }}>{ph} <span className="muted" style={{ fontWeight: 600, fontSize: 14 }}>({done} of {ts.length} done)</span></h3>
                  <ul className="phase-list">{ts.map((t) => <TaskRow key={t.id} t={t} allowed={allowed} />)}</ul>
                </div>
              );
            })}
          </div>
        )}
    </section>
  );
}

export default function HqOnboarding() {
  useTitle('Openings');
  const { can } = useAuth();
  const allowed = can('hq:approve');
  const { data: sums, error } = useApi(() => api.onboarding.summaries(), []);
  const [sel, setSel] = useState<string | undefined>();
  const list = [...(sums || [])].sort((a, b) => +new Date(a.targetOpening) - +new Date(b.targetOpening));
  const current = list.find((s) => s.branchId === sel) || list[0];

  return (
    <HqShell page="partnerportal" active="onboarding" heading="Openings">
      <div className="hq-pad hq-ops" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44 }}>Openings</h1>
        <p className="note">Branches with a signed agreement, working through their opening checklist. Earlier applicants are on the <a href="/hq/pipeline" style={{ color: 'var(--red-ink)', fontWeight: 700 }}>franchise pipeline</a>.</p>
        {!allowed && <p id="onb-why" className="locked-note">Your role can see opening checklists but can’t approve steps or mark HQ steps done. Ask an HQ manager.</p>}
        {error ? <EmptyState kind="error" title="Couldn’t load openings" description={error.message} />
          : !sums ? <Skeleton lines={6} />
          : !list.length ? <EmptyState kind="first-use" icon="store" title="No branches getting ready to open" description="When an applicant signs the agreement, their opening checklist shows up here." action={<Button href="/hq/pipeline" variant="secondary">Open the pipeline</Button>} />
          : (
            <>
              <section aria-labelledby="pre-h">
                <h2 id="pre-h" className="sr-only">Branches getting ready to open</h2>
                <ul className="open-cards">
                  {list.map((s) => (
                    <li key={s.branchId} className="tile open-card" data-selected={current?.branchId === s.branchId || undefined}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                        <h3 className="serif" style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{s.name}</h3>
                        <StatusPill status="pre-opening" size="sm" />
                      </div>
                      <p className="note">{s.franchisee}</p>
                      <p className="note">Opens {dayLong(s.targetOpening)} · <b>{toGo(s.targetOpening)}</b></p>
                      <p className="note">{s.done} of {s.total} steps done</p>
                      <ProgressBar value={s.done} max={s.total} label={`${s.name}: ${s.done} of ${s.total} steps done`} showValue tone={s.done === s.total ? 'success' : 'brand'} />
                      <p className="note" style={{ fontWeight: 700 }}>{s.waiting ? `${s.waiting} waiting for HQ` : 'Nothing waiting for HQ'}</p>
                      <Button variant={current?.branchId === s.branchId ? 'primary' : 'secondary'} size="sm" icon="list-checks" aria-pressed={current?.branchId === s.branchId} onClick={() => setSel(s.branchId)}>
                        Show checklist<span className="sr-only"> for {s.name}</span>
                      </Button>
                    </li>
                  ))}
                </ul>
              </section>
              {current && <Checklist key={current.branchId} s={current} allowed={allowed} />}
            </>
          )}
      </div>
    </HqShell>
  );
}
