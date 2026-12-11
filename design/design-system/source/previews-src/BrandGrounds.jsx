// @meta group="Foundations" page height=520 width=1200 subtitle="Four grounds, one job each · food is shot on its ground so photos melt into the page"
function App() {
  const G = [['surface-oven', 'on-surface-oven', 'Oven', 'Heroes, story, rewards, sales cards, the app tab bar', S.photos.hero, 'oven-accent'], ['surface-butter', 'on-surface-butter', 'Butter', 'The bread menu, plans, pre-orders, today’s numbers', S.photos.doubleCheeseBread, 'ink-crust'], ['surface-ube', 'on-surface-ube', 'Ube', 'The Bread Club and its exclusives', S.photos.ubeEnsaymada, 'ube-accent'], ['bg', 'ink', 'Flour', 'Reading: brands list, stores, forms, FAQs', null, 'ink-crust']];
  return <div className="pv"><div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 14 }}>
    {G.map(([bg, fg, name, use, img, acc]) => <div key={name} style={{ background: `var(--${bg})`, color: `var(--${fg})`, borderRadius: 24, overflow: 'hidden', border: bg === 'bg' ? '1px solid var(--border)' : 0, display: 'flex', flexDirection: 'column', minHeight: 440 }}>
      {img ? <P.FoodPhoto src={img} alt="" feather={bg === 'surface-oven' ? 'none' : 'radial'} ratio="4 / 3" /> : <div style={{ aspectRatio: '4 / 3', padding: 18, display: 'grid', alignContent: 'center', gap: 10 }}><b className="title-serif">Sto. Tomas, Batangas</b><span className="body" style={{ color: 'var(--ink-crust)' }}>HMB Building</span><span className="body-strong" style={{ color: 'var(--ink-brand)' }}>Get directions</span></div>}
      <div style={{ padding: 18, display: 'grid', gap: 8, marginTop: 'auto' }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: `var(--${acc})` }}>{acc}</span>
        <P.Display as="p" level="title" style={{ color: 'inherit' }}>{name}</P.Display>
        <span style={{ fontSize: 14, lineHeight: 1.45 }}>{use}</span>
        <code style={{ fontSize: 12, opacity: .8 }}>--{bg}</code>
      </div></div>)}
  </div></div>;
}
