// @meta group="Molecules" height=480 subtitle="Freshness is always visible: fresh → aging (last 25%) → day-old"
function App() {
  return <div className="pv">
    <div className="pv-grid">{S.shelf.slice(0, 4).map((x) => <P.FreshnessTimer key={x.id} product={x.name} bakedAt={x.bakedAt} windowMins={x.windowMins} now={S.today} />)}
      <P.FreshnessTimer product="Strawberry Loaf" bakedAt={S.shelf[5].bakedAt} windowMins={1440} now={S.today} soldOut /></div>
    <Demo label="Bar variant (tables, lists)"><div className="pv-grid">{S.shelf.slice(0, 4).map((x) => <P.FreshnessTimer key={x.id} variant="bar" showName product={x.name} bakedAt={x.bakedAt} windowMins={x.windowMins} now={S.today} />)}</div></Demo>
    <Demo label="Large (branch tablet)"><P.FreshnessTimer size="lg" product="Pandesal 25 pcs" bakedAt={S.shelf[0].bakedAt} windowMins={480} now={S.today} /></Demo>
  </div>;
}
