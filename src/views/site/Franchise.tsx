'use client';
import { Logo } from '@/design-system';
// "Become a franchisee" page, from the Franchise design canvas.
import { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { SkipLink } from '@/components/layout/SkipLink';
import { PoweredByVelxsyra } from '@/components/auth/Velxsyra';
import { useTitle } from '../../hooks/useTitle';
import { homeFor } from '../../services';
import { ApplyForm, emptyForm, type ApplyFormState } from './ApplyForm';
import { MobileMenu } from './MobileMenu';
import { AppDownloadLink } from '@/components/pwa/InstallPrompt';
import '../../styles/pages/franchise.css';

type PkgId = 'counter' | 'store' | 'depot';
const IDS: PkgId[] = ['counter', 'store', 'depot'];
const P: Record<PkgId, { kind: string; name: string; short: string; price: string; area: string; best: string; blurb: string; items: string[] }> = {
  counter: { kind: 'Promo package', name: 'Counter', short: '₱299K', price: '₱299,000', area: '15 to 20 sqm', best: 'Malls, terminals and markets', blurb: 'A compact counter that sells Pidol’s breads supplied by a nearby Pidol’s depot. The lightest way to start.',
    items: ['Lighted outdoor signage', 'Counter table with glass', 'Menu board', 'Shelves with baskets', 'POS with printer', 'Microwave, thermos, ice shaver, utensils, ice box', 'Pull-up banner', 'Apron and Pidol’s uniform'] },
  store: { kind: 'Store type bakeshop', name: 'Store', short: '₱500K', price: '₱500,000', area: '15 to 20 sqm', best: 'Neighbourhood streets and town centres', blurb: 'A full storefront with its own oven, so you bake on site and sell hot pandesal every morning.',
    items: ['Lighted outdoor signage with ACP backboard', 'Counter table with glass', 'Menu board with light', 'Pull-up banner and outdoor roll-up banner', 'Pidol’s uniform and apron', 'Tablet and POS printer', 'Shelves with basket trays', '3 mini bakery shelves', 'Airpot, oven, ice box, ice crusher', 'Wall tarp design', '5-year franchise contract'] },
  depot: { kind: 'Full store set-up', name: 'Depot', short: '₱2.5M', price: '₱2,500,000', area: '100 to 120 sqm', best: 'One municipality, with exclusive rights', blurb: 'The municipality depot bakes for the counters and stores around it, and holds the exclusive franchise for its area.',
    items: ['Use of the Pidol’s Bakeshop name and trademark', 'Store design and perspective layout', 'Set-up of 1 full Pidol’s Municipality Depot', 'Space evaluation and approval', 'Business operation system', 'Baking equipment and utensils', 'Operations, marketing and technical support, staff training', 'Mini bakery shelves', 'Product research and development', 'Store opening assistance'] },
};
const faqs = [
  { q: 'Do I need baking experience?', a: 'No. Every package includes training for you and your crew before you open. Your consultant gives you the training schedule when you sign.' },
  { q: 'How long until I can open?', a: 'It depends on your site, fit-out and permits. Your consultant gives you an opening timeline when you sign the agreement.' },
  { q: 'Are there royalties or monthly fees?', a: 'Royalty and marketing-fund rates are set in the Franchise Agreement. Your consultant walks you through them before you sign.' },
  { q: 'Can OFWs or their families franchise?', a: 'Yes. A family member can run the store while you follow sales and royalties in the Pidol’s Bakeshop app.' },
  { q: 'How long is the franchise contract?', a: 'The Store package comes with a 5-year contract. Your consultant confirms the Counter and Depot terms with you.' },
];

export default function Franchise() {
  useTitle('Become a franchisee');
  const { session } = useAuth();
  const [pkg, setPkg] = useState<PkgId>('store');
  const [open, setOpen] = useState(0);
  const [form, setForm] = useState<ApplyFormState>(emptyForm);
  const p = P[pkg];
  return (
    <div className="pg-franchise">
      <div className="pw" style={{width: '100%'}}>
        <SkipLink />
        <header className="hero">
          <img className="bg" src="/img/bakeshop.webp" srcSet="/img/bakeshop-640.webp 640w, /img/bakeshop.webp 1800w" sizes="100vw" fetchPriority="high" width={1800} height={1012} alt="A warm Pidol's-style bakeshop counter at dawn, with cases of fresh pandesal" />
          <div className="shade" />
          <nav className="wrap" aria-label="Main" style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, paddingTop: 28, paddingBottom: 28}}>
            <div className="navlogo-slot" style={{display: 'inline-flex', alignItems: 'center', margin: '-12px 0 -60px'}}><Logo variant="badge" size="header" src="/img/logo/mascot-badge-320.webp" href="/" alt="Pidol's Bakeshop home" className="navlogo" /></div>
            <div className="navlinks" style={{display: 'flex', gap: 32}}>
              <a className="navl" href="#packages">Packages</a>
              <a className="navl" href="#support">What you get</a>
              <a className="navl" href="#steps">How it works</a>
              <a className="navl" href="#faq">Questions</a>
            </div>
            <div style={{display: 'flex', gap: 20, alignItems: 'center'}}>
              <MobileMenu signedIn={!!session} home={session ? homeFor(session.user.role) : '/signin'} signInLabel="Partner sign in"
                links={[['/', 'Home'], ['/menu', 'Menu'], ['#packages', 'Packages'], ['#support', 'What you get'], ['#steps', 'How it works'], ['#faq', 'Questions']]} />
              <AppDownloadLink className="app-dl--nav" />
              {session ? <a className="navl signin" href={homeFor(session.user.role)}>Open my app</a> : <a className="navl signin hide-sm" href="/signin">Partner sign in</a>}
              <a className="btn btn-red" href="#apply" style={{height: 48, padding: '0 22px', fontSize: 15}}>Apply now</a>
            </div>
          </nav>
          <div className="wrap" style={{paddingTop: 110, paddingBottom: 120, display: 'flex', flexDirection: 'column', gap: 28}}>
            <h1 className="disp hl big" style={{fontSize: 132, maxWidth: 760, color: 'var(--flour)', paddingBottom: '.08em'}}><span>Bring</span><span>Pidol's to</span><span>your town.</span></h1>
            <p className="lede" style={{color: 'var(--flour)'}}>Open a bakeshop with a name every Filipino family knows. Every package comes with equipment, training, and the Pidol's Pidol’s Bakeshop app to run your store from day one.</p>
            <div style={{display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center'}}>
              <a className="btn btn-red" href="#apply">Start your application</a>
              <a className="btn btn-ghost" href="#packages">Compare packages</a>
              <span style={{fontSize: 15, color: 'var(--flour-mute)', marginLeft: 8}}>Packages from <b className="num" style={{color: 'var(--butter)'}}>₱299,000</b></span>
            </div>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
        <section id="packages" aria-labelledby="pk-h" style={{background: 'var(--flour)', padding: '120px 0'}}>
          <div className="wrap" style={{display: 'flex', flexDirection: 'column', gap: 56}}>
            <div className="two" style={{display: 'grid', gridTemplateColumns: 'minmax(0,7fr) minmax(0,5fr)', gap: 48, alignItems: 'end'}}>
              <h2 id="pk-h" className="disp big ph-in-view ph-in-view--clip" style={{fontSize: 104}}>Three ways to open</h2>
              <p className="lede" style={{color: 'var(--crust)'}}>Start small with a counter, bake on site with a store, or supply a whole municipality from a depot.</p>
            </div>
            <div>
              <div className="pkrow" role="group" aria-label="Choose a package">
                <span className={'pkthumb at-' + IDS.indexOf(pkg)} aria-hidden="true" />
                {IDS.map((id) => (
                  <button key={id} type="button" className="pkbtn" aria-pressed={pkg === id} onClick={() => setPkg(id)}><span className="amt num">{P[id].short}</span><span className="nm">{P[id].name}</span><span className="sub">{P[id].area}</span></button>
                ))}
              </div>
                <div key={pkg} className="two pkdetail" style={{display: 'grid', gridTemplateColumns: 'minmax(0,5fr) minmax(0,7fr)', gap: 64, paddingTop: 48, borderTop: '1.5px solid var(--oven)'}}>
                  <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
                    <p style={{margin: 0, fontWeight: 700, color: 'var(--red-ink)'}}>{p.kind}</p>
                    <h3 className="serif" style={{margin: 0, fontSize: 56, lineHeight: 1, fontWeight: 800}}>{p.name}, <span className="num">{p.price}</span></h3>
                    <p className="lede" style={{color: 'var(--crust)', fontSize: 18}}>{p.blurb}</p>
                    <dl style={{margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '10px 24px', fontSize: 16}}>
                      <dt style={{fontWeight: 700}}>Floor area</dt><dd style={{margin: 0}}>{p.area}</dd>
                      <dt style={{fontWeight: 700}}>Best for</dt><dd style={{margin: 0}}>{p.best}</dd>
                    </dl>
                    <a className="btn btn-red" href="#apply" onClick={() => setForm((f) => ({ ...f, packageId: pkg }))} style={{alignSelf: 'flex-start'}}>Apply for the {p.name}</a>
                  </div>
                  <div>
                    <h4 style={{margin: '0 0 6px', fontSize: 17}}>What's in the package</h4>
                    <ul className="inc">
                      {p.items.map((it) => (
                        <li key={it}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg><span>{it}</span></li>
                      ))}
                    </ul>
                  </div>
                </div>
            </div>
            <div className="cmpbox" tabIndex={0} role="region" aria-label="Package comparison (scrolls sideways)">
              <table className="cmp">
                <caption style={{textAlign: 'left', paddingBottom: 14}}><span className="serif" style={{fontSize: 32, fontWeight: 800}}>Side by side</span></caption>
                <thead><tr><th scope="col"><span className="sr-only">Detail</span></th><th scope="col">Counter</th><th scope="col">Store</th><th scope="col">Depot</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Package price</th><td className="num">₱299,000 promo</td><td className="num">₱500,000</td><td className="num">₱2,500,000</td></tr>
                  <tr><th scope="row">Floor area</th><td>15 to 20 sqm</td><td>15 to 20 sqm</td><td>100 to 120 sqm</td></tr>
                  <tr><th scope="row">Bakes on site</th><td>No oven in the package</td><td>Oven included</td><td>Full baking line that supplies nearby stores</td></tr>
                  <tr><th scope="row">Territory</th><td className="tbc">Ask your consultant</td><td className="tbc">Ask your consultant</td><td>Exclusive in its municipality</td></tr>
                  <tr><th scope="row">Contract</th><td className="tbc">Ask your consultant</td><td>5 years</td><td className="tbc">Ask your consultant</td></tr>
                  <tr><th scope="row">Royalty and marketing fee</th><td className="tbc" colSpan={3}>Set in the Franchise Agreement. Your consultant shares the rates before you sign.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
        <section id="support" aria-labelledby="sup-h" style={{background: 'var(--butter)', padding: '120px 0'}}>
          <div className="wrap" style={{display: 'flex', flexDirection: 'column', gap: 64}}>
            <div className="two" style={{display: 'grid', gridTemplateColumns: 'minmax(0,7fr) minmax(0,5fr)', gap: 48, alignItems: 'end'}}>
              <h2 id="sup-h" className="disp big ph-in-view ph-in-view--clip" style={{fontSize: 104}}>You bake. HQ backs you up.</h2>
              <p className="lede" style={{color: 'var(--crust)'}}>You run the counter. We handle the recipes, the supply, the training, and the systems behind them.</p>
            </div>
            <div className="sup">
              <div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 13.9A4 4 0 1 1 8 6.3a4 4 0 0 1 8 0 4 4 0 1 1 2 7.6V20H6z" /><path d="M6 17h12" /></svg><h3 className="serif">Training</h3><p>Baking, operations and crew training before you open, plus refreshers after.</p></div>
              <div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9l1.5-5h15L21 9" /><path d="M4 9v11h16V9" /><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /><path d="M10 20v-5h4v5" /></svg><h3 className="serif">Store set-up</h3><p>Layout, signage, shelves and equipment, ready to sell on opening day.</p></div>
              <div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7" /><circle cx={7} cy={18} r={2} /><circle cx={17} cy={18} r={2} /></svg><h3 className="serif">Supply</h3><p>Dough, premix and fillings from the commissary or your area depot.</p></div>
              <div><svg viewBox="0 0 24 24" aria-hidden="true"><rect x={7} y={2} width={10} height={20} rx={2} /><path d="M11 18h2" /></svg><h3 className="serif">The Pidol's Bakeshop app</h3><p>Bake plans, Bread Club pre-orders and royalty statements in one app. <a href="/partner" style={{fontWeight: 700}}>See it</a></p></div>
            </div>
          </div>
        </section>
        <section id="steps" aria-labelledby="st-h" style={{background: 'var(--oven)', padding: '120px 0'}}>
          <div className="wrap" style={{display: 'flex', flexDirection: 'column', gap: 64}}>
            <h2 id="st-h" className="disp big ph-in-view ph-in-view--clip" style={{fontSize: 104, color: 'var(--flour)', maxWidth: 900}}>From first call to first batch</h2>
            <ol className="steps">
              <li><b>Inquire</b><span>Send the form below or message our franchise page.</span></li>
              <li><b>Discovery call</b><span>A consultant walks you through the packages and costs.</span></li>
              <li><b>Site approval</b><span>We visit and approve your location.</span></li>
              <li><b>Agreement</b><span>Sign the Franchise Agreement and pay the package.</span></li>
              <li><b>Training</b><span>You and your crew train with HQ bakers.</span></li>
              <li><b>Grand opening</b><span>HQ helps you launch with your first warm batch.</span></li>
            </ol>
          </div>
        </section>
        <section id="apply" aria-labelledby="ap-h" style={{background: 'var(--red)', color: '#fff', padding: '120px 0'}}>
          <div className="wrap two" style={{display: 'grid', gridTemplateColumns: 'minmax(0,5fr) minmax(0,7fr)', gap: 64, alignItems: 'start'}}>
            <div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
              <h2 id="ap-h" className="disp big ph-in-view ph-in-view--clip" style={{fontSize: 96, color: '#fff'}}>Tell us where.</h2>
              <p className="lede" style={{color: '#fff'}}>Leave your details and the town you have in mind. A franchise consultant will call or text you.</p>
              <p style={{margin: 0, fontSize: 15, lineHeight: '1.6', opacity: '.92'}}>Rather talk first? Message Pidol's Bakeshop Franchise on Facebook.</p>
            </div>
            <div style={{background: 'var(--flour)', color: 'var(--oven)', borderRadius: 28, padding: 44}}>
              <ApplyForm form={form} setForm={setForm} />
            </div>
          </div>
        </section>
        <section id="faq" aria-labelledby="faq-h" style={{background: 'var(--flour)', padding: '120px 0'}}>
          <div className="wrap two" style={{display: 'grid', gridTemplateColumns: 'minmax(0,4fr) minmax(0,8fr)', gap: 64, alignItems: 'start'}}>
            <h2 id="faq-h" className="disp big ph-in-view ph-in-view--clip" style={{fontSize: 80}}>Questions we hear a lot</h2>
            <div style={{borderBottom: '1.5px solid rgba(36,18,12,.2)'}}>
              {faqs.map((f, i) => (
                <div key={f.q}>
                  <h3 className="faq-h"><button type="button" className="faq" aria-expanded={open === i} aria-controls={'faq-' + i} onClick={() => setOpen(open === i ? -1 : i)}><span>{f.q}</span><span className="pm" aria-hidden="true">+</span></button></h3>
                  <div id={'faq-' + i} hidden={open !== i}><p className="faq-a" style={{margin: 0, padding: '0 64px 28px 0', fontSize: 18, lineHeight: '1.6', color: 'var(--crust)'}}>{f.a}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>
        </main>
        <footer style={{background: 'var(--oven)', color: 'var(--flour-mute)', padding: '56px 0'}}>
          <div className="wrap" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24, flexWrap: 'wrap'}}>
            <Logo variant="badge" size={96} src="/img/logo/mascot-badge-320.webp" href="/" alt="Pidol's Bakeshop home" />
            <p style={{margin: 0, fontSize: 13, maxWidth: 640}}>© 2026 Pidol's Bakeshop. Package prices and inclusions follow the signed Franchise Agreement. <a href="/privacy" style={{color: 'inherit', textDecoration: 'underline'}}>Privacy notice</a></p>
            <span style={{display: 'inline-flex', alignItems: 'center', gap: 16, flexWrap: 'wrap'}}><AppDownloadLink className="app-dl--footer" /><PoweredByVelxsyra /></span>
          </div>
        </footer>
      </div>
    </div>
  );
}
