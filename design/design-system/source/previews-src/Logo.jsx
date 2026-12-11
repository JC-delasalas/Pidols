// @meta group="Atoms" height=520 subtitle="The brand mascot · badge for headers and footers · icon for app bars · full figure for heroes · never a head shot"
function App() {
  const lab = { margin: '10px 0 0', fontSize: 13, color: 'var(--ink-muted)', fontWeight: 600 };
  return <div className="pv">
    <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr 1.3fr', gap: 20, alignItems: 'stretch' }}>
      <div style={{ background: 'var(--surface-oven)', borderRadius: 24, padding: 28, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 22 }}>
          <P.Logo variant="badge" size="footer" src={S.logoCutout} />
          <P.Logo variant="badge" size="lg" src={S.logoCutout} />
        </div>
        <p style={{ ...lab, color: 'var(--on-surface-oven-muted)' }}>badge · header 132, footer 160, lg 64</p>
      </div>
      <div style={{ background: 'var(--bg-subtle, #FBF3E6)', borderRadius: 24, padding: 28, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
          <P.Logo variant="icon" size="lg" src={S.logo} />
          <P.Logo variant="icon" size="appbar" src={S.logo} />
          <P.Logo variant="icon" size="md" src={S.logo} />
          <P.Logo variant="icon" size="sm" src={S.logo} />
          <P.Logo variant="icon" size="xs" src={S.logo} />
        </div>
        <p style={lab}>icon · lg 64, appbar 52, md 48, sm 36, xs 28</p>
      </div>
      <div style={{ background: 'var(--surface-butter)', borderRadius: 24, padding: '28px 28px 0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden' }}>
        <p style={{ ...lab, margin: 0, color: 'var(--ink-crust, var(--ink))' }}>mascot · the full figure, for heroes and promos</p>
        <P.Logo variant="mascot" size={400} src={S.mascot} style={{ alignSelf: 'center', marginTop: 12 }} />
      </div>
    </div>
  </div>;
}
