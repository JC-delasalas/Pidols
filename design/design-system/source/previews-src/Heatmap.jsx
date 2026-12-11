// @meta group="Organisms" height=370 subtitle="Sequential one-hue ramp for magnitude: wastage % by branch × weekday"
function App() {
  const rows = ['Sto. Tomas – Poblacion', 'Tanauan – J.P. Laurel', 'Lipa – Ayala Highway', 'Dasmariñas – Salitran', 'Calamba – Crossing'];
  const vals = [[.028, .031, .029, .033, .041, .052, .038], [.039, .041, .044, .047, .052, .061, .043], [.051, .055, .058, .061, .068, .084, .071], [.022, .024, .025, .027, .031, .038, .029], [.041, .043, .046, .048, .055, .062, .049]];
  return <div className="pv"><P.Heatmap title="Wastage by weekday" subtitle="South Luzon · last 8 weeks · darker = more waste" rows={rows} cols={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} values={vals} domain={[0.02, 0.085]} /></div>;
}
