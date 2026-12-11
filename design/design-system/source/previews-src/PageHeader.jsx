// @meta group="Molecules" height=210 subtitle="Eyebrow · title in Fraunces · one-line context · page actions"
function App() {
  return <div className="pv"><P.PageHeader breadcrumbs={<P.Breadcrumbs items={[{ label: 'Franchisees' }, { label: 'Sto. Tomas Bread Ventures Corp.' }, { label: 'Royalties' }]} />}
    eyebrow="Royalty statement" title="November 2026" description="3 branches · statement RS-2611-0031 · generated 1 Dec 2026, 6:00 AM"
    actions={<><P.Button variant="secondary" icon="printer">Print</P.Button><P.Button icon="hand-coins">Pay ₱210,620.48</P.Button></>}
    meta={<><span>Agreement FA-2023-014</span><span>Royalty 5% · Marketing fund 2%</span><P.StatusPill status="due" size="sm" /></>} /></div>;
}
