'use client';
// Lets a franchisee with several branches choose which one the partner screens show.
import { useApi } from '@/hooks/useApi';
import { api } from '@/services';
import { pickBranch, useBranchId, useMyBranchIds } from './common';

export function BranchSwitcher({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const mine = useMyBranchIds();
  const current = useBranchId();
  const { data: branches } = useApi(() => api.catalog.branches(), []);
  if (mine.length < 2) return null;
  return (
    <div className={`branch-switch branch-switch--${tone}`}>
      <label htmlFor="branch-switch">Branch</label>
      <select id="branch-switch" className="native-select" value={current} onChange={(e) => pickBranch(e.target.value)}>
        {mine.map((id) => <option key={id} value={id}>{branches?.find((b) => b.id === id)?.name || id}</option>)}
      </select>
    </div>
  );
}
