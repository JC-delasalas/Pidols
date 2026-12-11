// @meta group="Organisms" height=590 width=1280 subtitle="Desktop shell: role-filtered nav, scope switcher, ⌘K, sync, notifications"
function App() {
  const nav = [{ label: '', items: [{ id: 'home', label: 'Network dashboard', icon: 'layout-dashboard' }, { id: 'branches', label: 'Branches', icon: 'store', badge: 22 }, { id: 'production', label: 'Production', icon: 'flame' }, { id: 'inventory', label: 'Inventory & POs', icon: 'package', badge: 3 }] },
    { label: 'Franchise', items: [{ id: 'franchisees', label: 'Franchisees', icon: 'users' }, { id: 'royalties', label: 'Royalties & fees', icon: 'receipt' }, { id: 'audits', label: 'QA audits', icon: 'clipboard-check' }, { id: 'onboarding', label: 'Onboarding', icon: 'list-checks' }] },
    { label: 'Admin', items: [{ id: 'settings', label: 'Settings', icon: 'settings' }, { id: 'pricing', label: 'Price list', icon: 'hand-coins', locked: true }] }];
  return <div style={{ height: 540, overflow: 'hidden', border: '1px solid var(--border)', borderRadius: 12 }}>
    <P.AppShell logoSrc={S.logo} nav={nav} active="home" user={S.people.franchiseMgr} notifications={4} sync={{ state: 'online', lastSynced: '6:41 AM' }}
      header={<P.ScopeSwitcher path={[{ level: 'HQ', label: "Pidol's HQ" }, { level: 'Region', label: 'South Luzon' }]} options={{ Region: S.regions.map((r) => ({ id: r, label: r })), Area: [{ id: 'bat', label: 'Batangas' }, { id: 'cav', label: 'Cavite' }] }} />}>
      <P.PageHeader eyebrow="South Luzon" title="Good morning, Jun" description="7 branches · net sales ₱6.6M month to date" actions={<P.Button icon="download" variant="secondary">Export</P.Button>} />
      <div className="pv-kpis"><P.KpiTile label="Net sales MTD" value="₱6.6M" delta={0.064} /><P.KpiTile label="Wastage" value="4.1%" delta={-0.006} deltaFormat={P.format.pts} goodWhen="down" /><P.KpiTile label="QA score" value="87%" delta={0.02} /></div>
    </P.AppShell></div>;
}
