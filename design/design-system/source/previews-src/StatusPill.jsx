// @meta group="Atoms" height=340 subtitle="Every lifecycle state: tone + icon + word, never colour alone"
function App() {
  const sets = [['Branch', ['prospect', 'signed', 'pre-opening', 'open', 'suspended', 'closed']], ['Purchase order', ['draft', 'submitted', 'approved', 'rejected', 'delivered', 'reconciled']],
    ['Bake batch', ['planned', 'proofing', 'baking', 'ready', 'sold-out', 'day-old']], ['Freshness & wastage', ['fresh', 'aging', 'day-old', 'waste', 'bad-order']],
    ['Invoices & audits', ['due', 'paid', 'partial', 'overdue', 'passed', 'needs-action', 'failed']], ['Sync', ['synced', 'pending', 'conflict']]];
  return <div className="pv">{sets.map(([l, ss]) => <div key={l} className="pv-line"><span className="pv-label">{l}</span><div className="pv-row">{ss.map((s) => <P.StatusPill key={s} status={s} />)}</div></div>)}
    <div className="pv-line"><span className="pv-label">Sizes</span><div className="pv-row"><P.StatusPill status="baking" size="sm" /><P.StatusPill status="baking" /><P.StatusPill status="baking" size="lg" /></div></div></div>;
}
