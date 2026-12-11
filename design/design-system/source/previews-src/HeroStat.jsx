// @meta group="Molecules" height=260 subtitle="One number that matters most, counting up · comparisons under a rule"
function App() {
  return <div className="pv"><div className="pv-cols" style={{ maxWidth: 820 }}>
    <P.HeroStat label="Sales so far today" value={12480} format={(v) => '₱' + Math.round(v).toLocaleString('en-PH')} comparisons={[{ label: 'vs last Friday', value: '+7.0%', tone: 'good' }, { label: 'Wastage', value: '₱198, −12%', tone: 'good' }]} />
    <P.HeroStat tone="butter" label="Bread Club pre-orders" value={14} comparisons={[{ label: 'Pack by', value: '7:00 AM' }, { label: 'Exclusives', value: '6' }]} />
  </div></div>;
}
