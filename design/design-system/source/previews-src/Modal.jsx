// @meta group="Organisms" height=570 subtitle="Focus-trapped dialog. Destructive confirmations name the object and the consequence"
function App() {
  return <div className="pv pv-split">
    <P.Modal inline title="Suspend Laoag – Rizal St?" tone="danger" description="Orders, deliveries and POS sync stop at the end of today's shift."
      footer={<><P.Button variant="ghost">Keep open</P.Button><P.Button variant="danger">Suspend branch</P.Button></>}>
      <div className="ph-stack-sm">
        <P.Select label="Reason" defaultValue="qa" options={[{ value: 'qa', label: 'Failed QA audit (61%)' }, { value: 'fees', label: 'Unpaid royalties' }, { value: 'other', label: 'Other' }]} />
        <P.TextField label="Type LAO-12 to confirm" placeholder="LAO-12" />
      </div>
    </P.Modal>
    <P.Modal inline size="sm" title="Submit Nov royalty report?" description="Ramon Malvar will be notified to pay ₱210,620.48 by 15 Dec 2026."
      footer={<><P.Button variant="ghost">Back</P.Button><P.Button>Submit</P.Button></>} />
  </div>;
}
