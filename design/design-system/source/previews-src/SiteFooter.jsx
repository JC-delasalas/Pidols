// @meta group="Organisms" height=510 width=1280 subtitle="Marketing footer on surface-oven"
function App() {
  return <div style={{ margin: -20 }}><P.SiteFooter logoSrc={S.logoCutout} tagline="Mainit pa. Every morning, in every branch." legal="© 2026 Pidol's Bakeshop."
    columns={[{ title: 'Visit', links: [{ label: 'Find a store', href: '#' }, { label: "Today's breads", href: '#' }, { label: 'Bread Club app', href: '#' }] }, { title: 'Franchise', links: [{ label: 'Packages', href: '#' }, { label: 'Apply', href: '#' }, { label: 'Partner sign in', href: '#' }] }, { title: "Pidol's", links: [{ label: 'Our story', href: '#' }, { label: 'Our brands', href: '#' }] }]} /></div>;
}
