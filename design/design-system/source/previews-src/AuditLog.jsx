// @meta group="Organisms" height=390 subtitle="Immutable who · what · before → after · where (web, tablet, mobile, sync)"
function App() {
  return <div className="pv"><P.AuditLog entries={[
    { actor: 'Ana Reyes', role: 'Branch Supervisor', action: 'changed actual yield on', entity: 'B-0412', diff: [{ field: 'Actual yield', from: '20 packs', to: '19 packs' }], reason: 'One tray underproofed', time: '6:34 AM', source: 'tablet' },
    { actor: 'Rico Dimaculangan', role: 'Head Baker', action: 'logged wastage on', entity: 'WL-2612-0088', diff: [{ field: 'Spanish Bread 4 pcs', from: '0', to: '11 packs · ₱198.00' }], time: '5:58 AM', source: 'tablet', syncedLate: true },
    { actor: 'Maricel Santos', role: 'Area Manager', action: 'edited Dec target for', entity: 'STB-01', diff: [{ field: 'Dec target', from: '₱1,250,000', to: '₱1,280,000' }], time: 'Yesterday 4:10 PM', source: 'mobile' },
    { actor: 'System', role: 'POS sync', action: 'closed shift', entity: 'SH-STB01-1210-B', time: 'Yesterday 9:02 PM', source: 'system' }]} /></div>;
}
