// @meta group="Organisms" height=620 subtitle="Side sheet for detail and edit without leaving the list"
function App() {
  const b = S.batches[2];
  return <div className="pv" style={{ height: 480 }}>
    <P.Drawer inline width={420} title="Batch B-0413" subtitle="Pandesal 25 pcs · Deck Oven 1"
      footer={<><P.Button variant="ghost">Close</P.Button><P.Button icon="flame">Start baking</P.Button></>}>
      <div className="pv-row"><P.StatusPill status="proofing" /><span className="pv-note">Proofing since 6:30 AM</span></div>
      <P.QuantityStepper label="Planned yield" defaultValue={25} unit="packs" />
      <P.Select label="Oven" defaultValue="d1" options={S.ovens.map((o) => ({ value: o.id, label: o.name }))} />
      <P.ApprovalTimeline steps={[{ label: 'Planned', status: 'done', actor: 'Ana Reyes', time: '9:12 PM' }, { label: 'Proofing', status: 'current', actor: 'Rico Dimaculangan', time: '6:30 AM' }, { label: 'Baking', status: 'pending' }, { label: 'Ready', status: 'pending' }]} />
    </P.Drawer>
  </div>;
}
