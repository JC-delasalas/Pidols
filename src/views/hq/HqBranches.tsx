'use client';
// HQ portal · Branches list with search and region filter
import { useState } from 'react';
import { HqShell } from '@/components/Shells';
import { DataTable, SegmentedControl, Skeleton, TextField } from '@/ds';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/services';
import { BRANCH_COLS } from './HqOverview';
import '@/styles/pages/partnerportal.css';
import { LIMITS } from '@/lib/limits';

export default function HqBranches() {
  useTitle('Branches');
  const { data: o } = useApi(() => api.hq.overview(), []);
  const [region, setRegion] = useState('all');
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const rows = (o?.branches || []).filter((b) => (region === 'all' || b.region === region) && (!term || `${b.id} ${b.name} ${b.franchisee} ${b.area}`.toLowerCase().includes(term)));
  return (
    <HqShell page="partnerportal" active="branches" heading="Branches">
      <div className="hq-pad" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44 }}>Branches</h1>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ minWidth: 260, flex: '1 1 260px', maxWidth: 420 }}>
            <TextField label="Search branches" maxLength={LIMITS.search} icon="search" type="search" value={q} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} hint="Name, code, franchisee or area" />
          </div>
          <SegmentedControl tone="brand" label="Region" value={region} onChange={setRegion} options={[{ value: 'all', label: 'All' }, ...(o?.regions || []).map((r) => ({ value: r, label: r }))]} />
        </div>
        <p role="status" aria-live="polite" style={{ margin: 0, fontSize: 14 }}>{o ? `${rows.length} of ${o.branches.length} branches` : ''}</p>
        <div className="tile" style={{ padding: 10 }}>
          {o ? <DataTable caption="Branches" columns={BRANCH_COLS} rows={rows} selectable={false} height={560} /> : <Skeleton lines={8} />}
        </div>
      </div>
    </HqShell>
  );
}
