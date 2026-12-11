// @meta group="Atoms" height=180 subtitle="Hover or focus; explains, never holds the only copy of an instruction"
function App() {
  return <div className="pv" style={{ paddingTop: 64, paddingLeft: 96 }}><div className="pv-row" style={{ gap: 48 }}>
    <P.Tooltip content="Sell-through = sold ÷ baked, same day" open><P.Button variant="secondary" icon="info">Sell-through</P.Button></P.Tooltip>
    <P.Tooltip content="Last synced 6:41 AM from tablet STB-01-A" side="right" open><P.IconButton icon="refresh-cw" label="Sync status" variant="secondary" /></P.Tooltip>
  </div></div>;
}
