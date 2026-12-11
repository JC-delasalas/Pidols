// @meta group="Organisms" height=380 subtitle="Where an order is · the line fills to the current step, which pulses"
function App() {
  return <div className="pv"><div style={{ background: 'var(--surface)', borderRadius: 24, padding: 20, maxWidth: 380 }}>
    <P.OrderTracker steps={[{ label: 'Order placed', meta: 'Fri 11 Dec, 9:14 PM', status: 'done' }, { label: 'Branch confirmed', meta: 'Added to the 6:35 AM batch', status: 'done' }, { label: 'Baking', meta: 'Out of the oven around 6:55 AM', status: 'current' }, { label: 'Packed and ready', meta: "We'll text you", status: 'todo' }, { label: 'Picked up', meta: 'Show your order number', status: 'todo' }]} />
  </div></div>;
}
