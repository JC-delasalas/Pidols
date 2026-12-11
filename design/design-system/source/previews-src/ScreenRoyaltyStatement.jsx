// @meta group="Pages" page height=1710 width=1440 subtitle="Franchisee Royalty Statement · desktop + print · Franchisee Owner"
function App() {
  const rows = [
    { id: 'STB-01', branch: 'Sto. Tomas – Poblacion', gross: 1236480, disc: 41270, ret: 11010 },
    { id: 'TAN-02', branch: 'Tanauan – J.P. Laurel', gross: 1003150, disc: 32640, ret: 8110 },
    { id: 'LIP-03', branch: 'Lipa – Ayala Highway', gross: 646320, disc: 21980, ret: 5440 },
  ].map((r) => { const net = r.gross - r.disc - r.ret; return { ...r, net, royalty: net * 0.05, mf: net * 0.02 }; });
  const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
  const fees = sum('royalty') + sum('mf'); const vat = fees * 0.12; const credit = 5531 * 1.12; const due = fees + vat - credit;
  const nav = [{ label: '', items: [{ id: 'home', label: 'My branches', icon: 'store' }, { id: 'orders', label: 'Orders & deliveries', icon: 'truck' }, { id: 'statements', label: 'Royalty statements', icon: 'receipt', badge: 1 }, { id: 'audits', label: 'QA audits', icon: 'clipboard-check' }, { id: 'agreement', label: 'Franchise agreement', icon: 'file-text' }, { id: 'support', label: 'Help from HQ', icon: 'circle-help' }] }];
  const Line = ({ label, value, strong, minus, note }) => <div className={'pv-sumline' + (strong ? ' is-strong' : '')}><span>{label}{note && <span className="pv-note"> · {note}</span>}</span><b className="ph-num">{minus ? '−' : ''}{P.format.peso(value, { decimals: 2 })}</b></div>;
  return <P.AppShell logoSrc={S.logo} brand="Pidol's Franchise" nav={nav} active="statements" user={S.people.owner} notifications={1} sync={{ state: 'online', lastSynced: '6:40 AM' }}
    header={<P.ScopeSwitcher path={[{ level: 'Franchisee', label: 'Sto. Tomas Bread Ventures Corp.' }]} options={{ Branch: rows.map((r) => ({ id: r.id, label: r.branch, meta: r.id })) }} />}>
    <P.PageHeader breadcrumbs={<P.Breadcrumbs items={[{ label: 'Royalty statements' }, { label: 'November 2026' }]} />} eyebrow="Royalty & marketing-fund statement" title="November 2026"
      description="Statement RS-2611-0031 · 3 branches · issued 1 Dec 2026 · due 15 Dec 2026"
      actions={<><P.Button variant="secondary" icon="printer" onClick={() => window.print()}>Print / PDF</P.Button><P.Button variant="secondary" icon="download">Excel</P.Button><P.Button icon="hand-coins">Pay {P.format.peso(due, { decimals: 2 })}</P.Button></>}
      meta={<><P.StatusPill status="due" /><span>Agreement FA-2023-014 · Royalty 5% · Marketing fund 2% of net sales</span></>} />
    <P.Banner tone="info" title="Partial waiver applied">HQ waived the marketing fund for 18–20 Nov (Typhoon closure, approved 5 Dec by Teresa Pidol-Ocampo).</P.Banner>
    <div className="pv-kpis pv-kpis--4">
      <P.KpiTile label="Net sales basis" value={P.format.peso(sum('net'), { compact: true })} delta={0.061} />
      <P.KpiTile label="Royalty (5%)" value={P.format.peso(sum('royalty'))} />
      <P.KpiTile label="Marketing fund (2%)" value={P.format.peso(sum('mf'))} />
      <P.KpiTile label="Amount due" value={P.format.peso(due, { decimals: 2 })} footnote="Due 15 Dec 2026 · 4 days left" />
    </div>
    <div className="ph-print-only pv-letterhead"><img src={S.logo} alt="Pidol's Bakeshop" width="56" height="56" /><div><b>Pidol's Bakeshop · Franchise HQ</b><br />Manila · TIN on file · statements@pidols.example</div></div>
      <P.Card title="Fees by branch" subtitle="All amounts in Philippine pesos, VAT-exclusive" padding="none">
        <P.DataTable caption="Fees by branch, November 2026" selectable={false} rows={rows} columns={[
          { key: 'branch', header: 'Branch', width: 210, render: (r) => <span><b>{r.branch}</b> <span className="ph-mono pv-note">{r.id}</span></span> },
          { key: 'gross', header: 'Gross sales', type: 'money', width: 130 }, { key: 'disc', header: 'SC/PWD disc.', type: 'money', width: 120, render: (r) => '−' + P.format.peso(r.disc) },
          { key: 'ret', header: 'Returns', type: 'money', width: 100, render: (r) => '−' + P.format.peso(r.ret) }, { key: 'net', header: 'Net sales', type: 'money', width: 130 },
          { key: 'royalty', header: 'Royalty 5%', type: 'money', width: 120, render: (r) => P.format.peso(r.royalty, { decimals: 2 }) }, { key: 'mf', header: 'Mktg fund 2%', type: 'money', width: 120, render: (r) => P.format.peso(r.mf, { decimals: 2 }) }]}
          totals={{ gross: sum('gross'), disc: sum('disc'), ret: sum('ret'), net: sum('net'), royalty: sum('royalty'), mf: sum('mf') }} />
      </P.Card>
    <div className="pv-cols pv-cols--3">
      <P.Card title="Amount due" subtitle="RS-2611-0031">
        <div className="pv-sum">
          <Line label="Royalty" value={sum('royalty')} /><Line label="Marketing fund" value={sum('mf')} /><Line label="Subtotal" value={fees} strong />
          <Line label="VAT 12%" value={vat} /><Line label="Waiver credit" note="MF 18–20 Nov incl. VAT" value={credit} minus />
          <Line label="Amount due" value={due} strong />
        </div>
        <div className="ph-stack-sm" style={{ marginTop: 16 }}>
          <P.RadioGroup label="Pay with" defaultValue="bank" options={[{ value: 'bank', label: 'Bank transfer (BPI · InstaPay/PESONet)' }, { value: 'gcash', label: 'GCash for Business' }, { value: 'check', label: 'Check pick-up', description: 'Must clear by 15 Dec' }]} />
          <P.Button fullWidth icon="hand-coins">Pay {P.format.peso(due, { decimals: 2 })}</P.Button>
          <p className="pv-note">A 2% late fee applies to unpaid balances after 22 Dec 2026.</p>
        </div>
      </P.Card>
      <P.Card title="Statement history"><P.ApprovalTimeline steps={[{ label: 'Generated from POS', status: 'done', actor: 'System', time: '1 Dec, 6:00 AM' }, { label: 'Reviewed by Franchise Manager', status: 'done', actor: 'Jun Villanueva', time: '1 Dec, 9:15 AM' }, { label: 'Waiver credit applied', status: 'done', actor: 'Teresa Pidol-Ocampo', time: '5 Dec, 3:02 PM' }, { label: 'Payment', status: 'current', time: 'due 15 Dec' }, { label: 'Official receipt issued', status: 'pending' }]} /></P.Card>
      <P.Card title="Changes to this statement"><P.AuditLog dense entries={[{ actor: 'Teresa Pidol-Ocampo', role: 'HQ Executive', action: 'applied waiver to', entity: 'RS-2611-0031', diff: [{ field: 'Credit', from: '₱0.00', to: '−₱6,194.72' }], reason: 'Typhoon closure, 3 days', time: '5 Dec', source: 'web' }, { actor: 'System', role: 'POS sync', action: 'restated returns for', entity: 'LIP-03', diff: [{ field: 'Returns', from: '₱4,980.00', to: '₱5,440.00' }], time: '1 Dec', source: 'sync' }]} /></P.Card>
    </div>
  </P.AppShell>;
}
