'use client';
// Partner app · One course: lessons in order, then the quiz.
import { useEffect, useState } from 'react';
import { PartnerShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, EmptyState, Icon, ProgressBar, RadioGroup, Skeleton } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { useParams } from '@/lib/router';
import { api } from '@/services';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerbiz.css';

type Result = { score: number; passed: boolean; wrong: number[] };

export default function PartnerCourse() {
  useTitle('Course');
  const { id = '' } = useParams<{ id: string }>();
  const toast = useToast();
  const { data: course, loading } = useApi(() => api.training.course(id), [id]);
  const [current, setCurrent] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [quizError, setQuizError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const doneIds = course?.progress.completedModules || [];
  const allDone = !!course && course.modules.every((m) => doneIds.includes(m.id));
  const completed = course?.progress.status === 'completed';

  // Open the first lesson not yet done (or the first one) when the course loads.
  useEffect(() => {
    if (course && current == null) {
      const i = course.modules.findIndex((m) => !course.progress.completedModules.includes(m.id));
      setCurrent(i < 0 ? 0 : i);
    }
  }, [course, current]);

  if (!course) {
    return (
      <PartnerShell page="partnertoday" active="more" title="Training" subtitle="Course">
        <section aria-labelledby="c-h" className="pb-hero"><h1 id="c-h" className="disp" style={{ fontSize: 36, color: 'var(--flour)' }}>Course</h1></section>
        <div className="card">
          {loading ? <Skeleton lines={6} /> : <EmptyState kind="no-results" title="Course not found" description="It may have been removed." action={<Button href="/partner/training">Back to training</Button>} />}
        </div>
      </PartnerShell>
    );
  }

  const mod = course.modules[current ?? 0];
  const modDone = mod ? doneIds.includes(mod.id) : false;

  async function markDone() {
    if (!course || !mod) return;
    setBusy(true);
    try {
      await api.training.completeModule(course.id, mod.id);
      const next = course.modules.findIndex((m, i) => i > (current ?? 0) && !doneIds.includes(m.id));
      toast({ tone: 'success', title: 'Lesson done', description: next >= 0 ? `Next: ${course.modules[next].title}` : 'All lessons done. Time for the quiz.' });
      if (next >= 0) setCurrent(next);
    } catch (e) {
      toast({ tone: 'danger', title: (e as Error).message });
    } finally { setBusy(false); }
  }

  async function submit() {
    if (!course) return;
    if (course.quiz.some((_, i) => answers[i] == null)) { setQuizError('Answer every question first.'); return; }
    setBusy(true);
    try {
      const sent = course.quiz.map((_, i) => answers[i]!);
      const r = await api.training.submitQuiz(course.id, sent);
      const wrong = course.quiz.map((q, i) => (q.answer === sent[i] ? -1 : i)).filter((i) => i >= 0);
      setResult({ score: r.score, passed: r.passed, wrong });
      toast(r.passed ? { tone: 'success', title: `Passed with ${Math.round(r.score * 100)}%`, description: 'Galing! The course is complete.' } : { tone: 'warning', title: `Score ${Math.round(r.score * 100)}%`, description: 'Not quite. Check the answers and try again.' });
    } catch (e) {
      toast({ tone: 'danger', title: (e as Error).message });
    } finally { setBusy(false); }
  }

  function retry() { setResult(null); setAnswers([]); setQuizError(undefined); }

  const doneCount = course.modules.filter((m) => doneIds.includes(m.id)).length;

  return (
    <PartnerShell page="partnertoday" active="more" title="Training" subtitle={course.title}>
      <section aria-labelledby="c-h" className="pb-hero">
        <a href="/partner/training" style={{ color: 'var(--flour)', fontWeight: 700, minHeight: 44, display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon name="chevron-left" size={16} />All courses</a>
        <h1 id="c-h" className="disp" style={{ fontSize: 34, color: 'var(--flour)' }}>{course.title}</h1>
        <p>{course.summary}</p>
        {completed && <p role="status" style={{ color: 'var(--butter)', fontWeight: 700 }}>Completed on {course.progress.completedAt ? dayLong(course.progress.completedAt) : '—'}{course.progress.score != null ? `, score ${Math.round(course.progress.score * 100)}%` : ''}</p>}
      </section>

      <section className="card" aria-labelledby="mods-h">
        <h2 id="mods-h" className="serif pb-h2">Lessons</h2>
        <ProgressBar value={doneCount} max={Math.max(course.modules.length, 1)} label={`${doneCount} of ${course.modules.length} lessons done`} size="sm" tone={allDone ? 'success' : 'brand'} />
        <ol className="pb-mods">
          {course.modules.map((m, i) => {
            const d = doneIds.includes(m.id);
            return (
              <li key={m.id}>
                <button type="button" aria-current={i === current ? 'step' : undefined} onClick={() => setCurrent(i)}>
                  <Icon name={d ? 'circle-check' : 'clock'} size={18} />
                  <span style={{ flex: 1 }}>{i + 1}. {m.title}</span>
                  <span className="pb-meta">{d ? 'Done' : `${m.minutes} min`}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {mod && (
        <section className="card" aria-labelledby="lesson-h">
          <h2 id="lesson-h" className="serif pb-h2">Lesson {(current ?? 0) + 1}: {mod.title}</h2>
          <div className="pb-lesson">{mod.body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</div>
          <div className="pb-actions">
            {modDone ? <span className="pb-tag pb-good" style={{ fontSize: 14 }}><Icon name="circle-check" size={16} />You finished this lesson</span>
              : <Button variant="primary" icon="check" loading={busy} onClick={markDone}>Mark lesson done</Button>}
          </div>
        </section>
      )}

      <section className="card" aria-labelledby="quiz-h">
        <h2 id="quiz-h" className="serif pb-h2">Quiz</h2>
        {!course.quiz.length ? <p className="pb-sub">This course has no quiz. Finish the lessons and you’re done.</p>
          : !allDone ? <p className="locked-note"><Icon name="lock" size={16} />Finish every lesson to open the quiz. Pass mark {Math.round(course.passMark * 100)}%.</p>
          : result ? (
            <div className="pb-stack" role="status">
              <p className="pb-big" style={{ fontSize: 30 }}>{Math.round(result.score * 100)}%</p>
              <p style={{ margin: 0, fontWeight: 700 }} className={result.passed ? 'pb-good' : 'pb-bad'}>
                {result.passed ? 'Passed. The course is complete.' : `Not passed. You need ${Math.round(course.passMark * 100)}%.`}
              </p>
              {result.wrong.length > 0 ? (
                <>
                  <p style={{ margin: 0 }}>You got {result.wrong.length} wrong:</p>
                  <ul style={{ margin: 0, paddingLeft: 20 }}>
                    {result.wrong.map((i) => <li key={i}>{course.quiz[i].q} <span className="pb-meta">(you answered “{course.quiz[i].options[answers[i]!]}”)</span></li>)}
                  </ul>
                </>
              ) : <p style={{ margin: 0 }}>Every answer was right.</p>}
              <div className="pb-actions"><Button variant={result.passed ? 'secondary' : 'primary'} icon="refresh-cw" onClick={retry}>{result.passed ? 'Take the quiz again' : 'Try again'}</Button></div>
            </div>
          ) : (
            <form className="pb-stack" onSubmit={(e) => { e.preventDefault(); submit(); }}>
              <p className="pb-sub">{course.quiz.length} questions. Pass mark {Math.round(course.passMark * 100)}%.</p>
              {course.quiz.map((q, i) => (
                <RadioGroup key={q.id} name={`q-${q.id}`} label={`${i + 1}. ${q.q}`} value={answers[i] != null ? String(answers[i]) : ''}
                  options={q.options.map((o, j) => ({ value: String(j), label: o }))}
                  onChange={(v: string) => { const next = [...answers]; next[i] = Number(v); setAnswers(next); setQuizError(undefined); }} />
              ))}
              {quizError && <p className="pb-err" role="alert">{quizError}</p>}
              <div className="pb-actions"><Button type="submit" variant="primary" loading={busy}>Submit answers</Button></div>
            </form>
          )}
      </section>
    </PartnerShell>
  );
}
