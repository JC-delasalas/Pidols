// @meta group="Foundations" height=750 width=1200 subtitle="Same components, three densities: compact (HQ tables) · comfortable (default) · touch (tablet)"
function App() {
  const [d, setD] = useState('comfortable');
  const Block = ({ density }) => <div data-density={density} className="pv-density">
    <p className="pv-label">{density}</p>
    <P.TextField label="Batch yield" defaultValue="24" suffix="packs" />
    <div className="pv-row"><P.Button icon="circle-check">Mark ready</P.Button><P.Button variant="secondary">Edit</P.Button></div>
    <P.Checkbox label="Oven pre-heated" defaultChecked />
    <P.QuantityStepper label="Wastage" defaultValue={3} />
  </div>;
  return <div className="pv">
    <P.SegmentedControl label="Preview density" value={d} onChange={setD} options={[{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }, { value: 'touch', label: 'Touch' }]} />
    <div className="pv-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}><Block density="compact" /><Block density="comfortable" /><Block density="touch" /></div>
    <div data-density={d}><P.DataTable caption="Density demo" selectable={false} columns={[{ key: 'name', header: 'Product', width: 260 }, { key: 'onShelf', header: 'On shelf', type: 'number', width: 120 }, { key: 'state', header: 'Freshness', type: 'status', width: 140 }]} rows={S.shelf} density={d} /></div>
  </div>;
}
