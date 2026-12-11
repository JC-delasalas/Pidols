// @meta group="Molecules" height=430 subtitle="Type-ahead for long lists: branches, products, suppliers"
function App() {
  const opts = S.branches.map((b) => ({ value: b.id, label: b.name, meta: b.id, keywords: b.area + ' ' + b.region }));
  return <div className="pv" style={{ minHeight: 380 }}><div className="pv-grid">
    <P.Combobox label="Branch" options={opts} defaultValue="STB-01" hint="Search by name, code or area" />
    <P.Combobox label="Product" options={S.products.map((p) => ({ value: p.id, label: p.name, meta: p.sku }))} placeholder="e.g. Ensaymada" error="Pick a product to log" />
  </div></div>;
}
