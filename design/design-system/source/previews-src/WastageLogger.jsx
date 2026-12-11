// @meta group="Organisms" height=650 width=1024 subtitle="Three taps on a tablet: product → quantity → reason. Works offline"
function App() { return <div className="pv" data-density="touch"><P.WastageLogger products={S.shelf.filter((x) => x.onShelf > 0)} defaultProduct="spanish-4" offline /></div>; }
