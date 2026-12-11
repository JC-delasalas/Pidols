// @meta group="Organisms" height=720 subtitle="Ranking with target ticks (black) and last-year ticks (grey). Below-target values flagged"
function App() {
  const d = S.branches.filter((b) => b.status === 'open').map((b) => ({ label: b.name, meta: b.id, value: b.ads, target: Math.round(b.ads * (1 + (b.sssg < 0.03 ? 0.08 : -0.04))), compare: Math.round(b.ads / (1 + b.sssg)) }));
  return <div className="pv"><P.BarChart title="Average daily sales by branch" subtitle="November 2026 · top 12 of 20 open branches" data={d} maxRows={12} showTarget showCompare highlight="Sto. Tomas – Poblacion" valueFormat={(v) => P.format.peso(v)} /></div>;
}
