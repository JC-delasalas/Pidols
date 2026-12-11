// @meta group="Molecules" height=460 subtitle="Page-level messages that persist until resolved"
function App() {
  return <div className="pv">
    <P.Banner tone="offline" title="You're offline" action={<P.Button size="sm" variant="secondary" icon="refresh-cw">Try again</P.Button>}>12 wastage entries and 3 batch updates are saved on this tablet and will sync automatically.</P.Banner>
    <P.Banner tone="danger" title="Royalty for November is overdue" action={<P.Button size="sm" variant="danger">Pay ₱210,620.48</P.Button>}>Due 15 Dec 2026. A 2% late fee applies after 22 Dec.</P.Banner>
    <P.Banner tone="warning" title="Stock-out risk at 4 PM">Pandesal sold out at 7 AM yesterday. Add a 3:00 PM batch of 24 packs?</P.Banner>
    <P.Banner tone="success" title="QA audit passed · 92%" onDismiss={() => {}}>Sto. Tomas – Poblacion, 9 Dec. 2 minor findings to close by 16 Dec.</P.Banner>
    <P.Banner tone="info" title="New pricing from 1 Jan 2027">Pandesal 25 pcs moves to ₱80. Shelf labels print from Products › Price list.</P.Banner>
  </div>;
}
