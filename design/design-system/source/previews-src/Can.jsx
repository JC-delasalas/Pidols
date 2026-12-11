// @meta group="Atoms" height=240 subtitle="Permission-aware actions: disable with a reason, hide, or read-only"
function App() {
  return <div className="pv"><div className="pv-grid">
    <Demo label="Allowed (Franchise Manager)"><P.Can allowed><P.Button icon="circle-check">Approve royalty waiver</P.Button></P.Can></Demo>
    <Demo label="Disabled with reason (Area Manager)"><P.Can allowed={false} reason="Royalty waivers need a Franchise Manager." request="Request approval from Jun Villanueva"><P.Button>Approve royalty waiver</P.Button></P.Can></Demo>
    <Demo label="Hidden (Cashier never sees it)"><div className="pv-row"><P.Can allowed={false} mode="hide"><P.Button>Edit price list</P.Button></P.Can><span className="pv-note">Nothing renders: the action is outside the role entirely.</span></div></Demo>
    <Demo label="Read-only field"><P.TextField label="Royalty rate" value="5.0%" readOnly hint="Set in the Franchise Agreement. HQ only." /></Demo>
  </div></div>;
}
