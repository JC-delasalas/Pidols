// @meta group="Organisms" height=840 width=1440 subtitle="Photo hero · the full mascot stands on the bottom edge · headline rises in once · steam over the food · one per page"
function App() {
  return <div style={{ margin: -20 }}><P.Hero image={S.photos.hero} alt="Freshly baked pandesal spilling out of a brown paper bag, steaming" lines={['Mainit', 'pa.']} steam={{ x: '44%', y: '10%' }} mascot={{ src: S.mascot, size: 660 }}
    header={<P.SiteHeader logoSrc={S.logoCutout} links={[{ label: 'Breads', href: '#' }, { label: 'Our story', href: '#' }, { label: 'Bread Club', href: '#' }, { label: 'Find a store', href: '#' }]} signIn={{ href: '#' }} cta={{ label: 'Become a franchisee', href: '#' }} />}
    lede="Pandesal and the Filipino breads you grew up with, baked in small batches through the day at every branch."
    actions={<><P.Button variant="butter" shape="pill" size="lg">See today's breads</P.Button><P.Button variant="inverse" shape="pill" size="lg">Find a Pidol's near you</P.Button></>} /></div>;
}
