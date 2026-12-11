// @meta group="Foundations" page height=580 width=1200 subtitle="One orchestrated moment per page · motion answers actions · everything settles under reduced motion"
function App() {
  const [k, setK] = useState(0); const [seg, setSeg] = useState('pickup');
  const Card = ({ title, token, children }) => <div style={{ background: 'var(--surface)', borderRadius: 20, padding: 20, display: 'grid', gap: 12, alignContent: 'start', minHeight: 190 }}><div><b>{title}</b><p className="pv-note" style={{ marginTop: 4 }}>{token}</p></div>{children}</div>;
  return <div className="pv">
    <div className="pv-row"><P.Button size="sm" variant="secondary" icon="refresh-cw" onClick={() => setK(k + 1)}>Replay all</P.Button><span className="pv-note">With reduced motion turned on, each of these shows its end state at once.</span></div>
    <div key={k} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 16 }}>
      <Card title="Rise · the one hero moment" token="duration-reveal 900ms · ease-rise"><div style={{ background: 'var(--surface-oven)', borderRadius: 16, padding: 16 }}><P.Display as="p" level="s" tone="flour" lines={['Mainit', 'pa.']} animate /></div></Card>
      <Card title="Morph · indicator travels" token="duration-morph 420ms · ease-morph"><P.SegmentedControl tone="brand" size="touch" label="How you get it" value={seg} onChange={setSeg} options={[{ value: 'pickup', label: 'Pick up' }, { value: 'delivery', label: 'Delivery' }]} /></Card>
      <Card title="Count · numbers that matter" token="duration-count 1400ms · ease-out quart"><span className="hero-s"><P.CountUp value={12480} format={(v) => '₱' + Math.round(v).toLocaleString('en-PH')} /></span></Card>
      <Card title="Reveal · content arrives" token="duration-reveal · stagger 90ms"><P.Reveal stagger={90} style={{ display: 'grid', gap: 8 }}>{['Inquire', 'Site approval', 'Grand opening'].map((t) => <div key={t} style={{ background: 'var(--surface-butter)', borderRadius: 12, padding: '10px 14px', fontWeight: 700 }}>{t}</div>)}</P.Reveal></Card>
      <Card title="Draw · data arrives" token="1600ms · ease-rise · class ph-motion"><div className="ph-motion"><P.LineChart title="Net sales" labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov']} series={[{ id: 'a', name: '2026', data: [19.1, 19.6, 19.0, 20.3, 20.9] }]} height={110} /></div></Card>
      <Card title="Ambient · steam" token="duration-ambient 6500ms · loops · hidden under reduced motion"><div style={{ position: 'relative', height: 110, borderRadius: 16, overflow: 'hidden' }}><img src={S.photos.hero} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '30% 70%' }} /><P.Steam size={70} style={{ left: '40%', top: -10 }} /></div></Card>
    </div>
  </div>;
}
