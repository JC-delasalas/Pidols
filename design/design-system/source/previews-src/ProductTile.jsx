// @meta group="Molecules" height=1090 width=1200 subtitle="Menu item on surface-butter · feature spans two rows · photo lifts on hover · real Manila Depot prices"
function App() {
  const m = S.menu; const peso = (v) => '₱' + v.toFixed(2); const t = (x) => ({ name: x.name, price: peso(x.price), description: x.desc, unit: x.unit + '.', image: S.photos[x.photo], alt: x.name });
  return <div className="pv" style={{ background: 'var(--surface-butter)', borderRadius: 24, padding: 32 }}>
    <div style={{ display: 'grid', gridTemplateColumns: '7fr 5fr', gap: 32, alignItems: 'start' }}>
      <P.ProductTile feature ratio="4 / 5" {...t(m[1])} cta="Reserve a tray" />
      <div style={{ display: 'grid', gap: 40 }}>
        <P.ProductTile {...t(m[3])} />
        <P.ProductTile {...t(m[2])} />
      </div>
    </div>
  </div>;
}
