// @meta group="Molecules" height=390 subtitle="Short confirmations; polite live region; undo where possible"
function App() {
  return <div className="pv"><P.Toaster inline>
    <P.Toast tone="success" title="Batch B-0412 marked Ready" description="19 of 20 packs · Pandesal 25 pcs" action={{ label: 'Undo' }} onDismiss={() => {}} />
    <P.Toast tone="offline" title="Saved on this tablet" description="Syncs when the connection is back" />
    <P.Toast tone="danger" title="Couldn't submit PO-2026-00412" description="Commissary cut-off was 2:00 PM. Resubmit for tomorrow?" action={{ label: 'Resubmit' }} onDismiss={() => {}} />
    <P.Toast tone="info" title="Report exported" description="royalty-statement-nov-2026.pdf" action={{ label: 'Open' }} />
  </P.Toaster></div>;
}
