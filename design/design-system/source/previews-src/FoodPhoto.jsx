// @meta group="Atoms" height=340 subtitle="Photos shot on the brand ground · feather melts the edge into it · drift is a slow push-in"
function App() {
  return <div className="pv"><div className="pv-cols pv-cols--3">
    <Demo label="feather=radial on surface-butter"><div style={{ background: 'var(--surface-butter)', borderRadius: 20, padding: 12 }}><P.FoodPhoto src={S.photos.doubleCheeseBread} alt="Double cheese bread" /></div></Demo>
    <Demo label="feather=bottom on surface-ube"><div style={{ background: 'var(--surface-ube)', borderRadius: 20, overflow: 'hidden' }}><P.FoodPhoto src={S.photos.ubeCheesePandesal} alt="Ube cheese pandesal" feather="bottom" ratio="4 / 3" /><div style={{ height: 40 }} /></div></Demo>
    <Demo label="feather=none · drift"><div style={{ borderRadius: 20, overflow: 'hidden' }}><P.FoodPhoto src={S.photos.bakerySpread} alt="A spread of Pidol's breads and cakes" feather="none" drift /></div></Demo>
  </div></div>;
}
