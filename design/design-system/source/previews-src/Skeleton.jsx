// @meta group="Atoms" height=230 subtitle="Loading placeholders shaped like the content they replace"
function App() {
  return <div className="pv"><div className="pv-grid">
    <P.KpiTile label="Net sales" loading />
    <P.Card title="Bake batches"><P.Skeleton lines={4} /></P.Card>
    <div className="ph-stack-sm"><P.Skeleton width={180} height={20} /><P.Skeleton height={36} radius={8} /><P.Skeleton width="70%" /></div>
  </div></div>;
}
