// @meta group="Organisms" height=650 subtitle="Sort · pin · resize · select + bulk · inline edit · saved views · export · totals · virtualise"
function App() {
  const [rows, setRows] = useState(S.branches.filter((b) => b.status !== 'pre-opening'));
  const [sel, setSel] = useState(['LIP-03', 'LAO-12']);
  const cols = [
    { key: 'name', header: 'Branch', pin: 'left', width: 220, sortable: true, render: (r) => <span><b>{r.name}</b> <span className="ph-mono pv-note">{r.id}</span></span> },
    { key: 'status', header: 'Status', type: 'status', width: 130, sortable: true },
    { key: 'region', header: 'Region', width: 120, sortable: true },
    { key: 'sales', header: 'Net sales', type: 'money', width: 140, sortable: true },
    { key: 'ads', header: 'Avg daily sales', type: 'money', width: 140, sortable: true, editable: false },
    { key: 'sellThrough', header: 'Sell-through', type: 'pct', width: 120, sortable: true },
    { key: 'wastage', header: 'Wastage', type: 'pct', width: 110, sortable: true, render: (r) => <span className={r.wastage > 0.06 ? 'ph-text-danger' : ''}>{P.format.pct(r.wastage)}{r.wastage > 0.06 && ' ▲'}</span> },
    { key: 'target', header: 'Dec target', type: 'money', width: 140, editable: true },
    { key: 'audit', header: 'QA score', type: 'pct', width: 100, sortable: true },
  ];
  const data = rows.map((r) => ({ ...r, target: r.target ?? Math.round(r.sales * 1.08 / 1000) * 1000 }));
  return <div className="pv"><P.DataTable caption="Branch performance, November 2026" columns={cols} rows={data} selected={sel} onSelectedChange={setSel} height={460}
    views={['All branches', 'Wastage above 6%', 'My area: Batangas']} activeView="All branches" onExport={() => {}} sort={undefined}
    onEdit={(id, key, v) => setRows(rows.map((r) => r.id === id ? { ...r, [key]: v } : r))}
    bulkActions={[{ label: 'Schedule QA audit', icon: 'clipboard-check', onClick: () => {} }, { label: 'Message owners', icon: 'bell', onClick: () => {} }, { label: 'Suspend', allowed: false, reason: 'Only HQ Executives can suspend branches' }]}
    totals={{ sales: data.reduce((a, r) => a + r.sales, 0), ads: data.reduce((a, r) => a + r.ads, 0) }}
    rowActions={(r) => <P.IconButton size="sm" icon="ellipsis" label={`Actions for ${r.name}`} />} /></div>;
}
