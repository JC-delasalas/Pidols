// @meta group="Atoms" height=270 subtitle="Independent yes/no choices; indeterminate for partial selection"
function App() {
  return <div className="pv"><div className="pv-grid">
    <Demo label="States"><div className="ph-stack-sm">
      <P.Checkbox label="Include day-old sales" defaultChecked />
      <P.Checkbox label="All Batangas branches" indeterminate checked description="2 of 3 selected" />
      <P.Checkbox label="Unchecked" />
      <P.Checkbox label="Disabled" disabled />
      <P.Checkbox label="I confirm the cash count" error />
    </div></Demo>
    <Demo label="Touch (branch tablet)"><div className="ph-stack-sm" data-density="touch">
      <P.Checkbox label="Oven pre-heated to 190 °C" defaultChecked size="touch" />
      <P.Checkbox label="Proofing room humidity checked" size="touch" />
    </div></Demo>
  </div></div>;
}
