// @meta group="Molecules" height=170 subtitle="Switch views of the same data; 2–5 options"
function App() {
  return <div className="pv"><div className="pv-row">
    <P.SegmentedControl label="Period" defaultValue="mtd" options={[{ value: 'day', label: 'Today' }, { value: 'wtd', label: 'Week' }, { value: 'mtd', label: 'Month' }, { value: 'ytd', label: 'Year' }]} />
    <P.SegmentedControl label="Density" defaultValue="comfortable" options={[{ value: 'compact', label: 'Compact', icon: 'list-checks' }, { value: 'comfortable', label: 'Comfortable' }, { value: 'touch', label: 'Touch' }]} />
  </div>
  <div style={{ maxWidth: 360 }}><P.SegmentedControl tone="brand" size="touch" label="How you get it" defaultValue="pickup" options={[{ value: 'pickup', label: 'Pick up', icon: 'store' }, { value: 'delivery', label: 'Delivery', icon: 'truck' }]} /></div>
  </div>;
}
