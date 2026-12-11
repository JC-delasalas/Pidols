// @meta group="Molecules" height=490 subtitle="Presets first, calendar second, optional last-year compare"
function App() {
  const [cmp, setCmp] = useState(true);
  return <div className="pv" style={{ minHeight: 440 }}>
    <div className="pv-row" style={{ alignItems: 'flex-start' }}>
      <div style={{ width: 300 }}><P.DateRangePicker label="Reporting period" today={S.today} compare={cmp} onCompareChange={setCmp} inlineOpen /></div>
    </div>
  </div>;
}
