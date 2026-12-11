// @meta group="Molecules" height=210 subtitle="Native select for short, known lists (≤ 15 options)"
function App() {
  return <div className="pv"><div className="pv-grid">
    <P.Select label="Branch type" defaultValue="Standalone" options={['Kiosk', 'Inline', 'Standalone']} />
    <P.Select label="Region" placeholder="Choose a region" defaultValue="" options={S.regions} required />
    <P.Select label="Payment method" defaultValue="gcash" options={[{ value: 'cash', label: 'Cash' }, { value: 'gcash', label: 'GCash' }, { value: 'maya', label: 'Maya' }, { value: 'card', label: 'Card' }]} error="GCash is off for kiosks" />
    <P.Select label="Oven" defaultValue="d1" options={S.ovens.map((o) => ({ value: o.id, label: o.name }))} disabled />
  </div></div>;
}
