// @meta group="Foundations" page height=1690 width=1200 subtitle="Ready-made covers with the logo and headline baked in · one per screen and platform · logo-only versions too"
function App() {
  const E = S.bannerExports; const wide = E.slice(0, 6); const tall = E.slice(6);
  const Card = ({ e }) => <figure style={{ margin: 0, display: 'grid', gap: 10, alignContent: 'start' }}>
    <img src={e.src} alt={e.name + ' banner'} loading="lazy" style={{ width: '100%', display: 'block', borderRadius: 14, boxShadow: '0 0 0 1px color-mix(in srgb, var(--ink) 10%, transparent)' }} />
    <figcaption style={{ display: 'grid', gap: 2 }}><b style={{ fontSize: 15 }}>{e.name}</b><span className="pv-note">{e.size} · {e.ratio}</span><code style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{e.file}</code></figcaption>
  </figure>;
  return <div className="pv" style={{ gap: 32 }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 28, alignItems: 'start' }}>{wide.map((e) => <Card key={e.file} e={e} />)}</div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: 28, alignItems: 'end' }}>{tall.map((e) => <Card key={e.file} e={e} />)}<p className="pv-note" style={{ margin: 0, alignSelf: 'end' }}>Every size has a logo-only twin (<code>-logo-only.jpg</code>) for when the words go elsewhere. All are in Assets › Banners and in the repo under <code>assets/banners/</code>.</p></div>
  </div>;
}
