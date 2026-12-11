// @meta group="Molecules" height=270 subtitle="Line tabs for page sections, pill tabs for in-card views"
function App() {
  return <div className="pv">
    <P.Tabs label="Branch sections" tabs={[{ id: 'overview', label: 'Overview', content: <p className="pv-note">Sales, freshness and staffing for STB-01.</p> }, { id: 'production', label: 'Production', count: 12, content: <p className="pv-note">12 batches today.</p> }, { id: 'inventory', label: 'Inventory', content: null }, { id: 'audits', label: 'QA audits', count: 2 }, { id: 'docs', label: 'Documents', disabled: true }]} />
    <P.Tabs variant="pill" label="Chart view" tabs={[{ id: 'h', label: 'Hourly' }, { id: 'd', label: 'Daily' }, { id: 'm', label: 'Monthly' }]} />
  </div>;
}
