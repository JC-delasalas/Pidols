// @meta group="Molecules" height=370 subtitle="The default container: title, optional actions, body, footer"
function App() {
  return <div className="pv"><div className="pv-grid">
    <P.Card eyebrow="Today · STB-01" title="Freshness on the shelf" actions={<P.IconButton icon="ellipsis" label="Card actions" size="sm" />} footer={<><span>Updated 6:42 AM</span><P.Button variant="link">See all</P.Button></>}>
      <div className="ph-stack-sm">{S.shelf.slice(0, 3).map((x) => <P.FreshnessTimer key={x.id} variant="bar" showName product={x.name} bakedAt={x.bakedAt} windowMins={x.windowMins} now={S.today} />)}</div>
    </P.Card>
    <P.Card interactive title="Davao – Matina" subtitle="DVO-20 · Standalone">
      <div className="pv-row"><P.StatusPill status="open" /><span className="ph-num pv-note">₱1.21M this month</span></div>
    </P.Card>
    <P.Card selected title="Selected" subtitle="Used in pickers and compare mode"><p className="pv-note">Brand border, never colour alone: pair with a check or aria-pressed.</p></P.Card>
  </div></div>;
}
