// @meta group="Molecules" height=440 subtitle="Label above, hint below, error replaces hint"
function App() {
  const [v, setV] = useState('Sto. Tomas Bread Ventures Corp.');
  return <div className="pv"><div className="pv-grid">
    <P.TextField label="Franchisee legal name" value={v} onChange={(e) => setV(e.target.value)} required hint="As registered with SEC or DTI" />
    <P.TextField label="Monthly sales target" prefix="₱" defaultValue="1,200,000" inputMode="decimal" className="pv-num" />
    <P.TextField label="Search branch" icon="search" placeholder="Name or code, e.g. STB-01" state="hover" />
    <P.TextField label="Batch yield" suffix="pcs" defaultValue="480" state="focus" />
    <P.TextField label="TIN" defaultValue="123-456-78" error="TIN needs 12 digits: 000-000-000-000" />
    <P.TextField label="Branch code" defaultValue="STB-01" loading hint="Checking it is unique…" />
    <P.TextField label="Royalty rate" defaultValue="5.0%" readOnly hint="Set in the Franchise Agreement" />
    <P.TextField label="Closing date" defaultValue="—" disabled hint="Only for Closed branches" />
    <P.TextField label="Corrective action" multiline rows={3} optional placeholder="What will the branch change, and by when?" />
  </div></div>;
}
