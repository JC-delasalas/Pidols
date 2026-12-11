// @meta group="Organisms" height=390 width=1200 subtitle="Oven lanes over time: hatched = proofing, solid = baking, colour + word = stage"
function App() {
  const [sel, setSel] = useState('B-0413');
  return <div className="pv"><P.BakeBoard ovens={S.ovens} batches={S.batches} now={S.today} startHour={3} endHour={12} selected={sel} onSelect={setSel} /></div>;
}
