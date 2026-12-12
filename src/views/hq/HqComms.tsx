'use client';
// HQ portal · Announcements: post to the network, see read and acknowledgement rates, poll results, and reply to branch feedback
import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { HqShell } from '@/components/Shells';
import { useToast } from '@/components/Toasts';
import { Button, EmptyState, ProgressBar, Select, Skeleton, StatusPill, Switch, TextField } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong, time } from '@/lib/format';
import { api, type Announcement, type Feedback } from '@/services';
import '@/styles/pages/partnerportal.css';
import '@/styles/pages/hqcomply.css';
import { ShowMore } from '@/components/ShowMore';

const CATS: Announcement['category'][] = ['Policy', 'Product', 'Operations', 'Marketing', 'Recognition'];
const AUD: Record<Announcement['audience'], string> = { all: 'Everyone', franchisee: 'Franchisees', branch_staff: 'Branch teams' };
const FB: Record<Feedback['status'], { label: string; tone: string; icon: string }> = {
  new: { label: 'New', tone: 'info', icon: 'bell' },
  seen: { label: 'Seen', tone: 'neutral', icon: 'eye' },
  replied: { label: 'Replied', tone: 'success', icon: 'circle-check' },
};
const pct = (v = 0) => Math.round(v * 100);

export default function HqComms() {
  useTitle('Announcements');
  const { can } = useAuth();
  const allowed = can('hq:approve');
  const { data: posts } = useApi(() => api.comms.announcements(), []);
  const { data: fb } = useApi(() => api.comms.allFeedback(), []);
  const feedback = [...(fb || [])].sort((a, b) => +new Date(b.at) - +new Date(a.at));
  const fresh = feedback.filter((f) => f.status !== 'replied').length;

  return (
    <HqShell page="partnerportal" active="comms" heading="Announcements">
      <div className="hq-pad hq-cx" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44, margin: 0 }}>Announcements</h1>
        <p style={{ margin: 0, fontSize: 15, maxWidth: 720 }}>Tell the network what’s changing, see who has read it, and answer what branches send back.</p>

        <div className="bento">
          <section className="tile span-5" aria-labelledby="cm-new">
            <h2 id="cm-new" className="serif" style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>New announcement</h2>
            {!allowed && <p id="why-post" className="locked-note">Your role can see this but can’t post announcements. Ask an HQ manager.</p>}
            <Compose allowed={allowed} />
          </section>

          <section className="tile span-7" aria-labelledby="cm-posted">
            <h2 id="cm-posted" className="serif" style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Posted</h2>
            {!posts ? <Skeleton lines={8} /> : !posts.length ? <EmptyState kind="first-use" compact icon="bell" title="Nothing posted yet" description="Your first announcement will show here." /> : (
              <ShowMore items={posts} phone={3} desktop={5} noun="posts">{(vis) => (
<ul className="list-rows">
                {vis.map((a) => {
                  const total = a.poll ? a.poll.results.reduce((x, y) => x + y, 0) : 0;
                  return (
                    <li key={a.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
                      <div className="pill-row">
                        {a.pinned && <StatusPill tone="info" icon="pin" size="sm">Pinned</StatusPill>}
                        <StatusPill tone="neutral" size="sm">{a.category}</StatusPill>
                        <StatusPill tone="neutral" icon="users" size="sm">{AUD[a.audience]}</StatusPill>
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{a.title}</h3>
                        <p className="meta">{a.postedBy} · {dayLong(a.postedAt)}</p>
                      </div>
                      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{a.body}</p>
                      <div className="grid-2" style={{ gap: 12 }}>
                        <ProgressBar value={pct(a.readRate)} max={100} size="sm" tone="brand" label={`${pct(a.readRate)}% read`} showValue />
                        {a.requireAck
                          ? <ProgressBar value={pct(a.ackRate)} max={100} size="sm" tone={pct(a.ackRate) >= 90 ? 'success' : pct(a.ackRate) >= 60 ? 'warning' : 'danger'} label={`${pct(a.ackRate)}% acknowledged`} showValue />
                          : <p className="meta" style={{ alignSelf: 'center' }}>No acknowledgement asked.</p>}
                      </div>
                      {a.poll && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12, borderRadius: 14, background: '#fbf5ee' }}>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: 14 }}>Poll: {a.poll.question} <span className="meta" style={{ display: 'inline' }}>({total} {total === 1 ? 'vote' : 'votes'})</span></p>
                          <ul className="bars">
                            {a.poll.options.map((o, k) => {
                              const n = a.poll!.results[k] || 0;
                              const share = total ? Math.round((n / total) * 100) : 0;
                              return <li key={k} className="poll-row"><div className="poll-row__text" aria-hidden="true"><span>{o}</span><span className="ph-num">{n} {n === 1 ? 'vote' : 'votes'} · {share}%</span></div><ProgressBar value={share} max={100} size="sm" tone="brand" label={`${o}: ${n} ${n === 1 ? 'vote' : 'votes'}, ${share}%`} /></li>;
                            })}
                          </ul>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
)}</ShowMore>
            )}
          </section>
        </div>

        <section className="tile" aria-labelledby="cm-fb">
          <div className="sec-head">
            <div><h2 id="cm-fb" className="serif">Feedback from branches</h2><p className="muted">Newest first. Your reply shows in the sender’s app.</p></div>
            {fb && <p role="status" style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{fresh ? `${fresh} waiting for a reply` : 'All replied. Salamat!'}</p>}
          </div>
          {!allowed && <p id="why-reply" className="locked-note">Your role can see this but can’t reply to feedback. Ask an HQ manager.</p>}
          {!fb ? <Skeleton lines={6} /> : !feedback.length ? <EmptyState kind="first-use" compact icon="bell" title="No feedback yet" description="Messages from branches will show here." /> : (
            <ShowMore items={feedback} phone={2} desktop={3} noun="messages">{(vis) => (
<ul className="cards">
              {vis.map((f) => <FeedbackCard key={f.id} f={f} allowed={allowed} />)}
            </ul>
)}</ShowMore>
          )}
        </section>
      </div>
    </HqShell>
  );
}

function FeedbackCard({ f, allowed }: { f: Feedback; allowed: boolean }) {
  const toast = useToast();
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | undefined>();
  const s = FB[f.status];
  const send = async () => {
    if (!reply.trim()) { setErr('Write a reply first.'); return; }
    setErr(undefined); setBusy(true);
    try {
      await api.comms.reply(f.id, reply);
      toast({ tone: 'success', title: `Reply sent to ${f.fromName}` });
      setReply('');
    } catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    setBusy(false);
  };
  return (
    <li>
      <div className="pill-row">
        <StatusPill tone={s.tone} icon={s.icon} size="sm">{s.label}</StatusPill>
        <StatusPill tone="neutral" size="sm">{f.topic}</StatusPill>
      </div>
      <div>
        <h3>{f.fromName}</h3>
        <p className="meta">{f.branchName} · {dayLong(f.at)}, {time(f.at)}</p>
      </div>
      <p>{f.message}</p>
      {f.reply && (
        <div style={{ padding: 10, borderRadius: 12, background: '#eef6ec' }}>
          <p className="meta" style={{ color: '#2f5a22', fontWeight: 700 }}>Reply from {f.repliedBy || 'HQ'}</p>
          <p>{f.reply}</p>
        </div>
      )}
      {f.status !== 'replied' && (allowed ? (
        <div className="form-grid" style={{ marginTop: 'auto' }}>
          <TextField label={`Reply to ${f.fromName}`} multiline rows={3} value={reply} error={err} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setReply(e.target.value)} />
          <div><Button size="sm" icon="check" loading={busy} onClick={send}>Send reply</Button></div>
        </div>
      ) : (
        <div style={{ marginTop: 'auto' }}><Button size="sm" variant="secondary" disabled aria-describedby="why-reply">Reply</Button></div>
      ))}
    </li>
  );
}

function Compose({ allowed }: { allowed: boolean }) {
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<Announcement['category']>('Operations');
  const [audience, setAudience] = useState<Announcement['audience']>('all');
  const [ack, setAck] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [withPoll, setWithPoll] = useState(false);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [busy, setBusy] = useState(false);
  const [errs, setErrs] = useState<{ title?: string; body?: string; poll?: string }>({});

  const post = async () => {
    if (!allowed) return;
    const e: typeof errs = {};
    if (!title.trim()) e.title = 'Give the announcement a title.';
    if (!body.trim()) e.body = 'Write the message.';
    if (withPoll && (!question.trim() || options.filter((o) => o.trim()).length < 2)) e.poll = 'A poll needs a question and at least two options.';
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await api.comms.post({ title, body, category, audience, requireAck: ack, pinned, poll: withPoll ? { question, options } : undefined });
      toast({ tone: 'success', title: 'Announcement posted', description: `${AUD[audience]} see it in the partner app now.` });
      setTitle(''); setBody(''); setAck(false); setPinned(false); setWithPoll(false); setQuestion(''); setOptions(['', '']);
    } catch (err) { toast({ tone: 'danger', title: (err as Error).message }); }
    setBusy(false);
  };

  return (
    <form className="form-grid" onSubmit={(e) => { e.preventDefault(); post(); }} noValidate>
      <TextField label="Title" value={title} error={errs.title} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)} />
      <TextField label="Message" multiline rows={5} value={body} error={errs.body} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setBody(e.target.value)} hint="Say what’s changing, from when, and what branches need to do." />
      <div className="field-row">
        <Select label="Category" value={category} onChange={(v: string) => setCategory(v as Announcement['category'])} options={CATS.map((c) => ({ value: c, label: c }))} />
        <Select label="Who sees it" value={audience} onChange={(v: string) => setAudience(v as Announcement['audience'])} options={Object.entries(AUD).map(([value, label]) => ({ value, label }))} />
      </div>
      <Switch label="Ask people to acknowledge" description="They tap “I’ve read this”. You see the rate here." checked={ack} onChange={(v: boolean) => setAck(v)} />
      <Switch label="Pin to top" description="Replaces the announcement that is pinned now." checked={pinned} onChange={(v: boolean) => setPinned(v)} />
      <Switch label="Add a poll" checked={withPoll} onChange={(v: boolean) => setWithPoll(v)} />
      {withPoll && (
        <fieldset style={{ border: 0, margin: 0, padding: 12, borderRadius: 14, background: '#fbf5ee', display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
          <legend className="sr-only">Poll</legend>
          <TextField label="Poll question" value={question} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuestion(e.target.value)} />
          {options.map((o, k) => (
            <div key={k} className="field-row">
              <TextField label={`Option ${k + 1}`} value={o} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setOptions((x) => x.map((y, j) => (j === k ? e.target.value : y)))} />
              {options.length > 2 && <div style={{ flex: '0 0 auto' }}><Button type="button" variant="ghost" icon="trash-2" onClick={() => setOptions((x) => x.filter((_, j) => j !== k))}>Remove option {k + 1}</Button></div>}
            </div>
          ))}
          {options.length < 4 && <div><Button type="button" variant="secondary" size="sm" icon="plus" onClick={() => setOptions((x) => [...x, ''])}>Add an option</Button></div>}
          {errs.poll && <p role="alert" style={{ margin: 0, color: '#a9090b', fontSize: 14, fontWeight: 700 }}>{errs.poll}</p>}
        </fieldset>
      )}
      <div><Button type="submit" icon="bell" loading={busy} disabled={!allowed} aria-describedby={allowed ? undefined : 'why-post'}>Post announcement</Button></div>
    </form>
  );
}
