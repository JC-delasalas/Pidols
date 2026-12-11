// @meta group="Molecules" height=480 subtitle="First use · no results · error · offline · no access · all done"
function App() {
  return <div className="pv"><div className="pv-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
    <P.EmptyState compact kind="first-use" title="No bake plan for Saturday yet" description="Start from last Saturday's plan or build one from scratch." action={<P.Button size="sm" icon="copy">Copy last Saturday</P.Button>} />
    <P.EmptyState compact kind="no-results" title="No branches match" description="Try another area or clear the status filter." action={<P.Button size="sm" variant="secondary">Clear filters</P.Button>} />
    <P.EmptyState compact kind="error" title="Couldn't load sales" description="The POS feed for Davao timed out. Your data is safe." action={<P.Button size="sm" variant="secondary" icon="refresh-cw">Retry</P.Button>} />
    <P.EmptyState compact kind="offline" title="Offline" description="Showing the 6:41 AM copy. New entries are saved on this tablet." />
    <P.EmptyState compact kind="no-access" title="Royalty details are HQ-only" description="Ask your Franchise Manager for a copy of the statement." />
    <P.EmptyState compact kind="done" title="All batches logged. Salamat!" description="Closing checklist is next." />
  </div></div>;
}
