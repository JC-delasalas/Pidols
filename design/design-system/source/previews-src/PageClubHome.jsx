// @meta group="Pages" page height=930 width=900 subtitle="Premium Bread Club home · brand AppShell + PromoCard + HeroStat + ProgressBar"
function App() {
  const nav = [{ id: 'home', label: 'Home', icon: 'layout-dashboard' }, { id: 'shop', label: 'Order', icon: 'croissant' }, { id: 'orders', label: 'Orders', icon: 'receipt', badge: 1 }, { id: 'plan', label: 'Plan', icon: 'package' }, { id: 'me', label: 'Account', icon: 'user' }];
  return <div className="pv-phone-stage" style={{ margin: -20, minHeight: 0 }}><div className="pv-phone">
    <P.AppShell variant="mobile" tone="brand" logoSrc={S.logo} title="Premium Bread Club" subtitle="Sto. Tomas branch" nav={nav} active="home">
      <div><p className="body" style={{ margin: '0 0 6px', color: 'var(--ink-crust)' }}>Magandang umaga,</p><P.Display as="h1" level="s">Maria.</P.Display></div>
      <P.PromoCard tone="ube" label="Only in the Club this December" title="Ube Ensaymada with cream" price="₱45.00" image={S.photos.ubeEnsaymada} alt="Ube ensaymada with cream filling" />
      <div style={{ background: 'var(--surface-butter)', borderRadius: 28, padding: 22, display: 'grid', gap: 14 }}>
        <P.Display as="h2" level="title">Your Gold plan</P.Display>
        <div className="ph-motion"><P.ProgressBar value={2} max={4} label="2 of 4 boxes received in December" showValue /></div>
      </div>
      <P.HeroStat label="Pidol's Rewards" value={1240} comparisons={[{ label: 'To a free box', value: '260 points' }, { label: 'Multiplier', value: '2×' }]} />
    </P.AppShell></div></div>;
}
