// @meta group="Molecules" height=330 subtitle="Row actions and overflow; locked items explain why"
function App() {
  return <div className="pv" style={{ minHeight: 280 }}><div className="pv-row">
    <P.Menu defaultOpen label="Actions for PO-2026-00412" trigger={<P.Button variant="secondary" iconRight="chevron-down">PO-2026-00412</P.Button>}
      items={[{ label: 'View details', icon: 'eye' }, { label: 'Duplicate as new PO', icon: 'copy' }, { label: 'Download PDF', icon: 'download', hint: '⌘P' },
        { separator: true }, { label: 'Approve', icon: 'circle-check', disabled: true, reason: 'Needs Area Manager role' }, { label: 'Cancel PO', icon: 'circle-x', tone: 'danger' }]} />
    <p className="pv-note">Arrow keys move, Enter selects, Esc closes and returns focus.</p>
  </div></div>;
}
