// @meta group="Foundations" page height=390 width=1200 subtitle="Proximity in three steps: 8 inside a group · 24 between groups · 96–128 between sections · 12-column grid"
function App() {
  const col = { background: 'color-mix(in srgb, var(--action-primary) 10%, transparent)', height: 120, borderRadius: 4 };
  return <div className="pv">
    <Demo label="12 columns · gutter 24 · margin 48 at 1280">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 24, padding: '0 24px', background: 'var(--surface)', borderRadius: 16 }}>{Array.from({ length: 12 }, (_, i) => <div key={i} style={col} />)}</div>
    </Demo>
    <Demo label="Proximity: related items close, unrelated far">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {[['Pandesal', '₱25.00', '25 pieces'], ['Ensaymada', '₱49.50', 'Big']].map(([n, p, u]) => <div key={n} style={{ background: 'var(--surface-butter)', borderRadius: 20, padding: 24, display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1.5px solid var(--surface-oven)', paddingTop: 8 }}><b className="title-serif">{n}</b><b className="num-l">{p}</b></div>
          <span className="body">{u}</span><span className="caption">space-2 (8) inside · space-6 (24) between tiles · space-24 (96) to the next section</span></div>)}
      </div>
    </Demo>
  </div>;
}
