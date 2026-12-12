'use client';
// Partner app · More: every franchise tool in one place, with counts of what needs attention.
import { useAuth } from '@/auth/AuthContext';
import { PartnerShell } from '@/components/layout/Shells';
import { Icon } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { api, type Permission } from '@/services';
import { BranchSwitcher } from './BranchSwitcher';
import { useBranchId } from './common';
import '@/styles/pages/partnertoday.css';

type Tile = { href: string; icon: string; title: string; sub: string; perm?: Permission; badge?: number; label?: string };

export default function PartnerMore() {
  useTitle('More');
  const { can, session } = useAuth();
  const branchId = useBranchId();
  const finance = can('branch:finance');
  const { data: inv } = useApi(() => api.supply.inventory(branchId), [branchId]);
  const { data: docs } = useApi(() => api.compliance.documents(branchId), [branchId]);
  const { data: lib } = useApi(() => api.library.docs(), []);
  const { data: courses } = useApi(() => api.training.courses(), []);
  const { data: news } = useApi(() => api.comms.announcements(), []);
  const { data: tasks } = useApi(() => api.onboarding.tasks(branchId), [branchId]);
  const { data: fees } = useApi(() => (finance ? api.finance.statements(branchId) : Promise.resolve([])), [branchId, finance]);

  const restock = (inv || []).filter((i) => i.status !== 'ok').length;
  const docIssues = (docs || []).filter((d) => ['expired', 'missing', 'expiring', 'rejected'].includes(d.status)).length;
  const toRead = (lib || []).filter((d) => d.mustAcknowledge && !d.acknowledged).length;
  const toLearn = (courses || []).filter((c) => c.required && c.progress.status !== 'completed').length;
  const unread = (news || []).filter((a) => !a.read || (a.requireAck && !a.acknowledged)).length;
  const feesDue = (fees || []).filter((s) => s.status === 'due' || s.status === 'overdue').length;
  const opening = (tasks || []).filter((t) => t.status !== 'done').length;

  const groups: { title: string; tiles: Tile[] }[] = [
    {
      title: 'Operations', tiles: [
        { href: '/partner/supplies', icon: 'truck', title: 'Order supplies', sub: 'Flour, fillings, packaging from the commissary', badge: restock, label: 'items need restocking' },
        { href: '/partner/stock', icon: 'package', title: 'Stock levels', sub: 'What needs restocking, shelf and wastage' },
        { href: '/partner/compliance', icon: 'clipboard-check', title: 'Permits and audits', sub: 'Permits, contracts, certificates and QA findings', badge: docIssues, label: 'documents need attention' },
        { href: '/partner/library', icon: 'file-text', title: 'SOPs and brand', sub: 'Manuals, recipes, brand assets', badge: toRead, label: 'documents to acknowledge' },
      ],
    },
    {
      title: 'People', tiles: [
        { href: '/partner/training', icon: 'chef-hat', title: 'Training', sub: 'Your courses and your team’s progress', badge: toLearn, label: 'required courses to finish' },
        { href: '/partner/news', icon: 'bell', title: 'News from HQ', sub: 'Announcements, polls and feedback', badge: unread, label: 'unread' },
      ],
    },
    {
      title: 'Business', tiles: [
        { href: '/partner/finance', icon: 'hand-coins', title: 'Royalties and fees', sub: 'Statements, payments, POS and accounting', perm: 'branch:finance', badge: feesDue, label: 'statements due' },
        { href: '/partner/reports', icon: 'trending-up', title: 'Unit reports', sub: 'Sales, costs and margin by branch', perm: 'branch:finance' },
        { href: '/partner/marketing', icon: 'bookmark', title: 'Marketing', sub: 'Approved campaigns, local promos, leads', perm: 'branch:finance' },
        ...(tasks?.length ? [{ href: '/partner/opening', icon: 'list-checks', title: 'Opening checklist', sub: 'Steps to opening day', badge: opening, label: 'steps left' } as Tile] : []),
      ],
    },
  ];

  return (
    <PartnerShell page="partnertoday" active="more" title="More" subtitle={session?.user.title}>
      <section aria-labelledby="more-h" style={{ background: 'var(--oven)', color: 'var(--flour)', borderRadius: 28, padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h1 id="more-h" className="disp" style={{ fontSize: 40, color: 'var(--flour)' }}>Franchise tools</h1>
        <BranchSwitcher tone="dark" />
      </section>
      {groups.map((g) => (
        <section key={g.title} aria-labelledby={`g-${g.title}`} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 id={`g-${g.title}`} className="serif" style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 800 }}>{g.title}</h2>
          <ul className="hub">
            {g.tiles.map((t) => {
              const locked = t.perm && !can(t.perm);
              return (
                <li key={t.href}>
                  <a href={locked ? undefined : t.href} aria-disabled={locked || undefined} role={locked ? 'link' : undefined} aria-describedby={locked ? `why-${t.href}` : undefined}>
                    <span className="hub__ico" aria-hidden="true"><Icon name={locked ? 'lock' : t.icon} size={20} /></span>
                    <b>{t.title}</b>
                    <span className="hub__sub" id={locked ? `why-${t.href}` : undefined}>{locked ? 'Only the franchisee can open this.' : t.sub}</span>
                    {!locked && !!t.badge && <span className="hub__badge">{t.badge}<span className="sr-only"> {t.label}</span></span>}
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <a className="card" href="/partner/account" style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Icon name="user" size={20} /><span style={{ flex: 1, fontWeight: 700 }}>Account, roles and this device</span><span aria-hidden="true">›</span>
      </a>
    </PartnerShell>
  );
}
