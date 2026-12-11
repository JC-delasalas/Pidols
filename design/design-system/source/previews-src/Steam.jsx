// @meta group="Atoms" height=360 subtitle="Steam rising over warm food · only where the food is fresh out of the oven"
function App() {
  return <div className="pv"><div style={{ position: 'relative', height: 300, borderRadius: 24, overflow: 'hidden', background: 'var(--surface-oven)' }}>
    <img src={S.photos.hero} alt="Pandesal spilling from a paper bag" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '30% 65%' }} />
    <P.Steam size={150} style={{ left: '40%', top: -10 }} />
  </div></div>;
}
