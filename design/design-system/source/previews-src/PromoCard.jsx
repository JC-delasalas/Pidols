// @meta group="Molecules" height=460 subtitle="A promoted item on its own ground · usually the monthly Club exclusive · lifts on hover"
function App() {
  return <div className="pv"><div className="pv-cols" style={{ maxWidth: 820 }}>
    <P.PromoCard tone="ube" label="Only in the Club this December" title="Ube Ensaymada with cream" price="₱45.00" image={S.photos.ubeEnsaymada} alt="Ube ensaymada with cream filling and grated cheese" />
    <P.PromoCard tone="butter" label="For the holidays" title="Pianono Happy Box" price="from ₱440.00" cta="Pre-order" image={S.photos.happyBoxPianono} alt="Pianono Happy Box with rainbow slices" />
  </div></div>;
}
