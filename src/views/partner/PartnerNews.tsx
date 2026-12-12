'use client';
// Partner app · News from HQ: announcements (read and acknowledge), polls, and two-way feedback.
import { useState } from 'react';
import { PartnerShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, EmptyState, Icon, ProgressBar, RadioGroup, Select, Skeleton, StatusPill, TextField } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong } from '@/lib/format';
import { api, type Announcement, type Feedback } from '@/services';
import { useBranchId } from './common';
import '@/styles/pages/partnertoday.css';
import '@/styles/pages/partnerbiz.css';
import { ShowMore } from '@/components/ui/ShowMore';

const TOPICS: Feedback['topic'][] = ['Product', 'Supply', 'Systems', 'Marketing', 'Other'];

function FeedbackPill({ f }: { f: Feedback }) {
  if (f.status === 'replied') return <StatusPill tone="success" icon="circle-check" size="sm">HQ replied</StatusPill>;
  if (f.status === 'seen') return <StatusPill tone="info" icon="eye" size="sm">Seen by HQ</StatusPill>;
  return <StatusPill tone="neutral" icon="clock" size="sm">Sent</StatusPill>;
}

function Poll({ a }: { a: Announcement }) {
  const toast = useToast();
  const poll = a.poll!;
  const [editing, setEditing] = useState(false);
  const [choice, setChoice] = useState<string>(poll.myVote != null ? String(poll.myVote) : '');
  const [busy, setBusy] = useState(false);
  const total = poll.results.reduce((x, y) => x + y, 0);
  const voted = poll.myVote != null && !editing;

  async function vote() {
    if (choice === '') { toast({ tone: 'warning', title: 'Pick an option first.' }); return; }
    setBusy(true);
    try {
      await api.comms.vote(a.id, Number(choice));
      toast({ tone: 'success', title: 'Vote counted. Salamat!' });
      setEditing(false);
    } catch (e) {
      toast({ tone: 'danger', title: (e as Error).message });
    } finally { setBusy(false); }
  }

  return (
    <li className="pb-box">
      <h3 className="pb-h3">{poll.question}</h3>
      <span className="pb-meta">From “{a.title}”, {dayLong(a.postedAt)}</span>
      {voted ? (
        <>
          <div className="pb-stack" role="status">
            {poll.options.map((o, i) => {
              const n = poll.results[i] || 0, p = total ? Math.round((n / total) * 100) : 0;
              const mine = poll.myVote === i;
              return (
                <div key={o} className="poll-row">
                  <div className="poll-row__text" aria-hidden="true">
                    <span>{o}{mine && <b className="poll-mine"> · Your vote</b>}</span>
                    <span className="ph-num">{n} vote{n === 1 ? '' : 's'} · {p}%</span>
                  </div>
                  <ProgressBar value={n} max={Math.max(total, 1)} tone={mine ? 'success' : 'brand'} size="sm"
                    label={`${o}${mine ? ' (your vote)' : ''}: ${n} vote${n === 1 ? '' : 's'}, ${p}%`} />
                </div>
              );
            })}
            <span className="pb-meta">{total} vote{total === 1 ? '' : 's'} so far</span>
          </div>
          <div className="pb-actions"><Button size="sm" variant="ghost" onClick={() => { setChoice(String(poll.myVote)); setEditing(true); }}>Change my vote</Button></div>
        </>
      ) : (
        <>
          <RadioGroup name={`poll-${a.id}`} label="Your answer" value={choice} onChange={(v: string) => setChoice(v)}
            options={poll.options.map((o, i) => ({ value: String(i), label: o }))} />
          <div className="pb-actions">
            <Button size="sm" variant="primary" loading={busy} onClick={vote}>Vote</Button>
            {editing && <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Keep my vote</Button>}
          </div>
        </>
      )}
    </li>
  );
}

export default function PartnerNews() {
  useTitle('News from HQ');
  const toast = useToast();
  const branchId = useBranchId();
  const { data: news } = useApi(() => api.comms.announcements(), []);
  const { data: mine } = useApi(() => api.comms.myFeedback(), []);
  const [open, setOpen] = useState<string | null>(null);
  const [acking, setAcking] = useState<string | null>(null);
  const [topic, setTopic] = useState<Feedback['topic']>('Product');
  const [message, setMessage] = useState('');
  const [msgError, setMsgError] = useState<string>();
  const [sending, setSending] = useState(false);

  const unread = (news || []).filter((a) => !a.read).length;
  const toAck = (news || []).filter((a) => a.requireAck && !a.acknowledged).length;
  const polls = (news || []).filter((a) => a.poll);

  function toggle(a: Announcement) {
    const next = open === a.id ? null : a.id;
    setOpen(next);
    if (next && !a.read) api.comms.markRead(a.id).catch((e) => toast({ tone: 'danger', title: (e as Error).message }));
  }
  async function ack(a: Announcement) {
    setAcking(a.id);
    try { await api.comms.acknowledge(a.id); toast({ tone: 'success', title: 'Thanks, HQ knows you’ve read it.' }); }
    catch (e) { toast({ tone: 'danger', title: (e as Error).message }); }
    finally { setAcking(null); }
  }
  async function send() {
    if (message.trim().length < 5) { setMsgError('Write a few words so HQ knows what you mean.'); return; }
    setSending(true);
    try {
      await api.comms.sendFeedback({ branchId, topic, message });
      toast({ tone: 'success', title: 'Sent to HQ', description: 'You’ll see their reply under “Your messages”.' });
      setMessage('');
    } catch (e) {
      toast({ tone: 'danger', title: (e as Error).message });
    } finally { setSending(false); }
  }

  return (
    <PartnerShell page="partnertoday" active="more" title="News from HQ" subtitle="Announcements and feedback">
      <section aria-labelledby="news-h" className="pb-hero">
        <h1 id="news-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>News from HQ</h1>
        <p role="status">{news ? (unread || toAck ? `${unread} new${toAck ? `, ${toAck} to confirm` : ''}.` : 'You’re all caught up.') : 'Loading…'}</p>
      </section>

      <section className="card" aria-labelledby="ann-h">
        <h2 id="ann-h" className="serif pb-h2">Announcements</h2>
        {!news ? <Skeleton lines={6} /> : !news.length ? <EmptyState compact icon="bell" title="No announcements yet" /> : (
          <ShowMore as="ul" className="list-rows" initial={3} noun="announcements" below={900}>
            {news.map((a) => {
              const isOpen = open === a.id;
              return (
                <li key={a.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                  <h3 className="pb-h3" style={{ fontWeight: 'inherit' }}>
                    <button type="button" className="pb-toggle" aria-expanded={isOpen} aria-controls={`ann-${a.id}`} onClick={() => toggle(a)}>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span className="pb-row" style={{ marginBottom: 4 }}>
                          {a.pinned && <span className="pb-tag"><Icon name="pin" size={12} />Pinned</span>}
                          {!a.read && <StatusPill tone="info" size="sm">New</StatusPill>}
                          {a.requireAck && !a.acknowledged && <StatusPill tone="warning" icon="circle-alert" size="sm">Please confirm</StatusPill>}
                        </span>
                        <b style={{ fontSize: 16, display: 'block' }}>{a.title}</b>
                        <span className="pb-meta" style={{ fontWeight: 400 }}>{a.category}, {dayLong(a.postedAt)}, {a.postedBy}</span>
                      </span>
                      <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} />
                    </button>
                  </h3>
                  <div id={`ann-${a.id}`} hidden={!isOpen} className="pb-body">
                    {a.body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
                    {a.requireAck && (a.acknowledged
                      ? <span className="pb-tag pb-good" style={{ fontSize: 14 }}><Icon name="circle-check" size={16} />You confirmed you’ve read this</span>
                      : <div className="pb-actions"><Button size="sm" variant="primary" icon="check" loading={acking === a.id} onClick={() => ack(a)}>Got it</Button></div>)}
                    {a.poll && <p className="pb-meta" style={{ margin: '8px 0 0' }}>This has a poll. Vote under “Polls” below.</p>}
                  </div>
                </li>
              );
            })}
          </ShowMore>
        )}
      </section>

      <section className="card" aria-labelledby="poll-h">
        <h2 id="poll-h" className="serif pb-h2">Polls</h2>
        {!news ? <Skeleton lines={4} /> : !polls.length ? <p className="pb-sub">No open polls right now.</p> : (
          <ul className="pb-list">{polls.map((a) => <Poll key={a.id} a={a} />)}</ul>
        )}
      </section>

      <section className="card" aria-labelledby="tell-h">
        <h2 id="tell-h" className="serif pb-h2">Tell HQ</h2>
        <p className="pb-sub">An idea, a problem with supplies or the app, a product customers ask for. HQ reads every message.</p>
        <form className="pb-stack" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <Select label="Topic" options={TOPICS.map((t) => ({ value: t, label: t }))} value={topic} onChange={(v: string) => setTopic(v as Feedback['topic'])} />
          <TextField label="Message" multiline rows={4} value={message} error={msgError}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setMessage(e.target.value); setMsgError(undefined); }} />
          <div className="pb-actions"><Button type="submit" variant="primary" icon="arrow-up" loading={sending}>Send to HQ</Button></div>
        </form>
      </section>

      <section className="card" aria-labelledby="msg-h">
        <h2 id="msg-h" className="serif pb-h2">Your messages</h2>
        {!mine ? <Skeleton lines={3} /> : !mine.length ? <p className="pb-sub">You haven’t sent anything yet.</p> : (
          <ul className="list-rows">
            {mine.map((f) => (
              <li key={f.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                <div className="pb-row">
                  <span className="pb-grow"><b>{f.topic}</b> <span className="pb-meta">{dayLong(f.at)}, {f.branchName}</span></span>
                  <FeedbackPill f={f} />
                </div>
                <p style={{ margin: 0 }}>{f.message}</p>
                {f.reply && <p className="pb-reply"><b>{f.repliedBy || 'HQ'} replied:</b> {f.reply}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </PartnerShell>
  );
}
