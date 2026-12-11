// @meta group="Organisms" height=430 subtitle="Who approved what, when, and who is next. SLA breaches called out"
function App() {
  return <div className="pv"><div className="pv-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
    <P.ApprovalTimeline label="PO-2026-00412 approvals" steps={[
      { label: 'Submitted', status: 'done', actor: 'Ana Reyes', role: 'Branch Supervisor', time: '10 Dec, 1:12 PM' },
      { label: 'Area Manager review', status: 'done', actor: 'Maricel Santos', role: 'Area Manager', time: '10 Dec, 2:40 PM', note: 'Approved. Flour qty trimmed 50 → 40 kg to match last 4 weeks.' },
      { label: 'Commissary confirmation', status: 'current', actor: 'Laguna Commissary', sla: 'due by 6:00 PM', time: 'waiting 16h', slaBreached: true },
      { label: 'Delivered', status: 'pending' }, { label: 'Reconciled', status: 'pending' }]} />
    <P.ApprovalTimeline label="Royalty waiver request" steps={[
      { label: 'Requested', status: 'done', actor: 'Ramon Malvar', role: 'Franchisee Owner', time: '2 Dec' },
      { label: 'Franchise Manager', status: 'returned', actor: 'Jun Villanueva', time: '3 Dec', note: 'Attach the typhoon closure notice for 18–20 Nov.' },
      { label: 'Resubmitted', status: 'done', actor: 'Ramon Malvar', time: '4 Dec' },
      { label: 'HQ Executive', status: 'rejected', actor: 'Teresa Pidol-Ocampo', time: '5 Dec', note: 'Partial: waive marketing fund for 3 days only.' }]} />
  </div></div>;
}
