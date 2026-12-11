// @meta group="Templates" page height=1100 width=1200 subtitle="Website page skeleton: hero → one idea per section on its own ground → footer"
function App() {
  const Block = ({ h, bg, fg = 'var(--ink)', label, children }) => <div style={{ background: bg, color: fg, minHeight: h, borderRadius: 0, padding: '28px 40px', display: 'grid', alignContent: 'start', gap: 14 }}><span className="caption" style={{ opacity: .85 }}>{label}</span>{children}</div>;
  const Line = ({ w, h = 14, c = 'currentColor' }) => <span style={{ display: 'block', width: w, height: h, borderRadius: 6, background: c, opacity: .22 }} />;
  return <div style={{ margin: -20, display: 'grid' }}>
    <Block h={260} bg="var(--surface-oven)" fg="var(--on-surface-oven)" label="Organism: SiteHeader + Hero (photo, hero-xl, lede, 2 actions)"><div style={{ marginLeft: 'auto', width: 420, display: 'grid', gap: 14 }}><Line w="80%" h={56} /><Line w="60%" h={56} /><Line w="90%" /><Line w="70%" /><div className="pv-row"><P.Button variant="butter" shape="pill">Primary</P.Button><P.Button variant="inverse" shape="pill">Secondary</P.Button></div></div></Block>
    <Block h={220} bg="var(--surface-butter)" fg="var(--on-surface-butter)" label="Section on surface-butter: hero-l heading · ChipGroup · grid of ProductTiles (7 + 5 columns)"><Line w="50%" h={44} /><div style={{ display: 'grid', gridTemplateColumns: '7fr 5fr', gap: 24 }}><Line w="100%" h={90} /><Line w="100%" h={90} /></div></Block>
    <Block h={160} bg="var(--surface-oven)" fg="var(--on-surface-oven)" label="Section on surface-oven: story · quote · timeline"><Line w="40%" h={36} /><Line w="70%" /></Block>
    <Block h={140} bg="var(--surface-ube)" fg="var(--on-surface-ube)" label="Section on surface-ube: Bread Club · PromoCard"><Line w="45%" h={36} /></Block>
    <Block h={120} bg="var(--bg)" label="Sections on bg: lists, forms, store finder"><Line w="35%" h={30} /><Line w="80%" /></Block>
    <Block h={80} bg="var(--surface-oven)" fg="var(--on-surface-oven)" label="Organism: SiteFooter" />
  </div>;
}
