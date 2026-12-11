// @meta group="Foundations" page height=3330 width=1200 subtitle="Every product photo in the library, with its Manila Depot price · shot on butter, ube or oven so it melts into its ground"
function App() {
  return <div className="pv" style={{ gap: 36 }}>
    {S.library.map((g) => <section key={g.group} style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16 }}>
        <P.Display as="h2" level="title">{g.group}</P.Display><span className="pv-note">{g.items.length} photos</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 16 }}>
        {g.items.map(([name, key, price]) => <figure key={key} style={{ margin: 0, background: 'var(--surface-butter)', borderRadius: 20, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <img src={S.photos[key]} alt={name} loading="lazy" style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block' }} />
          <figcaption style={{ padding: '12px 14px 14px', display: 'grid', gap: 2 }}>
            <b style={{ fontSize: 15, color: 'var(--on-surface-butter)' }}>{name}</b>
            <span style={{ fontSize: 13, color: 'var(--ink-crust)' }}>{price}</span>
          </figcaption>
        </figure>)}
      </div>
    </section>)}
    <p className="pv-note" style={{ margin: 0 }}>All photos are AI-generated placeholders until the brand shoot. Files: Assets › Photography. Prices: Pidol's Manila Depot, December 2026; branches can differ.</p>
  </div>;
}
