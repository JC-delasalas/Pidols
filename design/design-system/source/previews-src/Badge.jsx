// @meta group="Atoms" height=140 subtitle="Counts and short neutral labels; status uses StatusPill"
function App() {
  return <div className="pv"><div className="pv-row">
    <P.Badge count={4} tone="brand" /><P.Badge count={128} /><P.Badge tone="accent">Promo</P.Badge><P.Badge tone="highlight">New</P.Badge>
    <P.Badge>Kiosk</P.Badge><P.Badge tone="info">Company-owned</P.Badge><P.Badge tone="success">Top 10%</P.Badge><P.Badge tone="danger">Over budget</P.Badge>
  </div></div>;
}
