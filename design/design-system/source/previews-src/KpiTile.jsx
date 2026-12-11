// @meta group="Molecules" height=410 subtitle="Value · delta vs LY (good/bad by meaning) · sparkline · progress to target"
function App() {
  return <div className="pv"><div className="pv-kpis">
    <P.KpiTile label="Net sales MTD" value="₱20.9M" delta={0.089} spark={[17.9, 17.1, 18.6, 18.2, 19.4, 18.8, 19.1, 19.6, 19.0, 20.3, 20.9]} sparkCompare={[16.4, 15.9, 17.2, 17.0, 17.9, 17.6, 17.8, 18.1, 17.7, 18.6, 19.2]} target={1.04} info="POS net of VAT, discounts and returns" />
    <P.KpiTile label="Avg daily sales / branch" value="₱29,560" delta={0.052} spark={[26, 27, 27.5, 28, 27.2, 28.4, 29, 29.6]} />
    <P.KpiTile label="Wastage" value="4.1%" delta={-0.006} deltaFormat={P.format.pts} goodWhen="down" deltaLabel="vs LY" spark={[5.2, 5.0, 4.8, 4.9, 4.6, 4.4, 4.1]} />
    <P.KpiTile label="Stock-out hours" value="38 h" delta={0.12} goodWhen="down" footnote="Across 20 open branches, this week" />
    <P.KpiTile label="QA audit score" value="87%" delta={-0.013} target={0.97} targetLabel="Target 90%" />
    <P.KpiTile label="Food cost" value="31.8%" state="stale" footnote="Cached 6:41 AM · offline" />
  </div></div>;
}
