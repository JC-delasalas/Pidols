// @meta group="Molecules" height=150 subtitle="Single choice in pills · the dark block slides to the chosen chip · wraps on phones"
function App() {
  const [v, setV] = useState('all');
  return <div className="pv"><div style={{ background: 'var(--surface-butter)', borderRadius: 20, padding: 24 }}>
    <P.ChipGroup label="Show" value={v} onChange={setV} options={[{ value: 'all', label: 'Everything' }, { value: 'breads', label: 'Breads' }, { value: 'pastries', label: 'Pastries' }, { value: 'cakes', label: 'Cakes' }]} />
  </div></div>;
}
