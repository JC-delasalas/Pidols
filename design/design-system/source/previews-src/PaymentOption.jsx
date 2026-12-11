// @meta group="Molecules" height=380 subtitle="Payment method in a checkout radiogroup · each provider's own logo, unaltered · ₱ for cash"
function App() {
  const [v, setV] = useState('gcash'); const L = S.payLogos;
  const o = [{ id: 'gcash', logo: L.gcash, title: 'GCash', detail: 'Linked to 0917 ••• 4567' }, { id: 'maya', logo: L.maya, logoTone: 'dark', title: 'Maya', detail: 'Pay in the Maya app' }, { id: 'card', logo: [L.visa, L.mastercard], title: 'Debit or credit card', detail: 'Visa or Mastercard' }, { id: 'cash', mark: '₱', title: 'Cash at the counter', detail: 'Pay when you pick up' }];
  return <div className="pv"><div role="radiogroup" aria-label="Pay with" style={{ display: 'grid', gap: 8, maxWidth: 400 }}>
    {o.map((x) => <P.PaymentOption key={x.id} {...x} selected={v === x.id} onSelect={() => setV(x.id)} />)}
  </div></div>;
}
