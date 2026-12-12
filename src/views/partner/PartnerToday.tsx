'use client';
// Partner app · Today (PartnerToday design canvas)
import { useAuth } from '@/auth/AuthContext';
import { PartnerShell } from '@/components/layout/Shells';
import { useToast } from '@/components/feedback/Toasts';
import { Button, CountUp, FreshnessTimer, Icon, Skeleton, StatusPill } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLong, pesoWhole, time } from '@/lib/format';
import { api } from '@/services';
import { BranchSwitcher } from './BranchSwitcher';
import { imgFor, shortDay, stageOf, stagePill, useBranchId, useClock } from './common';
import '@/styles/pages/partnertoday.css';


const TONE_RANK: Record<string, number> = { alert: 0, warn: 1, info: 2 };

export default function PartnerToday() {
  useTitle('Today');
  const { can, session } = useAuth();
  const toast = useToast();
  const branchId = useBranchId();
  const now = useClock();
  const { data: today } = useApi(() => api.partner.today(branchId), [branchId]);
  const { data: batches } = useApi(() => api.partner.batches(branchId), [branchId]);
  const { data: ovens } = useApi(() => api.partner.ovens(branchId), [branchId]);
  const { data: shelf } = useApi(() => api.partner.shelf(branchId), [branchId]);
  const { data: orders } = useApi(() => api.partner.clubOrders(branchId), [branchId]);
  const finance = can('branch:finance');
  const operate = can('branch:operate');
  const next = now && batches?.filter((b) => ['planned', 'proofing'].includes(stageOf(b, now))).sort((a, b) => +new Date(a.bakeStart) - +new Date(b.bakeStart))[0];
  const nextStage = next && now ? stageOf(next, now) : undefined;
  const oven = ovens?.find((o) => o.id === next?.oven);
  const pending = (orders || []).filter((o) => !['ready', 'picked_up', 'cancelled'].includes(o.status));
  const firstSlot = pending.map((o) => o.slotTime).sort()[0];
  const ube = pending.reduce((a, o) => a + o.lines.filter((l) => l.productId === 'ube').reduce((x, l) => x + l.qty, 0), 0);
  const boxes = pending.filter((o) => o.extras?.includes('Box')).length;
  const town = today?.branch.name.split(' –')[0] || 'Your branch';
  const first = session?.user.name.split(' ')[0];
  const { data: inv } = useApi(() => api.supply.inventory(branchId), [branchId]);
  const { data: docs } = useApi(() => api.compliance.documents(branchId), [branchId]);
  const { data: insp } = useApi(() => api.compliance.inspections(branchId), [branchId]);
  const { data: courses } = useApi(() => api.training.courses(), []);
  const { data: news } = useApi(() => api.comms.announcements(), []);
  const { data: tasks } = useApi(() => api.onboarding.tasks(branchId), [branchId]);
  const { data: supplyOrders } = useApi(() => api.supply.orders(branchId), [branchId]);
  const preOpening = today?.branch.status === 'pre-opening';
  const restock = (inv || []).filter((i) => i.status !== 'ok');
  const out = restock.filter((i) => i.status === 'out');
  const badDocs = (docs || []).filter((d) => d.status === 'expired' || d.status === 'rejected' || (d.status === 'missing' && !preOpening));
  const soonDocs = (docs || []).filter((d) => d.status === 'expiring');
  const openFindings = (insp || []).flatMap((i) => i.findings.filter((f) => f.status === 'open'));
  const dueCourses = (courses || []).filter((c) => c.required && c.progress.status !== 'completed');
  const unread = (news || []).filter((a) => !a.read || (a.requireAck && !a.acknowledged));
  const arriving = (supplyOrders || []).filter((o) => o.status === 'dispatched');
  const openingLeft = (tasks || []).filter((t) => t.status !== 'done');
  const grand = (tasks || []).find((t) => t.title === 'Grand opening');
  const daysToOpen = grand ? Math.max(0, Math.ceil((+new Date(grand.dueAt) - Date.now()) / 864e5)) : undefined;
  const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  const attention = [
    out.length || restock.length ? { href: '/partner/stock', icon: 'package', tone: out.length ? 'alert' : 'warn', title: out.length ? `Out of ${out.map((i) => i.name).slice(0, 2).join(' and ')}${out.length > 2 ? ' and more' : ''}` : `${plural(restock.length, 'item')} running low`, sub: `${plural(restock.length, 'item')} at or below the reorder point. Order from the commissary.` } : null,
    arriving.length ? { href: '/partner/supplies', icon: 'truck', tone: 'info', title: `${plural(arriving.length, 'supply order')} on the truck`, sub: 'Mark it received when it arrives so stock levels update.' } : null,
    badDocs.length ? { href: '/partner/compliance', icon: 'clipboard-check', tone: 'alert', title: `${plural(badDocs.length, 'document')} expired or missing`, sub: badDocs.slice(0, 2).map((d) => d.holder ? `${d.name} (${d.holder})` : d.name).join(', ') + '. Upload the renewal.' } : null,
    soonDocs.length ? { href: '/partner/compliance', icon: 'clock', tone: 'warn', title: `${plural(soonDocs.length, 'permit')} expiring soon`, sub: soonDocs.slice(0, 2).map((d) => d.name).join(', ') + '.' } : null,
    openFindings.length ? { href: '/partner/compliance', icon: 'triangle-alert', tone: openFindings.some((f) => f.severity === 'critical') ? 'alert' : 'warn', title: `${plural(openFindings.length, 'audit finding')} to fix`, sub: openFindings[0].text + '.' } : null,
    dueCourses.length ? { href: '/partner/training', icon: 'chef-hat', tone: dueCourses.some((c) => c.progress.dueAt && +new Date(c.progress.dueAt) < Date.now()) ? 'alert' : 'warn', title: `${plural(dueCourses.length, 'required course')} to finish`, sub: dueCourses.slice(0, 2).map((c) => c.title).join(', ') + '.' } : null,
    unread.length ? { href: '/partner/news', icon: 'bell', tone: 'info', title: `${plural(unread.length, 'message')} from HQ`, sub: unread[0].title + '.' } : null,
  ].filter(Boolean) as { href: string; icon: string; tone: string; title: string; sub: string }[];

  return (
    <PartnerShell page="partnertoday" active="today" title="Pidol's Bakeshop" subtitle={`${town} · ${now ? `${shortDay(now)}, morning shift` : 'morning shift'}`}>
      {preOpening ? (
        <section aria-labelledby="open-h" style={{ background: 'var(--oven)', color: 'var(--flour)', borderRadius: 28, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h1 id="open-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>{daysToOpen != null ? `${daysToOpen} days to opening` : 'Getting ready to open'}</h1>
          <p style={{ margin: 0, fontSize: 15, color: 'var(--flour-mute)' }}>Pidol’s {today?.branch.name}. {openingLeft.length ? `${plural(openingLeft.length, 'step')} left on your opening checklist.` : 'Every opening step is done.'}</p>
          <BranchSwitcher tone="dark" />
          <Button variant="butter" icon="list-checks" href="/partner/opening">Open the checklist</Button>
        </section>
      ) : finance ? (
        <section aria-labelledby="sales-h" style={{ background: 'var(--oven)', color: 'var(--flour)', borderRadius: 28, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <BranchSwitcher tone="dark" />
          <h1 id="sales-h" style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--butter)' }}>Sales so far today</h1>
          <p className="disp num" style={{ fontSize: 56, color: 'var(--flour)' }}>{today ? <CountUp value={today.sales} format={pesoWhole} /> : '…'}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, borderTop: '1px solid rgba(251,245,238,.2)', paddingTop: 14, fontSize: 14 }}>
            <div><p style={{ margin: 0, color: 'var(--flour-mute)' }}>vs same day last week</p><p className="num" style={{ margin: '2px 0 0', fontSize: 18 }}><span className="up">{today ? `${today.salesVsLastWeek >= 0 ? '+' : '−'}${Math.abs(today.salesVsLastWeek * 100).toFixed(1)}%` : '…'}</span></p></div>
            <div><p style={{ margin: 0, color: 'var(--flour-mute)' }}>Wastage</p><p className="num" style={{ margin: '2px 0 0', fontSize: 18, fontWeight: 700 }}>{today ? pesoWhole(today.wastageValue) : '…'} <span className="goodd" style={{ fontSize: 14 }}>{today ? `${today.wastageDelta < 0 ? '−' : '+'}${Math.abs(today.wastageDelta * 100).toFixed(0)}%` : ''}</span></p></div>
          </div>
        </section>
      ) : (
        <section aria-labelledby="hi-h" style={{ background: 'var(--oven)', color: 'var(--flour)', borderRadius: 28, padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h1 id="hi-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>Magandang umaga, {first}.</h1>
          <p style={{ margin: 0, fontSize: 15, color: 'var(--flour-mute)' }}>Wastage logged today: <b className="num" style={{ color: 'var(--flour)' }}>{today ? pesoWhole(today.wastageValue) : '…'}</b>. Sales and royalties are only shown to the franchisee.</p>
        </section>
      )}
      {attention.length > 0 && (
        <section className="card" aria-labelledby="att-h">
          <h2 id="att-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Needs your attention</h2>
          {/* A triage list: never collapsed, most urgent first. */}
          <ul className="list-rows att-list">
            {[...attention].sort((a, b) => (TONE_RANK[a.tone] ?? 3) - (TONE_RANK[b.tone] ?? 3)).map((a) => (
              <li key={a.title} className={`att att--${a.tone}`}>
                <a href={a.href}>
                  <span className="att__ico" aria-hidden="true"><Icon name={a.icon} size={20} /></span>
                  <span className="grow"><b>{a.title}</b><br /><span style={{ fontSize: 13, color: 'var(--crust)' }}>{a.sub}</span></span>
                  <span aria-hidden="true">›</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!preOpening && <a className="card" href="/partner/orders" style={{ background: 'var(--butter)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h2 className="serif" style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Bread Club pre-orders</h2><span aria-hidden="true" style={{ fontSize: 22 }}>›</span></div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}><span className="disp num" style={{ fontSize: 52 }}>{orders ? <CountUp value={pending.length} /> : '…'}</span><span style={{ fontSize: 15, fontWeight: 600 }}>{pending.length ? `to pack, first pickup ${firstSlot}` : 'all packed'}</span></div>
        <p style={{ margin: 0, fontSize: 14, lineHeight: '1.45' }}>{pending.length ? `Includes ${[ube && `${ube} Ube Cheese Ensaymada`, boxes && `${boxes} plan box${boxes === 1 ? '' : 'es'}`].filter(Boolean).join(' and ') || 'regular bread only'}.` : 'Nothing waiting. New pre-orders show up here.'}</p>
      </a>}
      {!preOpening && <section className="card" aria-labelledby="nb-h">
        {!next || !now ? (batches && now ? <p style={{ margin: 0 }}>Every batch for today is in the oven or done.</p> : <Skeleton lines={3} />) : (
          <>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <img src={imgFor(next.product)} alt="" width={72} height={72} style={{ width: 72, height: 72, flex: 'none', borderRadius: 18, objectFit: 'cover' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><h2 id="nb-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Next batch</h2><StatusPill status={stagePill(nextStage!)} size="sm" /></div>
                <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--crust)' }}>{next.product}, {next.qty} {next.unit}, {oven?.name}</p>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: '1.45' }}>In the oven at {time(next.bakeStart)}, ready {time(next.bakeEnd)}. Batch {next.id}.</p>
            {operate ? (
              <Button size="lg" icon="flame" fullWidth onClick={async () => { try { await api.partner.updateBatch(next.id, { status: 'baking' }); toast({ tone: 'success', title: `${next.product} is in the oven`, description: `Out at ${time(next.bakeEnd)}.` }); } catch (e) { toast({ tone: 'danger', title: 'Could not start this batch', description: e instanceof Error ? e.message : 'Please try again.' }); } }}>Start baking</Button>
            ) : <p className="locked-note">Only the branch team can start a batch.</p>}
          </>
        )}
        <a href="/partner/production" style={{ alignSelf: 'center', fontSize: 14, fontWeight: 700, color: 'var(--red-ink)' }}>See today's bake schedule</a>
      </section>}
      {!preOpening && <section className="card" aria-labelledby="sh-h">
        <h2 id="sh-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>On the shelf</h2>
        {shelf && now ? shelf.filter((s) => s.onShelf > 0).slice(0, 4).map((s) => (
          <FreshnessTimer key={s.id} variant="bar" showName product={s.name} bakedAt={s.bakedAt} windowMins={s.windowMins} now={now} />
        )) : <Skeleton lines={3} />}
        <a href="/partner/stock" style={{ alignSelf: 'center', fontSize: 14, fontWeight: 700, color: 'var(--red-ink)' }}>Shelf and wastage</a>
      </section>}
      {finance && today?.royalty && !preOpening && (
        <section className="card" aria-labelledby="roy-h">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h2 id="roy-h" className="serif" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{today.royalty.month} royalty</h2><StatusPill status={today.royalty.status} size="sm" /></div>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--crust)' }}>{today.royalty.status === 'paid' ? <>Paid, <b className="num">{pesoWhole(today.royalty.amount)}</b>. Thank you.</> : <>Statement ready. Due {dayLong(today.royalty.due)}, <b className="num">{pesoWhole(today.royalty.amount)}</b> (royalty, marketing fund and tech fee; sample figures).</>}</p>
          <a href="/partner/finance" style={{ alignSelf: 'flex-start', fontSize: 14, fontWeight: 700, color: 'var(--red-ink)' }}>See statement and pay</a>
        </section>
      )}
    </PartnerShell>
  );
}
