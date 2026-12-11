// @meta group="Pages" page height=970 width=1000 subtitle="Area Manager Store Visit / QA Audit · iOS/Android · touch · one hand"
function App() {
  const [ans, setAns] = useState({ q1: 'pass', q2: 'fail', q3: 'pass', q4: null });
  const items = [{ id: 'q1', text: 'Products on display are inside their freshness window', ref: 'QA-PQ-01' }, { id: 'q2', text: 'Day-old items are on the labelled discount tray only', ref: 'QA-PQ-02' }, { id: 'q3', text: 'Pandesal sampled is soft, golden and 28–32 g per piece', ref: 'QA-PQ-03' }, { id: 'q4', text: 'Shelf price labels match the 1 Jan 2027 price list', ref: 'QA-PQ-04' }];
  const nav = [{ id: 'visits', label: 'Visits', icon: 'map-pin', badge: 2 }, { id: 'branches', label: 'Branches', icon: 'store' }, { id: 'audits', label: 'Audits', icon: 'clipboard-check' }, { id: 'tasks', label: 'Tasks', icon: 'list-checks', badge: 5 }, { id: 'me', label: 'Me', icon: 'user' }];
  const Phone = ({ scroll, caption }) => { const ref = useRef(null); useEffect(() => { if (ref.current) ref.current.scrollTop = scroll; }, []); return <figure className="pv-phonefig"><div className="pv-phone" ref={ref}>{screen}</div><figcaption className="pv-note">{caption}</figcaption></figure>; };
  const screen = <>
    <P.AppShell variant="mobile" logoSrc={S.logo} title="QA audit · STB-01" subtitle="Sto. Tomas – Poblacion · started 9:05 AM" nav={nav} active="audits" sync={{ state: 'syncing', pending: 3 }}>
      <div className="pv-auditprog"><div className="pv-row" style={{ justifyContent: 'space-between' }}><span className="ph-overline">Section 3 of 5</span><span className="ph-num pv-note">14 of 22 items</span></div><P.ProgressBar value={14} max={22} label="14 of 22 items answered" /></div>
      <P.Card eyebrow="Live score" title="87% · Passing" subtitle="Pass mark 80% · 1 critical finding so far" actions={<P.StatusPill status="needs-action" />} />
      <P.Tabs variant="pill" label="Sections" tabs={[{ id: 's1', label: 'Food safety' }, { id: 's2', label: 'Cleanliness' }, { id: 's3', label: 'Freshness' }, { id: 's4', label: 'Service' }]} defaultValue="s3" />
      {items.map((it) => <P.Card key={it.id} className="pv-qcard">
        <p className="pv-q"><b>{it.text}</b><span className="ph-mono pv-note"> {it.ref}</span></p>
        <P.SegmentedControl size="touch" label={it.text} value={ans[it.id]} onChange={(v) => setAns({ ...ans, [it.id]: v })} options={[{ value: 'pass', label: 'Pass', icon: 'check', tone: 'success' }, { value: 'fail', label: 'Fail', icon: 'x', tone: 'danger' }, { value: 'na', label: 'N/A', tone: 'neutral' }]} />
        {ans[it.id] === 'fail' && <div className="ph-stack-sm" style={{ marginTop: 12 }}>
          <P.TextField label="Finding" multiline rows={2} size="touch" defaultValue="4 packs of Spanish Bread (baked yesterday 2 PM) still on the main shelf at 9:10 AM." />
          <P.Button variant="secondary" size="lg" icon="camera" fullWidth>Add photo (1 added)</P.Button>
          <P.Select label="Corrective action owner" size="touch" defaultValue="ana" options={[{ value: 'ana', label: 'Ana Reyes · Branch Supervisor' }, { value: 'ramon', label: 'Ramon Malvar · Owner' }]} />
          <P.TextField label="Fix by" size="touch" defaultValue="Sat 12 Dec 2026" icon="calendar" />
        </div>}
      </P.Card>)}
      <P.Card title="Freshness spot-check" subtitle="From the branch tablet, 9:12 AM">
        <div className="ph-stack-sm">{S.shelf.slice(0, 4).map((x) => <P.FreshnessTimer key={x.id} variant="bar" showName product={x.name} bakedAt={x.bakedAt} windowMins={x.windowMins} now={new Date(2026, 11, 11, 9, 12)} />)}</div>
      </P.Card>
      <div className="pv-row pv-sticky"><P.Button variant="secondary" size="lg">Save draft</P.Button><P.Button size="lg" iconRight="chevron-right" style={{ flex: 1 }}>Next: Service</P.Button></div>
    </P.AppShell></>;
  return <div className="pv-phone-stage"><Phone scroll={0} caption="Top: progress, live score, section tabs" /><Phone scroll={560} caption="A failed item opens finding, photo, owner and due date" /></div>;
}
