// @meta group="Organisms" height=390 subtitle="Trend over time vs last year (grey, dashed) and target. One axis only"
function App() {
  const m = S.monthlyNetSales;
  return <div className="pv"><P.LineChart title="Network net sales by month" subtitle="₱ millions · 2026 vs 2025 · December in progress" labels={m.labels}
    series={[{ id: 'ly', name: '2025', data: m.lastYear, role: 'comparison' }, { id: 'ty', name: '2026', data: m.thisYear, slot: 1 }]} target={19} area
    yFormat={(v) => v == null ? '—' : '₱' + v.toFixed(v % 1 ? 1 : 0) + 'M'} /></div>;
}
