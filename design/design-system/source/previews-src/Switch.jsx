// @meta group="Atoms" height=210 subtitle="Settings that apply immediately"
function App() {
  return <div className="pv"><div className="pv-grid">
    <div className="ph-stack-sm">
      <P.Switch label="Accept GCash" defaultChecked description="Applies to all counters at STB-01" />
      <P.Switch label="Auto-mark day-old at closing" />
      <P.Switch label="Saving…" defaultChecked loading />
      <P.Switch label="Delivery apps (needs HQ)" disabled />
    </div>
    <div data-density="touch"><P.Switch label="Night shift mode" size="touch" defaultChecked /></div>
  </div></div>;
}
