// @meta group="Templates" page height=720 width=1280 subtitle="HQ console skeleton: brand sidebar · photo banner greeting · KPI row · charts · decisions · table"
function App() {
  const nav = [{ label: 'Network', items: [{ id: 'o', label: 'Overview', icon: 'layout-dashboard' }, { id: 'b', label: 'Branches', icon: 'store' }] }, { label: 'Franchise', items: [{ id: 'p', label: 'Pipeline', icon: 'users' }] }];
  const Box = ({ c, h, label, bg = 'var(--surface)', fg }) => <div style={{ gridColumn: `span ${c}`, minHeight: h, background: bg, color: fg, borderRadius: 26, padding: 18 }}><span className="caption">{label}</span></div>;
  return <div style={{ margin: -20, height: 700, overflow: 'hidden' }}><P.AppShell variant="desktop" tone="brand" logoSrc={S.logo} nav={nav} active="o" user={{ name: 'Jun Villanueva', role: 'Franchise Manager' }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 18, padding: '0 8px' }}>
      <Box c={12} h={120} bg="var(--surface-oven)" fg="var(--on-surface-oven)" label="Photo banner · hero-m greeting" />
      <Box c={3} h={90} label="KpiTile" /><Box c={3} h={90} label="KpiTile" /><Box c={3} h={90} label="KpiTile" /><Box c={3} h={90} label="KpiTile" />
      <Box c={7} h={170} label="LineChart" /><Box c={5} h={170} label="BarChart" />
      <Box c={4} h={110} bg="var(--action-primary)" fg="#fff" label="Pipeline (red)" /><Box c={4} h={110} label="Decisions waiting" /><Box c={4} h={110} bg="var(--surface-ube)" fg="#fff" label="Club results (ube)" />
    </div>
  </P.AppShell></div>;
}
