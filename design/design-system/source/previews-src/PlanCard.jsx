// @meta group="Molecules" height=520 subtitle="Selectable bread plan · the featured plan sits on butter · one choice per group"
function App() {
  const [v, setV] = useState('gold');
  const plans = [{ id: 'classic', name: 'Classic', tag: 'Starter', summary: '2 bread boxes a month', perks: 'Pre-order any time, member prices' }, { id: 'gold', name: 'Gold', tag: 'Your plan', summary: '4 boxes a month, one every Saturday', perks: 'Plus the monthly exclusive and double points', featured: true }, { id: 'family', name: 'Family', tag: 'Best value', summary: '8 boxes a month, two every week', perks: 'Plus free delivery within 5 km and triple points' }];
  return <div className="pv" style={{ background: 'var(--bg)' }}><div role="radiogroup" aria-label="Plans" style={{ display: 'grid', gap: 10, maxWidth: 380 }}>
    {plans.map((p) => <P.PlanCard key={p.id} {...p} price="[PRICE]" per="a month" selected={v === p.id} onSelect={() => setV(p.id)} />)}
  </div></div>;
}
