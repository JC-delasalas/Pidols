// @meta group="Atoms" height=210 subtitle="Determinate progress and progress-to-target with a target marker"
function App() {
  return <div className="pv"><div className="pv-grid">
    <Demo label="Upload"><P.ProgressBar value={62} label="Uploading site photo" showValue /></Demo>
    <Demo label="Month-to-date vs target (marker = 100%)"><P.ProgressBar value={108} max={150} marker={100} tone="success" label="108% of target" /></Demo>
    <Demo label="Behind target"><P.ProgressBar value={82} max={150} marker={100} tone="danger" label="82% of target" /></Demo>
    <Demo label="Onboarding"><P.ProgressBar value={4} max={6} label="Step 4 of 6" tone="brand" /></Demo>
  </div></div>;
}
