// @meta group="Atoms" height=160 subtitle="Square, always labelled for screen readers"
function App() {
  return <div className="pv"><Demo label="Ghost · secondary · sizes · badge"><div className="pv-row">
    <P.IconButton icon="filter" label="Filter branches" /><P.IconButton icon="printer" label="Print production sheet" variant="secondary" />
    <P.IconButton icon="ellipsis" label="More actions for STB-01" size="sm" /><P.IconButton icon="camera" label="Add photo" size="lg" variant="secondary" />
    <P.IconButton icon="bell" label="Notifications, 4 unread" badge={4} /><P.IconButton icon="trash-2" label="Delete" disabled />
    <P.Tooltip content="Refresh branch data" open><P.IconButton icon="refresh-cw" label="Refresh branch data" data-state="focus" /></P.Tooltip>
  </div></Demo></div>;
}
