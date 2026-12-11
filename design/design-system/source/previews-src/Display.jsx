// @meta group="Atoms" height=620 subtitle="Fraunces Black, soft · one per section · lines rise in once"
function App() {
  const [k, setK] = useState(0);
  return <div className="pv">
    <div className="pv-row"><P.Button size="sm" variant="secondary" icon="refresh-cw" onClick={() => setK(k + 1)}>Replay</P.Button></div>
    <div key={k} style={{ display: 'grid', gap: 28 }}>
      <Demo label="level=xl · hero · animate"><div style={{ background: 'var(--surface-oven)', borderRadius: 24, padding: '28px 32px' }}><P.Display as="p" level="xl" tone="flour" lines={['Mainit', 'pa.']} animate /></div></Demo>
      <div className="pv-cols"><Demo label="level=l · section heading"><P.Display as="p" level="l">At the counter</P.Display></Demo>
      <Demo label="level=m · s · title"><div style={{ display: 'grid', gap: 12 }}><P.Display as="p" level="m">Tell us where.</P.Display><P.Display as="p" level="s">Maria.</P.Display><P.Display as="p" level="title">Spanish Bread</P.Display></div></Demo></div>
    </div>
  </div>;
}
