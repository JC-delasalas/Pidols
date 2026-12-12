'use client';
// HQ portal · Training: completion across the network, reminders and the course catalogue
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { HqShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, EmptyState, KpiTile, Modal, ProgressBar, Skeleton, StatusPill } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { api, type NetworkTraining, type TeamTraining } from '@/services';
import '@/styles/pages/partnerportal.css';
import '@/styles/pages/hqops.css';

const GOAL = 0.8;
const AUD: Record<string, string> = { branch_staff: 'Branch team', franchisee: 'Franchisee' };
const pct = (v: number) => Math.round(v * 100) + '%';

function Cell({ s }: { s: TeamTraining['people'][number]['courses'][string] | undefined }) {
  if (!s) return <span className="muted">Not assigned</span>;
  if (s === 'done') return <StatusPill tone="success" icon="circle-check" size="sm">Done</StatusPill>;
  if (s === 'in-progress') return <StatusPill tone="info" icon="clock" size="sm">In progress</StatusPill>;
  if (s === 'overdue') return <StatusPill tone="danger" icon="triangle-alert" size="sm">Overdue</StatusPill>;
  return <StatusPill tone="neutral" icon="calendar" size="sm">Not started</StatusPill>;
}

function TeamMatrix({ branchId, name }: { branchId: string; name: string }) {
  const { data: t, error } = useApi(() => api.training.team(branchId), [branchId]);
  if (error) return <EmptyState kind="error" compact title="Couldn’t load this team" description={error.message} />;
  if (!t) return <Skeleton lines={6} />;
  if (!t.people.length) return <EmptyState kind="first-use" compact icon="users" title="No team members yet" description="People show up here once the branch adds them." />;
  return (
    <div className="tbl-wrap" tabIndex={0} role="region" aria-label="Team training table, scroll sideways to see every column">
      <table className="tbl matrix">
        <caption className="sr-only">Required course status for each person at {name}</caption>
        <thead><tr><th scope="col">Person</th>{t.courses.map((c) => <th key={c.id} scope="col">{c.title}</th>)}</tr></thead>
        <tbody>
          {t.people.map((p) => (
            <tr key={p.id}>
              <th scope="row">{p.name}<br /><span className="muted" style={{ fontWeight: 400, fontSize: 13 }}>{p.title}</span></th>
              {t.courses.map((c) => <td key={c.id}><Cell s={p.courses[c.id]} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RemindButton({ b, allowed }: { b: NetworkTraining; allowed: boolean }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try { await api.training.remind(b.branchId); toast({ tone: 'success', title: `Reminder sent to ${b.name}` }); }
    catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(false);
  };
  return <Button size="sm" variant="secondary" icon="bell" loading={busy} disabled={!allowed} aria-describedby={allowed ? undefined : 'trn-why'} onClick={run}>Send reminder<span className="sr-only"> to {b.name}</span></Button>;
}

export default function HqTraining() {
  useTitle('Training');
  const { can } = useAuth();
  const allowed = can('hq:approve');
  const { data: net, error } = useApi(() => api.training.network(), []);
  const { data: courses } = useApi(() => api.training.courses(), []);
  const [view, setView] = useState<NetworkTraining | undefined>();

  const staffed = (net || []).filter((b) => b.people > 0);
  const completion = staffed.length ? staffed.reduce((a, b) => a + b.completion * b.people, 0) / Math.max(1, staffed.reduce((a, b) => a + b.people, 0)) : 0;
  const overdue = (net || []).reduce((a, b) => a + b.overdue, 0);
  const under = staffed.filter((b) => b.completion < GOAL);
  const rows = [...(net || [])].sort((a, b) => a.completion - b.completion);

  return (
    <HqShell page="partnerportal" active="training" heading="Training">
      <div className="hq-pad hq-ops" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44 }}>Training</h1>
        <p className="note">Required courses for branch teams and franchisees. Branches should stay at {pct(GOAL)} or more.</p>
        {!allowed && <p id="trn-why" className="locked-note">Your role can see training progress but can’t send reminders. Ask an HQ manager.</p>}
        {error ? <EmptyState kind="error" title="Couldn’t load training" description={error.message} /> : !net ? <Skeleton lines={10} /> : (
          <div className="bento">
            <div className="span-4"><KpiTile label="Network completion" value={pct(completion)} target={GOAL} targetLabel={`Goal ${pct(GOAL)}`} footnote="Required courses, all people" /></div>
            <div className="span-4"><KpiTile label="Overdue assignments" value={String(overdue)} footnote={overdue ? 'Past the course due date' : 'Nothing overdue'} /></div>
            <div className="span-4"><KpiTile label={`Branches under ${pct(GOAL)}`} value={`${under.length} of ${staffed.length}`} footnote={under.length ? under.map((b) => b.name).join(', ') : 'Every branch is on track'} /></div>

            <section className="tile span-12" aria-labelledby="br-h" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 id="br-h" className="serif tile-h">Branches</h2>
              <div className="tbl-wrap" tabIndex={0} role="region" aria-label="Branches table, scroll sideways to see every column">
                <table className="tbl">
                  <caption className="sr-only">Training completion by branch, lowest first</caption>
                  <thead><tr><th scope="col">Branch</th><th scope="col">People</th><th scope="col" style={{ minWidth: 200 }}>Completion</th><th scope="col">Overdue</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                  <tbody>
                    {rows.map((b) => (
                      <tr key={b.branchId}>
                        <th scope="row" style={{ textTransform: 'none', letterSpacing: 0, fontSize: 14, color: '#24120c' }}>{b.name}</th>
                        <td className="num">{b.people}</td>
                        <td>{b.people ? <ProgressBar value={Math.round(b.completion * 100)} label={`${b.name} completion`} showValue size="sm" tone={b.completion >= GOAL ? 'success' : b.completion >= 0.5 ? 'warning' : 'danger'} /> : <span className="muted">No team yet</span>}</td>
                        <td>{b.overdue ? <StatusPill tone="danger" icon="triangle-alert" size="sm">{b.overdue} overdue</StatusPill> : <span>None</span>}</td>
                        <td>
                          <div className="actions">
                            <Button size="sm" variant="ghost" icon="users" disabled={!b.people} onClick={() => setView(b)}>View team<span className="sr-only"> at {b.name}</span></Button>
                            {(b.overdue > 0 || b.completion < 1) && b.people > 0 && <RemindButton b={b} allowed={allowed} />}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="tile span-12" aria-labelledby="cat-h" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 id="cat-h" className="serif tile-h">Course catalogue</h2>
              {!courses ? <Skeleton lines={6} /> : !courses.length ? <EmptyState compact kind="first-use" icon="chef-hat" title="No courses yet" /> : (
                <div className="tbl-wrap" tabIndex={0} role="region" aria-label="Course catalogue table, scroll sideways to see every column">
                  <table className="tbl">
                    <caption className="sr-only">Every course, with who it is for and when it is due</caption>
                    <thead><tr><th scope="col">Course</th><th scope="col">Category</th><th scope="col">For</th><th scope="col">Required</th><th scope="col">Length</th><th scope="col">Lessons</th><th scope="col">Due</th></tr></thead>
                    <tbody>
                      {courses.map((c) => (
                        <tr key={c.id}>
                          <th scope="row" style={{ textTransform: 'none', letterSpacing: 0, fontSize: 14, color: '#24120c' }}>{c.title}</th>
                          <td>{c.category}</td>
                          <td>{c.audience.map((a) => AUD[a] || a).join(', ')}</td>
                          <td>{c.required ? 'Required' : 'Optional'}</td>
                          <td className="num">{c.minutes} min</td>
                          <td className="num">{c.modules.length}</td>
                          <td>{c.progress.dueAt ? dayLong(c.progress.dueAt) : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
        <Modal open={!!view} size="lg" title={view ? `${view.name} team` : 'Team'} description={view ? `${view.people} people, ${pct(view.completion)} of required courses done` : undefined} onClose={() => setView(undefined)}
          footer={<Button variant="secondary" onClick={() => setView(undefined)}>Close</Button>}>
          {view && <TeamMatrix branchId={view.branchId} name={view.name} />}
        </Modal>
      </div>
    </HqShell>
  );
}
