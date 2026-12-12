'use client';
// HQ portal · Audit log of every change made in the apps
import { HqShell } from '@/components/layout/Shells';
import { AuditLog, Skeleton } from '@/design-system';
import { useApi } from '@/hooks/useApi';
import { useTitle } from '@/hooks/useTitle';
import { dayLabel, time } from '@/lib/format';
import { api } from '@/services';
import '@/styles/pages/partnerportal.css';

export default function HqAudit() {
  useTitle('Audit log');
  const { data } = useApi(() => api.hq.audit(), []);
  return (
    <HqShell page="partnerportal" active="audit" heading="Audit log">
      <div className="hq-pad" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '8px 32px 40px' }}>
        <h1 className="disp" style={{ fontSize: 44 }}>Audit log</h1>
        <p style={{ margin: 0, fontSize: 15 }}>Every approval, role change, packed order and wastage entry, newest first.</p>
        <div className="tile">
          {data ? <AuditLog label="Recent changes" entries={data.map((e) => ({ actor: e.actor, action: e.action, entity: e.target, time: `${dayLabel(e.at)}, ${time(e.at)}`, source: e.actor === 'Website' ? 'system' : 'user' }))} /> : <Skeleton lines={8} />}
        </div>
      </div>
    </HqShell>
  );
}
