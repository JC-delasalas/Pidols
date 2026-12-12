'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from '@/lib/router';
import { useAuth } from '@/auth/AuthContext';
import { AppShell, Button } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { api, ROLE_LABEL } from '@/services';
import { useBranchId } from '@/views/partner/common';
import { PoweredByVelxsyra } from '@/components/auth/Velxsyra';
import { SkipLink } from '@/components/layout/SkipLink';
import { BagButton } from '@/views/club/parts';

const LOGO = '/img/logo/mascot-icon-128.webp';

function useNetSync() {
  const [online, setOnline] = useState(true);
  useEffect(() => { setOnline(navigator.onLine); }, []);
  useEffect(() => {
    const a = () => setOnline(true), b = () => setOnline(false);
    addEventListener('online', a); addEventListener('offline', b);
    return () => { removeEventListener('online', a); removeEventListener('offline', b); };
  }, []);
  return online ? { state: 'online' } : { state: 'offline', pending: 0 };
}

function AppFooter() {
  return (
    <footer className="app-foot">
      <PoweredByVelxsyra tone="light" />
    </footer>
  );
}

/* ---------------- Customer: Premium Bread Club ---------------- */
const CLUB_ROUTES: Record<string, string> = { home: '/club', menu: '/club/menu', rewards: '/club/rewards', plan: '/club/plans', me: '/club/account' };

export function ClubShell({ page, active, title, subtitle, children }: { page: string; active?: keyof typeof CLUB_ROUTES; title: string; subtitle?: string; children: ReactNode }) {
  const nav = useNavigate();
  const { data: vouchers } = useApi(() => api.club.vouchers(), []);
  const ready = (vouchers || []).filter((v) => v.status === 'claimed').length;
  // Five distinct jobs: discover, browse, earn, subscribe, manage. Orders live on Home (active) and in Me (history).
  const items = [
    { id: 'home', label: 'Home', icon: 'layout-dashboard' },
    { id: 'menu', label: 'Menu', icon: 'croissant' },
    { id: 'rewards', label: 'Rewards', icon: 'hand-coins', badge: ready || undefined },
    { id: 'plan', label: 'Plan', icon: 'package' },
    { id: 'me', label: 'Me', icon: 'user' },
  ].map((n) => ({ ...n, href: CLUB_ROUTES[n.id] }));
  return (
    <div className={`app-frame pg-${page}`}>
      <SkipLink target="ph-main" />
      <div className="app">
        <AppShell tone="brand" variant="mobile" logoSrc={LOGO} title={title} subtitle={subtitle} nav={items} active={active}
          header={page === 'clubbag' ? undefined : <BagButton />} onNavigate={(id: string) => nav(CLUB_ROUTES[id])}>
          {/* Pages put focus on main, after the app bar: this lets keyboard users reach the bag in one Tab. */}
          {page !== 'clubbag' && <a className="skip-link" href="/club/bag" onClick={(e) => { e.preventDefault(); nav('/club/bag'); }}>Go to your bag</a>}
          {children}
          <AppFooter />
        </AppShell>
      </div>
    </div>
  );
}

/* ---------------- Franchisee + branch team ---------------- */
const PARTNER_ROUTES: Record<string, string> = { today: '/partner', bake: '/partner/production', club: '/partner/orders', stock: '/partner/stock', more: '/partner/more' };

export function PartnerShell({ page, active, title, subtitle, variant: wanted = 'mobile', children }: { page: string; active: string; title: string; subtitle?: string; variant?: 'mobile' | 'tablet'; children: ReactNode }) {
  const nav = useNavigate();
  // The tablet layout needs room; on phones it scrolled sideways and lost the bottom tabs (audit finding 8).
  const [wide, setWide] = useState(false);
  useEffect(() => {
    if (wanted !== 'tablet') return;
    const mq = window.matchMedia('(min-width: 900px)');
    const on = () => setWide(mq.matches); on();
    mq.addEventListener('change', on); return () => mq.removeEventListener('change', on);
  }, [wanted]);
  const variant = wanted === 'tablet' && wide ? 'tablet' : 'mobile';
  const { session } = useAuth();
  const branchId = useBranchId();
  const { data: orders } = useApi(() => api.partner.clubOrders(branchId), [branchId]);
  const toPack = (orders || []).filter((o) => !['ready', 'picked_up', 'cancelled'].includes(o.status)).length;
  const { data: news } = useApi(() => api.comms.announcements(), []);
  const moreBadge = (news || []).filter((a) => !a.read || (a.requireAck && !a.acknowledged)).length;
  const sync = useNetSync();
  const items = [
    { id: 'today', label: 'Today', icon: 'layout-dashboard' },
    { id: 'bake', label: 'Production', icon: 'flame' },
    { id: 'club', label: 'Club orders', icon: 'receipt', badge: toPack || undefined },
    { id: 'stock', label: 'Stock', icon: 'package' },
    { id: 'more', label: 'More', icon: 'menu', badge: moreBadge || undefined },
  ].map((n) => ({ ...n, href: PARTNER_ROUTES[n.id] }));
  const user = session ? { name: session.user.name, role: session.user.title } : undefined;
  return (
    <div className={`app-frame app-frame--${variant} pg-${page}`}>
      <SkipLink target="ph-main" />
      <div className={variant === 'tablet' ? 'tab ph-motion' : 'app'}>
        <AppShell tone="brand" variant={variant} logoSrc={LOGO} title={title} subtitle={subtitle} nav={items} active={active}
          user={user} sync={sync} onNavigate={(id: string) => nav(PARTNER_ROUTES[id])}>
          {children}
          <AppFooter />
        </AppShell>
      </div>
    </div>
  );
}

/* ---------------- Franchisor HQ console ---------------- */
const HQ_ROUTES: Record<string, string> = {
  network: '/hq', branches: '/hq/branches', reports: '/hq/reports',
  supply: '/hq/supply', compliance: '/hq/compliance', library: '/hq/library',
  pipeline: '/hq/pipeline', onboarding: '/hq/onboarding', royalties: '/hq/royalties', training: '/hq/training',
  comms: '/hq/comms', marketing: '/hq/marketing',
  audit: '/hq/audit', team: '/hq/team',
};

export function HqShell({ page, active, heading, children }: { page: string; active: string; heading: string; children: ReactNode }) {
  const navTo = useNavigate();
  const { session, can, signOut } = useAuth();
  const { data: apps } = useApi(() => api.hq.applications(), []);
  const waiting = (apps || []).filter((a) => a.stage === 'site' && a.siteStatus === 'waiting').length + (apps || []).filter((a) => a.stage === 'inquiry').length;
  const sync = useNetSync();
  const { data: supply } = useApi(() => api.supply.allOrders(), []);
  const newOrders = (supply || []).filter((o) => o.status === 'submitted').length;
  const nav = [
    { label: 'Network', items: [{ id: 'network', label: 'Overview', icon: 'layout-dashboard' }, { id: 'branches', label: 'Branches', icon: 'store' }, { id: 'reports', label: 'Unit reports', icon: 'trending-up' }] },
    { label: 'Operations', items: [{ id: 'supply', label: 'Supply orders', icon: 'truck', badge: newOrders || undefined }, { id: 'compliance', label: 'Compliance', icon: 'clipboard-check' }, { id: 'library', label: 'SOPs and brand', icon: 'file-text' }] },
    { label: 'Franchise', items: [{ id: 'pipeline', label: 'Pipeline', icon: 'users', badge: waiting || undefined }, { id: 'onboarding', label: 'Openings', icon: 'list-checks' }, { id: 'royalties', label: 'Royalties and fees', icon: 'hand-coins' }, { id: 'training', label: 'Training', icon: 'chef-hat' }] },
    { label: 'Communication', items: [{ id: 'comms', label: 'Announcements', icon: 'bell' }, { id: 'marketing', label: 'Marketing', icon: 'bookmark' }] },
    { label: 'Admin', items: [{ id: 'audit', label: 'Audit log', icon: 'history' }, { id: 'team', label: 'Team & access', icon: 'shield-check', locked: !can('hq:admin') }] },
  ].map((g) => ({ ...g, items: g.items.map((n) => ({ ...n, href: HQ_ROUTES[n.id] })) }));
  const role = session?.user.role;
  return (
    <div className={`pg-${page} hq-frame`}>
      <div className="hq ph-motion">
        <AppShell tone="brand" variant="desktop" brand="Pidol's Bakeshop HQ" logoSrc={LOGO} nav={nav} active={active}
          user={session ? { name: session.user.name, role: session.user.title } : undefined} sync={sync}
          onNavigate={(id: string) => navTo(HQ_ROUTES[id])}
          onCommand={() => navTo('/hq/branches')}
          header={
            <div className="hq-head">
              <p className="hq-head__title">{heading}</p>
              {role && <span className={`role-chip role-chip--${role}`}>{ROLE_LABEL[role]}</span>}
              <Button size="sm" variant="secondary" onClick={async () => { await signOut(); navTo('/signin'); }}>Sign out</Button>
            </div>
          }>
          {children}
          <AppFooter />
        </AppShell>
      </div>
    </div>
  );
}
