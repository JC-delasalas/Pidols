// @meta group="Atoms" height=810 subtitle="Lucide line icons, 2px stroke on a 24px grid, currentColor"
function App() {
  return <div className="pv"><div className="pv-icons">{P.iconNames.map((n) => <div key={n} className="pv-icon"><P.Icon name={n} size={22} /><span>{n}</span></div>)}</div></div>;
}
