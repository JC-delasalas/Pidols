// @meta group="Templates" page height=700 width=1200 subtitle="Branch tablet skeleton: brand top bar with big touch tabs · now-card + numbers · full-width board · two work panels"
function App() {
  const Line = ({ w, h = 14 }) => <span style={{ display: 'block', width: w, height: h, borderRadius: 6, background: 'currentColor', opacity: .2 }} />;
  const nav = [{ id: 'today', label: 'Today', icon: 'layout-dashboard' }, { id: 'bake', label: 'Production', icon: 'flame' }, { id: 'stock', label: 'Stock', icon: 'package' }];
  return <div style={{ margin: -20, height: 680, overflow: 'hidden' }}><P.AppShell variant="tablet" tone="brand" logoSrc={S.logo} title="Workspace" subtitle="Branch, date" nav={nav} active="bake">
    <div style={{ display: 'grid', gridTemplateColumns: '8fr 4fr', gap: 18 }}><div style={{ background: 'var(--surface-oven)', color: 'var(--on-surface-oven)', borderRadius: 26, padding: 24, minHeight: 180, display: 'grid', alignContent: 'center', gap: 10 }}><span className="caption">What needs doing now</span><Line w="60%" h={36} /></div><div style={{ background: 'var(--surface-butter)', borderRadius: 26, padding: 24, display: 'grid', gap: 10 }}><span className="caption">Today's numbers</span><Line w="80%" /><Line w="70%" /></div></div>
    <div style={{ background: 'var(--surface)', borderRadius: 26, padding: 24, minHeight: 160 }}><span className="caption">Organism: BakeBoard (full width)</span></div>
  </P.AppShell></div>;
}
