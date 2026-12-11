// @meta group="Pages" page height=1970 width=1180 subtitle="Branch Daily Production & Wastage · tablet landscape · touch density · offline"
function App() {
  const [sel, setSel] = useState('B-0413');
  const b = S.batches.find((x) => x.id === sel);
  const nav = [{ id: 'prod', label: 'Production', icon: 'flame' }, { id: 'shelf', label: 'Shelf', icon: 'croissant' }, { id: 'waste', label: 'Wastage', icon: 'trash-2' }, { id: 'deliv', label: 'Deliveries', icon: 'truck' }, { id: 'close', label: 'Closing', icon: 'list-checks' }];
  return <P.AppShell variant="tablet" logoSrc={S.logo} title="Sto. Tomas – Poblacion" subtitle="Fri 11 Dec · Morning shift 4 AM–12 NN · STB-01" nav={nav} active="prod" user={S.people.baker} sync={{ state: 'offline', pending: 4 }}>
    <P.Banner tone="offline" title="Offline since 6:20 AM">Keep working. 4 changes are saved on this tablet and sync when the Wi-Fi is back.</P.Banner>
    <div className="pv-kpis pv-kpis--4">
      <P.KpiTile label="Batches done" value="5 of 12" footnote="Next: Pandesal · bake 7:40 AM" />
      <P.KpiTile label="Yield vs plan" value="97%" delta={-0.03} deltaFormat={P.format.pts} deltaLabel="vs plan" />
      <P.KpiTile label="Pandesal sold" value="218 packs" delta={0.07} deltaLabel="vs last Fri" />
      <P.KpiTile label="Wastage today" value="₱198" footnote="11 packs Spanish Bread · day-old" />
    </div>
    <P.Card title="Today's bake board" subtitle="Tap a batch to update it" actions={<><P.Button variant="secondary" size="lg" icon="printer">Production sheet</P.Button><P.Button size="lg" icon="plus">Add batch</P.Button></>}>
      <P.BakeBoard ovens={S.ovens} batches={S.batches} now={S.today} startHour={3} endHour={12} selected={sel} onSelect={setSel} density="touch" />
    </P.Card>
    <div className="pv-cols">
      <P.Card title={`${b.product} · ${b.id}`} subtitle={`${S.ovens.find((o) => o.id === b.oven).name} · proof ${P.format.time(b.proofStart)} · bake ${P.format.time(b.bakeStart)}–${P.format.time(b.bakeEnd)}`} actions={<P.StatusPill status="proofing" size="lg" />}>
        <div className="ph-stack-sm" style={{ gap: 20 }}>
          <div className="pv-row" style={{ gap: 24 }}><P.QuantityStepper label="Planned" defaultValue={b.qty} unit={b.unit} size="lg" readOnly /><P.QuantityStepper label="Actual yield" defaultValue={b.qty} unit={b.unit} size="lg" /></div>
          <div className="pv-row"><P.Button size="lg" icon="flame">Start baking</P.Button><P.Button size="lg" variant="secondary" icon="timer">Extend proof 10 min</P.Button></div>
        </div>
      </P.Card>
      <P.Card title="On the shelf now" subtitle="Oldest first · day-old moves to the discount tray">
        <div className="pv-shelf">{[...S.shelf].sort((a, c) => a.bakedAt - c.bakedAt).map((x) => <div key={x.id} className="pv-shelfrow"><div><b>{x.name}</b><p className="pv-note ph-num">{x.onShelf} {x.unit} on shelf</p></div><P.FreshnessTimer variant="bar" product={x.name} bakedAt={x.bakedAt} windowMins={x.windowMins} now={S.today} soldOut={x.onShelf === 0} /></div>)}</div>
      </P.Card>
    </div>
    <P.Card title="Log wastage" subtitle="Day-old, burnt, damaged or bad orders"><P.WastageLogger products={S.shelf.filter((x) => x.onShelf > 0)} defaultProduct="spanish-4" offline /></P.Card>
  </P.AppShell>;
}
