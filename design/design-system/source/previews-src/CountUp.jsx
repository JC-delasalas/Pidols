// @meta group="Atoms" height=150 subtitle="Big numbers count up once when they scroll into view · screen readers get the final value"
function App() {
  const [k, setK] = useState(0);
  return <div className="pv" key={k}>
    <div className="pv-row"><P.Button size="sm" variant="secondary" icon="refresh-cw" onClick={() => setK(k + 1)}>Replay</P.Button></div>
    <div className="pv-row" style={{ gap: 48, alignItems: 'baseline' }}>
      <span className="hero-s"><P.CountUp value={12480} format={(v) => '₱' + Math.round(v).toLocaleString('en-PH')} /></span>
      <span className="hero-s"><P.CountUp value={1240} /> <span className="body">points</span></span>
      <span className="hero-s"><P.CountUp value={0.884} format={(v) => (v * 100).toFixed(1) + '%'} /></span>
    </div>
  </div>;
}
