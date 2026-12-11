// @meta group="Molecules" height=350 subtitle="Non-modal panel anchored to a trigger; Esc closes and returns focus"
function App() {
  return <div className="pv" style={{ minHeight: 300 }}>
    <P.Popover title="Freshness window" defaultOpen width={300} trigger={<P.Button variant="secondary" icon="timer">Ensaymada Big · 12h window</P.Button>}>
      <div className="ph-stack-sm">
        <P.QuantityStepper label="Window" defaultValue={12} unit="hours" />
        <P.Checkbox label="Mark day-old automatically" defaultChecked />
        <div className="pv-row" style={{ justifyContent: 'flex-end' }}><P.Button size="sm" variant="ghost">Cancel</P.Button><P.Button size="sm">Save</P.Button></div>
      </div>
    </P.Popover>
  </div>;
}
