// @meta group="Atoms" height=500 subtitle="Primary once per view · secondary · ghost · danger · link"
function App() {
  return <div className="pv">
    <div className="pv-grid">
      <Demo label="Variants"><div className="pv-row">
        <P.Button icon="plus">New bake plan</P.Button><P.Button variant="secondary" icon="download">Export</P.Button>
        <P.Button variant="ghost">Cancel</P.Button><P.Button variant="danger" icon="trash-2">Delete draft PO</P.Button><P.Button variant="link">View audit trail</P.Button></div></Demo>
      <Demo label="Sizes · compact 28 · comfortable 36 · touch 48"><div className="pv-row">
        <P.Button size="sm">Approve</P.Button><P.Button>Approve</P.Button><P.Button size="lg" icon="circle-check">Approve batch</P.Button></div></Demo>
    </div>
    <Demo label="States"><div className="pv-row">
      <P.Button>Default</P.Button><P.Button data-state="hover">Hover</P.Button><P.Button data-state="focus">Focus</P.Button><P.Button data-state="active">Pressed</P.Button>
      <P.Button loading>Submitting…</P.Button><P.Button disabled>Disabled</P.Button>
      <P.Can allowed={false} reason="Only Franchise Managers approve royalty adjustments."><P.Button variant="secondary">Approve adjustment</P.Button></P.Can>
      <P.Button variant="secondary" icon="cloud-off">Save offline</P.Button></div></Demo>
    <Demo label="Brand · shape=pill · on photos and brand grounds"><div className="pv-row" style={{ background: 'var(--surface-oven)', padding: 20, borderRadius: 20 }}>
      <P.Button variant="brand" shape="pill" size="lg">Become a franchisee</P.Button><P.Button variant="butter" shape="pill" size="lg">See today's breads</P.Button><P.Button variant="inverse" shape="pill" size="lg">Find a Pidol's near you</P.Button><P.Button variant="butter" shape="pill" href="#">A link that looks like a button</P.Button></div></Demo>
  </div>;
}
