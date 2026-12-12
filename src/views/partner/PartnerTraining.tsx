'use client';
// Partner app · Training: my courses (required first) and my team's progress on the required ones.
import { PartnerShell } from '@/components/Shells';
import { Button, EmptyState, ProgressBar, Skeleton, StatusPill } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { api, type CourseWithProgress, type TeamTraining } from '@/services';
import { BranchSwitcher } from './BranchSwitcher';
import { useBranchId } from './common';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerbiz.css';
import { ShowMore } from '@/components/ShowMore';

type Cell = TeamTraining['people'][number]['courses'][string];

const isOverdue = (c: CourseWithProgress) => c.progress.status !== 'completed' && !!c.progress.dueAt && +new Date(c.progress.dueAt) < Date.now();

function CourseStatusPill({ c }: { c: CourseWithProgress }) {
  if (c.progress.status === 'completed') return <StatusPill tone="success" icon="circle-check" size="sm">Completed</StatusPill>;
  if (isOverdue(c)) return <StatusPill tone="danger" icon="triangle-alert" size="sm">Overdue</StatusPill>;
  if (c.progress.status === 'in-progress') return <StatusPill tone="info" icon="clock" size="sm">In progress</StatusPill>;
  return <StatusPill tone="neutral" size="sm">Not started</StatusPill>;
}

function TeamCell({ s }: { s?: Cell }) {
  if (!s) return <span className="pb-meta">Not needed</span>;
  if (s === 'done') return <StatusPill tone="success" icon="check" size="sm">Done</StatusPill>;
  if (s === 'in-progress') return <StatusPill tone="info" icon="clock" size="sm">In progress</StatusPill>;
  if (s === 'overdue') return <StatusPill tone="danger" icon="triangle-alert" size="sm">Overdue</StatusPill>;
  return <StatusPill tone="warning" icon="calendar" size="sm">Due</StatusPill>;
}

export default function PartnerTraining() {
  useTitle('Training');
  const branchId = useBranchId();
  const { data: courses } = useApi(() => api.training.courses(), []);
  const { data: team } = useApi(() => api.training.team(branchId), [branchId]);

  const sorted = [...(courses || [])].sort((a, b) =>
    Number(b.required) - Number(a.required)
    || Number(a.progress.status === 'completed') - Number(b.progress.status === 'completed')
    || +new Date(a.progress.dueAt || 0) - +new Date(b.progress.dueAt || 0));
  const left = sorted.filter((c) => c.required && c.progress.status !== 'completed').length;

  const people = team?.people || [];
  const upToDate = people.filter((p) => !Object.values(p.courses).includes('overdue')).length;
  const teamCourses = (team?.courses || []).filter((c) => people.some((p) => p.courses[c.id]));

  return (
    <PartnerShell page="partnertoday" active="more" title="Training" subtitle="Courses and team progress">
      <section aria-labelledby="tr-h" className="pb-hero">
        <h1 id="tr-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>Training</h1>
        <p role="status">{courses ? (left ? `${left} required course${left > 1 ? 's' : ''} left to finish.` : 'All your required courses are done. Galing!') : 'Loading your courses…'}</p>
        <BranchSwitcher tone="dark" />
      </section>

      <section className="card" aria-labelledby="my-h">
        <h2 id="my-h" className="serif pb-h2">Your courses</h2>
        {!courses ? <Skeleton lines={6} /> : !sorted.length ? (
          <EmptyState compact icon="chef-hat" title="No courses for your role yet" />
        ) : (
          <ShowMore items={sorted} phone={3} desktop={99} noun="courses">{(vis) => (
<ul className="pb-list">
            {vis.map((c) => {
              const done = c.progress.completedModules.length, total = c.modules.length;
              const action = c.progress.status === 'completed' ? 'Review' : done > 0 || c.progress.status === 'in-progress' ? 'Continue' : 'Start';
              return (
                <li key={c.id} className="pb-box">
                  <div className="pb-row">
                    <div className="pb-grow">
                      <h3 className="pb-h3">{c.title}</h3>
                      <span className="pb-meta">{c.category}, about {c.minutes} min{c.required ? ', required' : ', optional'}</span>
                    </div>
                    <CourseStatusPill c={c} />
                  </div>
                  <ProgressBar value={Math.min(done, total)} max={Math.max(total, 1)} label={`${Math.min(done, total)} of ${total} lessons done`} tone={c.progress.status === 'completed' ? 'success' : 'brand'} size="sm" />
                  <div className="pb-row">
                    <span className="pb-grow pb-meta">
                      {c.progress.status === 'completed'
                        ? `Completed ${c.progress.completedAt ? dayLong(c.progress.completedAt) : ''}${c.progress.score != null ? `, score ${Math.round(c.progress.score * 100)}%` : ''}`
                        : isOverdue(c) ? <b className="pb-bad">Overdue since {dayLong(c.progress.dueAt!)}</b>
                        : c.progress.dueAt ? `Due ${dayLong(c.progress.dueAt)}` : 'No due date'}
                    </span>
                    <Button size="sm" variant={action === 'Review' ? 'secondary' : 'primary'} href={`/partner/training/${c.id}`}>{action}<span className="sr-only"> {c.title}</span></Button>
                  </div>
                </li>
              );
            })}
          </ul>
)}</ShowMore>
        )}
      </section>

      <section className="card" aria-labelledby="team-h">
        <h2 id="team-h" className="serif pb-h2">Your team</h2>
        {!team ? <Skeleton lines={5} /> : !people.length ? (
          <EmptyState compact icon="users" title="No team members yet" description="Add your crew so you can track their training." />
        ) : (
          <>
            <p role="status" style={{ margin: 0, fontWeight: 700 }}>{upToDate} of {people.length} {people.length === 1 ? 'person is' : 'people are'} up to date</p>
            <div className="tbl-wrap" tabIndex={0} role="region" aria-labelledby="team-cap">
              <table className="tbl pb-tbl">
                <caption id="team-cap">Required courses for each person at this branch</caption>
                <thead>
                  <tr><th scope="col">Person</th>{teamCourses.map((c) => <th key={c.id} scope="col">{c.title}</th>)}</tr>
                </thead>
                <tbody>
                  {people.map((p) => (
                    <tr key={p.id}>
                      <th scope="row">{p.name}<br /><span className="pb-meta" style={{ fontWeight: 400 }}>{p.title}</span></th>
                      {teamCourses.map((c) => <td key={c.id}><TeamCell s={p.courses[c.id]} /></td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </PartnerShell>
  );
}
