// @meta group="Organisms" height=480 subtitle="Hourly sales curve vs bake schedule: two aligned panels, one hour axis"
function App() {
  return <div className="pv"><P.SalesVsBakeChart subtitle="Pandesal (pcs) · Sto. Tomas – Poblacion · Thu 10 Dec vs same Thursday 2025" hours={S.hours} sales={S.pandesalSales} salesLY={S.pandesalSalesLY} shelf={S.pandesalShelf} batches={S.pandesalBatches} now={1.7} /></div>;
}
