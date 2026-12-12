// @meta group="Organisms" page height=1100 width=1440 subtitle="The brand cover · one scene art-directed per screen · the full mascot logo · desktop 3:1, tablet 2:1, phone 4:5 behind the bread · rises in once"
function App() {
  const b = S.banner; const lab = { margin: '0 0 10px', fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)' };
  return <div className="pv" style={{ gap: 28 }}>
    <div><p style={lab}>desktop, 1024px and up</p>
      <P.BrandBanner layout="desktop" images={b} mascotSrc={S.mascot} style={{ borderRadius: 24 }} /></div>
    <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 28, alignItems: 'end' }}>
      <div><p style={lab}>tablet, 600 to 1023px</p>
        <P.BrandBanner layout="tablet" images={b} mascotSrc={S.mascot} sub="Pandesal and Filipino breads, baked in small batches through the day." style={{ borderRadius: 24 }} /></div>
      <div><p style={lab}>phone, under 600px</p>
        <P.BrandBanner layout="mobile" images={b} mascotSrc={S.mascot} style={{ borderRadius: 24, maxWidth: 400 }} /></div>
    </div>
  </div>;
}
