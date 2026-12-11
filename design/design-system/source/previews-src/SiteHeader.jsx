// @meta group="Organisms" height=300 width=1280 subtitle="Composes Logo (badge) · marketing header · overlay on a hero photo or solid on bg · links collapse on phones"
function App() {
  const links = [{ label: 'Breads', href: '#' }, { label: 'Our story', href: '#' }, { label: 'Bread Club', href: '#' }, { label: 'Our brands', href: '#' }, { label: 'Find a store', href: '#' }];
  return <div className="pv">
    <div style={{ background: 'var(--surface-oven)', borderRadius: 20, overflow: 'hidden' }}><P.SiteHeader logoSrc={S.logoCutout} links={links} signIn={{ href: '#' }} cta={{ label: 'Become a franchisee', href: '#' }} /></div>
    <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)' }}><P.SiteHeader tone="solid" logoSrc={S.logoCutout} links={links} cta={{ label: 'Apply now', href: '#' }} /></div>
  </div>;
}
