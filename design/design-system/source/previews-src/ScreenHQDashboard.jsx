// @meta group="Pages" page height=2070 width=1440 subtitle="HQ Network Dashboard · desktop · HQ Executive"
function App() {
  const [density, setDensity] = useState('comfortable'); const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'light');
  const [sel, setSel] = useState('LAO-12');
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const open = S.branches.filter((b) => b.status === 'open');
  const m = S.monthlyNetSales;
  const nav = [{ label: '', items: [{ id: 'home', label: 'Network dashboard', icon: 'layout-dashboard' }, { id: 'branches', label: 'Branches', icon: 'store', badge: 22 }, { id: 'production', label: 'Production', icon: 'flame' }, { id: 'inventory', label: 'Inventory & POs', icon: 'package', badge: 3 }, { id: 'sales', label: 'Sales & delivery apps', icon: 'trending-up' }] },
    { label: 'Franchise', items: [{ id: 'franchisees', label: 'Franchisees', icon: 'users' }, { id: 'royalties', label: 'Royalties & fees', icon: 'receipt', badge: 2 }, { id: 'audits', label: 'QA audits', icon: 'clipboard-check' }, { id: 'onboarding', label: 'Onboarding', icon: 'list-checks' }] },
    { label: 'Admin', items: [{ id: 'products', label: 'Products & recipes', icon: 'croissant' }, { id: 'settings', label: 'Settings', icon: 'settings' }] }];
  const attention = S.branches.filter((b) => b.wastage > 0.055 || (b.audit && b.audit < 0.8) || b.status === 'suspended');
  return <div data-density={density}>
    <P.AppShell logoSrc={S.logo} nav={nav} active="home" user={S.people.exec} notifications={6} sync={{ state: 'online', lastSynced: '6:41 AM' }}
      header={<P.ScopeSwitcher path={[{ level: 'HQ', label: "Pidol's HQ · all regions" }]} options={{ Region: S.regions.map((r) => ({ id: r, label: r, meta: S.branches.filter((b) => b.region === r).length + ' branches' })) }} />}>
      <P.PageHeader eyebrow="Friday, 11 December 2026" title="Network dashboard" description={`${open.length} open branches · 2 pre-opening · 1 suspended. Month to date, compared with the same days last year.`}
        actions={<><P.SegmentedControl label="Theme" value={theme} onChange={setTheme} options={[{ value: 'light', label: 'Light', icon: 'sun' }, { value: 'dark', label: 'Dark', icon: 'moon' }, { value: 'bright', label: 'Bright' }]} />
          <P.SegmentedControl label="Density" value={density} onChange={setDensity} options={[{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }]} />
          <div style={{ width: 280 }}><P.DateRangePicker label="" today={S.today} defaultValue={{ from: new Date(2026, 11, 1), to: new Date(2026, 11, 11) }} /></div>
          <P.Button variant="secondary" icon="download">Export</P.Button></>} />
      <P.Banner tone="warning" title="3 branches need attention" action={<P.Button size="sm" variant="secondary">Review</P.Button>}>Laoag is suspended after a 61% audit; Lipa and Zamboanga are above 6% wastage for the third week.</P.Banner>
      <div className="pv-kpis pv-kpis--5">
        <P.KpiTile label="Net sales MTD" value="₱8.42M" delta={0.083} spark={[7.1, 7.4, 7.2, 7.8, 7.9, 8.1, 8.42]} sparkCompare={[6.9, 7.0, 7.1, 7.2, 7.4, 7.6, 7.78]} target={1.03} info="POS net of VAT, senior/PWD discounts and returns. Includes delivery apps." />
        <P.KpiTile label="Avg daily sales / branch" value="₱29,560" delta={0.052} spark={[27.1, 27.9, 28.2, 28.0, 28.9, 29.3, 29.56]} />
        <P.KpiTile label="Same-store sales growth" value="+5.6%" delta={0.011} deltaFormat={P.format.pts} deltaLabel="vs Nov" />
        <P.KpiTile label="Wastage" value="4.1%" delta={-0.006} deltaFormat={P.format.pts} goodWhen="down" spark={[5.2, 5.0, 4.8, 4.9, 4.6, 4.4, 4.1]} />
        <P.KpiTile label="QA audit score" value="87%" delta={-0.013} deltaFormat={P.format.pts} target={0.967} targetLabel="Target 90%" />
      </div>
      <div className="pv-kpis pv-kpis--4">
        <P.KpiTile size="sm" label="Sell-through" value="89.6%" delta={0.008} deltaFormat={P.format.pts} />
        <P.KpiTile size="sm" label="Stock-out hours" value="38 h" delta={0.12} goodWhen="down" footnote="This week · 20 branches" />
        <P.KpiTile size="sm" label="Food cost" value="31.8%" delta={0.004} deltaFormat={P.format.pts} goodWhen="down" />
        <P.KpiTile size="sm" label="Labor" value="18.2%" delta={-0.003} deltaFormat={P.format.pts} goodWhen="down" />
      </div>
      <div className="pv-cols pv-cols--2-1">
        <P.Card title="Net sales by month" subtitle="₱ millions · 2026 vs 2025">
          <P.LineChart title="" labels={m.labels.slice(0, 11)} series={[{ id: 'ly', name: '2025', data: m.lastYear.slice(0, 11), role: 'comparison' }, { id: 'ty', name: '2026', data: m.thisYear.slice(0, 11), slot: 1 }]} target={19} area height={260} yFormat={(v) => '₱' + v.toFixed(v % 1 ? 1 : 0) + 'M'} />
        </P.Card>
        <P.Card title="Branch network" subtitle="Dot size = November net sales">
          <P.BranchMap branches={S.branches} selected={sel} onSelect={setSel} height={300} metric={{ key: 'sales', label: 'Net sales', format: (v) => P.format.peso(v, { compact: true }) }} />
        </P.Card>
      </div>
      <div className="pv-cols">
        <P.Card title="Average daily sales" subtitle="Top 10 branches · ticks: target (black), last year (grey)">
          <P.BarChart title="" data={open.map((b) => ({ label: b.name, value: b.ads, target: Math.round(b.ads * (b.sssg < 0.03 ? 1.08 : 0.96)), compare: Math.round(b.ads / (1 + b.sssg)) }))} maxRows={10} showTarget showCompare valueFormat={(v) => P.format.peso(v)} />
        </P.Card>
        <P.Card title="Wastage by weekday" subtitle="By region · last 8 weeks">
          <P.Heatmap title="" rows={S.regions} cols={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} values={[[.024, .026, .027, .029, .033, .041, .031], [.038, .04, .041, .044, .049, .058, .046], [.036, .038, .04, .043, .05, .061, .045], [.035, .037, .039, .041, .047, .056, .043]]} domain={[0.02, 0.065]} />
        </P.Card>
      </div>
      <div className="pv-cols pv-cols--2-1">
        <P.Card title="Branches needing attention" subtitle="Wastage above 5.5%, QA under 80%, or suspended" padding="none">
          <P.DataTable caption="Branches needing attention" rows={attention} height={300} columns={[
            { key: 'name', header: 'Branch', pin: 'left', width: 210, sortable: true, render: (r) => <span><b>{r.name}</b> <span className="ph-mono pv-note">{r.id}</span></span> },
            { key: 'status', header: 'Status', type: 'status', width: 130 }, { key: 'franchisee', header: 'Franchisee', width: 200 },
            { key: 'wastage', header: 'Wastage', type: 'pct', width: 100, sortable: true }, { key: 'audit', header: 'QA', type: 'pct', width: 80, sortable: true }, { key: 'sssg', header: 'SSSG', width: 90, sortable: true, align: 'right', render: (r) => <span className={'ph-num ' + (r.sssg < 0 ? 'ph-text-danger' : '')}>{P.format.delta(r.sssg)}</span> }]}
            bulkActions={[{ label: 'Schedule QA visit', icon: 'clipboard-check', onClick: () => {} }, { label: 'Notify area managers', icon: 'bell', onClick: () => {} }]} />
        </P.Card>
        <P.Card title="Waiting on you" subtitle="2 approvals">
          <P.ApprovalTimeline steps={[{ label: 'Royalty waiver · Sto. Tomas Bread Ventures', status: 'current', actor: 'Jun Villanueva', role: 'recommends partial', time: '2 days', sla: 'SLA 3 days' }, { label: 'Site approval · Makati – Poblacion', status: 'current', actor: 'Franchise team', time: '5 days', sla: 'SLA breached', slaBreached: true }, { label: 'New franchisee · Metro Crumb Holdings', status: 'done', actor: 'You', time: 'Tue' }]} />
          <P.Button variant="secondary" fullWidth>Open approvals</P.Button>
        </P.Card>
      </div>
    </P.AppShell>
  </div>;
}
