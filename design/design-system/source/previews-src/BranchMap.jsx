// @meta group="Organisms" height=570 subtitle="Offline schematic of real coordinates. Shape + colour = status; size = sales"
function App() {
  const [sel, setSel] = useState('STB-01');
  return <div className="pv"><P.BranchMap branches={S.branches} selected={sel} onSelect={setSel} height={480} metric={{ key: 'sales', label: 'Net sales (Nov)', format: (v) => P.format.peso(v, { compact: true }) }} /></div>;
}
