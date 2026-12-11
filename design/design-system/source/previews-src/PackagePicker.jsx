// @meta group="Organisms" height=350 width=1200 subtitle="Big prices to compare · the red block slides to the chosen package · details swap in"
function App() {
  const [v, setV] = useState('store');
  const D = { counter: ['A compact counter for malls, terminals and markets.', '15 to 20 sqm'], store: ['Your own oven and storefront, so you bake on site and sell hot pandesal every morning.', '15 to 20 sqm'], depot: ['Bakes for the counters and stores in its municipality, with exclusive rights.', '100 to 120 sqm'] };
  return <div className="pv" style={{ background: 'var(--bg)' }}><P.PackagePicker value={v} onChange={setV} options={[{ value: 'counter', amount: '₱299K', name: 'Counter', sub: '15 to 20 sqm' }, { value: 'store', amount: '₱500K', name: 'Store', sub: '15 to 20 sqm' }, { value: 'depot', amount: '₱2.5M', name: 'Depot', sub: '100 to 120 sqm' }]}>
    <p className="body-l" style={{ margin: 0, maxWidth: 560 }}>{D[v][0]} Floor area: {D[v][1]}.</p>
  </P.PackagePicker></div>;
}
