// @meta group="Molecules" height=240 subtitle="One choice from 2–5 visible options"
function App() {
  return <div className="pv"><div className="pv-grid">
    <P.RadioGroup label="Royalty basis" defaultValue="net" options={[{ value: 'gross', label: 'Gross sales' }, { value: 'net', label: 'Net sales', description: 'Gross less senior/PWD discounts and returns' }, { value: 'fixed', label: 'Fixed monthly fee', disabled: true }]} />
    <P.RadioGroup label="Audit result" orientation="horizontal" defaultValue="pass" options={[{ value: 'pass', label: 'Pass' }, { value: 'fail', label: 'Fail' }, { value: 'na', label: 'N/A' }]} />
  </div></div>;
}
