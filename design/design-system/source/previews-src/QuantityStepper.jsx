// @meta group="Molecules" height=250 subtitle="Counts with flour-dusted hands: big ± targets, typed entry, arrow keys"
function App() {
  const [a, setA] = useState(24);
  return <div className="pv"><div className="pv-grid">
    <P.QuantityStepper label="Planned yield" value={a} onChange={setA} unit="packs" hint="Pandesal 25 pcs" />
    <P.QuantityStepper label="Actual yield" defaultValue={19} unit="packs" error="5 below plan: add a reason" />
    <P.QuantityStepper label="Delivered" defaultValue={40} unit="kg" readOnly hint="From commissary DR-88213" />
    <div data-density="touch"><P.QuantityStepper label="Wastage" defaultValue={6} size="lg" unit="pcs" /></div>
  </div></div>;
}
