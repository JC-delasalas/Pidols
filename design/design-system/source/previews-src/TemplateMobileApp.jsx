// @meta group="Templates" page height=930 width=900 subtitle="App screen skeleton: brand AppShell · title · one hero card · supporting cards · floating tab bar"
function App() {
  const nav = [{ id: 'home', label: 'Home', icon: 'layout-dashboard' }, { id: 'shop', label: 'Order', icon: 'croissant' }, { id: 'orders', label: 'Orders', icon: 'receipt' }, { id: 'plan', label: 'Plan', icon: 'package' }, { id: 'me', label: 'Account', icon: 'user' }];
  const Line = ({ w, h = 14 }) => <span style={{ display: 'block', width: w, height: h, borderRadius: 6, background: 'currentColor', opacity: .2 }} />;
  return <div className="pv-phone-stage" style={{ margin: -20, minHeight: 0 }}><div className="pv-phone">
    <P.AppShell variant="mobile" tone="brand" logoSrc={S.logo} title="Screen title" subtitle="Context line" nav={nav} active="home">
      <div style={{ display: 'grid', gap: 8 }}><Line w="40%" /><Line w="60%" h={36} /></div>
      <div style={{ background: 'var(--surface-ube)', color: '#fff', borderRadius: 28, padding: 22, minHeight: 220, display: 'grid', alignContent: 'end', gap: 10 }}><span className="caption">Molecule: PromoCard or HeroStat (one per screen)</span><Line w="70%" h={30} /></div>
      <div style={{ background: 'var(--surface-butter)', borderRadius: 28, padding: 22, minHeight: 130, display: 'grid', gap: 10 }}><span className="caption">Supporting card on surface-butter</span><Line w="80%" /><Line w="50%" /></div>
      <div style={{ background: 'var(--surface)', borderRadius: 24, padding: 18, minHeight: 100, display: 'grid', gap: 10 }}><span className="caption">Detail cards on surface</span><Line w="90%" /></div>
    </P.AppShell></div></div>;
}
