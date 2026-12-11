// @meta group="Organisms" height=350 subtitle="HQ › Region › Area › Franchisee › Branch. Levels above your role are locked"
function App() {
  const [path, setPath] = useState([{ level: 'HQ', label: "Pidol's HQ" }, { level: 'Region', id: 'South Luzon', label: 'South Luzon' }, { level: 'Area', id: 'bat', label: 'Batangas' }]);
  const options = { Region: S.regions.map((r) => ({ id: r, label: r })), Area: [{ id: 'bat', label: 'Batangas', meta: '3 branches' }, { id: 'cav', label: 'Cavite', meta: '1 branch' }, { id: 'lag', label: 'Laguna', meta: '1 branch' }],
    Franchisee: [{ id: 'stbv', label: 'Sto. Tomas Bread Ventures Corp.', meta: '3 branches' }], Branch: S.branches.filter((b) => b.franchisee.startsWith('Sto. Tomas')).map((b) => ({ id: b.id, label: b.name, meta: b.id })) };
  const change = (i, o) => setPath([...path.slice(0, i), { level: ['HQ', 'Region', 'Area', 'Franchisee', 'Branch'][i], id: o.id, label: o.label }]);
  return <div className="pv" style={{ minHeight: 300 }}>
    <Demo label="HQ executive: every level open"><P.ScopeSwitcher path={path} options={options} onChange={change} /></Demo>
    <Demo label="Area manager: locked to Batangas"><P.ScopeSwitcher path={[{ level: 'HQ', label: "Pidol's HQ" }, { level: 'Region', label: 'South Luzon' }, { level: 'Area', label: 'Batangas' }, { level: 'Franchisee', label: 'Sto. Tomas Bread Ventures' }]} lockedUntil={3} options={{ Franchisee: options.Franchisee, Branch: options.Branch }} /></Demo>
  </div>;
}
