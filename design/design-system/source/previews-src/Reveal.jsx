// @meta group="Atoms" height=300 subtitle="Content arrives as it scrolls into view: rise · scale · clip · stagger children"
function App() {
  const [k, setK] = useState(0);
  const Tile = ({ t }) => <div style={{ background: 'var(--surface-butter)', color: 'var(--on-surface-butter)', borderRadius: 20, padding: 20, fontWeight: 700 }}>{t}</div>;
  return <div className="pv">
    <div className="pv-row"><P.Button size="sm" variant="secondary" icon="refresh-cw" onClick={() => setK(k + 1)}>Replay</P.Button></div>
    <div key={k} className="pv-cols pv-cols--3">
      <Demo label="effect=rise"><P.Reveal><Tile t="Pandesal" /></P.Reveal></Demo>
      <Demo label="effect=scale · delay 150"><P.Reveal effect="scale" delay={150}><Tile t="Ensaymada" /></P.Reveal></Demo>
      <Demo label="effect=clip · delay 300"><P.Reveal effect="clip" delay={300}><Tile t="Mamon" /></P.Reveal></Demo>
    </div>
    <Demo label="stagger=90 · children arrive one after another"><P.Reveal key={'s' + k} stagger={90} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
      <Tile t="1 Inquire" /><Tile t="2 Discovery call" /><Tile t="3 Site approval" /><Tile t="4 Agreement" /></P.Reveal></Demo>
  </div>;
}
