// @meta group="Pages" page height=2830 width=1440 subtitle="Website home, first two sections · built only from the system's parts"
function App() {
  const [cat, setCat] = useState('all'); const peso = (v) => '₱' + v.toFixed(2);
  const pick = S.menu.filter((m) => cat === 'all' || m.cat === cat);
  return <div style={{ margin: -20 }}>
    <P.Hero image={S.photos.hero} alt="Freshly baked pandesal spilling out of a brown paper bag, steaming" lines={['Mainit', 'pa.']} steam={{ x: '44%', y: '10%' }} mascot={{ src: S.mascot, size: 640 }}
      header={<P.SiteHeader logoSrc={S.logoCutout} links={[{ label: 'Breads', href: '#' }, { label: 'Our story', href: '#' }, { label: 'Bread Club', href: '#' }, { label: 'Find a store', href: '#' }]} signIn={{ href: '#' }} cta={{ label: 'Become a franchisee', href: '#' }} />}
      lede="Pandesal and the Filipino breads you grew up with, baked in small batches through the day at every branch."
      actions={<><P.Button variant="butter" shape="pill" size="lg">See today's breads</P.Button><P.Button variant="inverse" shape="pill" size="lg">Find a Pidol's near you</P.Button></>} />
    <section style={{ background: 'var(--surface-butter)', color: 'var(--on-surface-butter)', padding: '112px 56px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, marginBottom: 56 }}>
        <P.Reveal effect="clip"><P.Display level="l">At the counter today</P.Display></P.Reveal>
        <div style={{ flex: 'none' }}><P.ChipGroup label="Show" value={cat} onChange={setCat} options={[{ value: 'all', label: 'Everything' }, { value: 'breads', label: 'Breads' }, { value: 'pastries', label: 'Pastries' }, { value: 'cakes', label: 'Cakes' }]} /></div>
      </div>
      <div key={cat} className="ph-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: '48px 32px' }}>
        {pick.map((m) => <P.ProductTile key={m.id} name={m.name} price={peso(m.price)} description={m.desc} unit={m.unit + '.'} image={S.photos[m.photo]} alt={m.name} />)}
      </div>
    </section>
  </div>;
}
