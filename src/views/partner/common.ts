'use client';
import { useSyncExternalStore } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { useApi } from '@/hooks/useApi';
import { api, type Batch } from '@/services';

// The branch a franchisee with several branches is looking at. Kept per browser tab session.
const BRANCH_KEY = 'pidols.partner.branch';
const branchListeners = new Set<() => void>();
const readPicked = () => (typeof window === 'undefined' ? null : sessionStorage.getItem(BRANCH_KEY));
export function pickBranch(id: string) {
  sessionStorage.setItem(BRANCH_KEY, id);
  branchListeners.forEach((l) => l());
}

/** Every branch this person can open in the partner app (HQ admins get Sto. Tomas for the demo). */
export function useMyBranchIds(): string[] {
  const { session } = useAuth();
  const ids = (session?.user.branchIds || []).filter((b) => b !== '*');
  return ids.length ? ids : ['STB-01'];
}

/** The branch the partner screens show: the one picked in the branch switcher, else the first. */
export function useBranchId() {
  const mine = useMyBranchIds();
  const picked = useSyncExternalStore((l) => { branchListeners.add(l); return () => branchListeners.delete(l); }, readPicked, () => null);
  return picked && mine.includes(picked) ? picked : mine[0];
}

/** The fixed demo bake-day clock (today, 6:42 AM) so schedules line up. */
export function useClock() {
  const { data } = useApi(() => api.partner.clock(), []);
  return data ? new Date(data) : undefined;
}

export type Stage = 'planned' | 'proofing' | 'baking' | 'ready' | 'done';
export function stageOf(b: Batch, now: Date): Stage {
  if (b.status === 'done') return 'done';
  if (b.status === 'baking') return 'baking';
  const t = +now;
  if (t >= +new Date(b.bakeEnd)) return 'ready';
  if (t >= +new Date(b.bakeStart)) return 'baking';
  if (t >= +new Date(b.proofStart)) return 'proofing';
  return 'planned';
}
/** StatusPill key for a stage ("done" shows as approved). */
export const stagePill = (s: Stage) => (s === 'done' ? 'approved' : s);

export const PRODUCT_IMG: Record<string, string> = {
  pandesal: '/img/menu/pandesal', spanish: '/img/menu/spanish', cheese: '/img/menu/double-cheese-bread', ensaymada: '/img/menu/cheese-ensaymada-cream', mamon: '/img/menu/mamon-with-cheese', ube: '/img/menu/ube-ensaymada',
  cinnamon: '/img/menu/cinnamon-roll', loaf: '/img/menu/loaf-bread', pie: '/img/menu/egg-pie',
};
export function imgFor(product: string) {
  const p = product.toLowerCase();
  const k = Object.keys(PRODUCT_IMG).find((x) => p.includes(x));
  return (k ? PRODUCT_IMG[k] : '/img/hero') + '-640.webp';
}
export const shortDay = (d: Date) => d.toLocaleDateString('en-PH', { weekday: 'short', day: 'numeric', month: 'short' });
