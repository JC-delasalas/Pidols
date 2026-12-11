// @meta group="Organisms" height=370 subtitle="One row above the data: search, dimension chips, date, clear, result count"
function App() {
  const [q, setQ] = useState(''); const [reg, setReg] = useState(['South Luzon']); const [st, setSt] = useState([]); const [ty, setTy] = useState([]);
  const n = S.branches.filter((b) => (!reg.length || reg.includes(b.region)) && (!st.length || st.includes(b.status)) && (!ty.length || ty.includes(b.type)) && b.name.toLowerCase().includes(q.toLowerCase())).length;
  return <div className="pv" style={{ minHeight: 320 }}><P.FilterBar search={q} onSearch={setQ} searchPlaceholder="Search branches" activeCount={[reg, st, ty].filter((x) => x.length).length} onClear={() => { setReg([]); setSt([]); setTy([]); }} resultLabel={`${n} of ${S.branches.length} branches`}>
    <P.FilterChip label="Region" options={S.regions.map((r) => ({ value: r, label: r, count: S.branches.filter((b) => b.region === r).length }))} value={reg} onChange={setReg} />
    <P.FilterChip label="Status" options={['open', 'pre-opening', 'suspended'].map((s) => ({ value: s, label: P.STATUS[s][2] }))} value={st} onChange={setSt} />
    <P.FilterChip label="Type" options={['Kiosk', 'Inline', 'Standalone'].map((s) => ({ value: s, label: s }))} value={ty} onChange={setTy} />
    <div style={{ width: 260 }}><P.DateRangePicker label="" today={S.today} /></div>
  </P.FilterBar></div>;
}
