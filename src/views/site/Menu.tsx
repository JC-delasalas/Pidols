'use client';
// The full menu page, from the Menu design canvas. Items and prices are the Manila Depot menu in the design's renderVals().
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { AppDownloadLink, InstallCard } from '@/components/pwa/InstallPrompt';
import { SkipLink } from '@/components/layout/SkipLink';
import { PoweredByVelxsyra } from '@/components/auth/Velxsyra';
import { Logo, SiteFooter } from '@/design-system';
import { useTitle } from '../../hooks/useTitle';
import { homeFor } from '../../services';
import '../../styles/pages/menu.css';
import { SHOW_FRANCHISE_CTA } from '../../lib/flags';
import { ShowMore } from '@/components/ui/ShowMore';

const BADGE = '/img/logo/mascot-badge-320.webp';

type Item = { name: string; detail: string; price: string; v?: string };
const p = (n: number) => '₱' + n.toFixed(2);
const it = (name: string, detail: string, price: number | string, v?: string): Item => ({ name, detail, price: typeof price === 'number' ? p(price) : price, v });

const PIECE: Item[] = [
  it('Mamon', '1 piece', 30), it('Mamon with Cheese', '1 piece', 35),
  it('Cheese Ensaymada', '1 piece', 40), it('Cheese Ensaymada with cream filling', '1 piece', 45),
  it('Salted Egg Ensaymada', '1 piece', 45), it('Ube Ensaymada', '1 piece', 40),
  it('Ube Ensaymada with cream filling', '1 piece', 45), it('Cinnamon Roll', '1 piece', 35),
  it('Pan de Coco, Ube or Monggo', '1 piece', 35), it('Banana Bread', '1 piece', 38),
  it('Egg Pie', '1 slice', 45), it('Egg Pie', '1 whole small pie', 65),
  it('Brownies', '1 bar', 30),
];
const PACK: Item[] = [
  it('Pandesal', 'About 20 pieces', 35), it('Ube Cheese Pandesal', '8 pieces', 85),
  it('Wheat Pandesal', 'About 8 pieces', 85), it('Wheat Bread', 'About 10 slices', 85),
  it('Buns', '6 pieces', 38), it('Kalihim', '12 pieces', 45, 'Classic, ube or pandan'),
  it('Kababayan', '6 pieces', 40), it('Cheese Bread', '10 pieces', 50),
  it('Loaf Bread', 'About 12 slices', 'from ' + p(35), 'Plain ₱35 · Ube or pandan ₱38 · Choco ₱40'),
  it('Spanish Bread', '4 pieces', 40), it('Cheese Roll', '4 pieces', 40),
  it('Pudding', '6 slices', 35), it('Yellow Cookies', '4 pieces', 35), it('Ube Cookies', '4 pieces', 35),
  it('Tostados, plain', '8 slices', 35), it('Tostados, mamon or pianono', '8 slices', 25),
  it('Garlic Bread', 'About 40 slices', 35),
  it('Pianono, small', '5 slices', 'from ' + p(70), 'Classic ₱70 · Ube or pandan ₱75 · Strawberry ₱78 · Choco ₱80'),
];
const SHARE: Item[] = [
  it('Pianono, large', '8 slices', 'from ' + p(110), 'Classic ₱110 · Ube or pandan ₱115 · Strawberry ₱118 · Choco ₱120'),
  it('Brownies', '4 bars', 130), it('Cheese Roll', '6 pieces', 115),
  it('Special Cheesy Ensaymada', '8 pieces', 120), it('Special Cheesy Ube Ensaymada', '8 pieces', 125),
  it('Double Cheese Bread', '13 pieces', 120),
];
const BOXES: Item[] = [
  it('Cheese Roll', '12 pieces', 350), it('Big Ensaymada', '6 pieces', 300),
  it('Ensaymada Assorted', '15 pieces', 350), it('Ensaymada de Leche', '15 pieces', 350),
  it('Yema Ensaymada', '15 pieces', 350), it('Ube Ensaymada', '15 pieces', 350),
  it('Ensaymada Fruit Festival', '15 pieces', 350),
  it('Pianono', '32 slices', 'from ' + p(440), 'All classic ₱440 · Rainbow ₱460 · All choco ₱490'),
];
const JARS: Item[] = [
  it('Broas', 'About 18 pieces', 65), it('Chocolate Cookies', 'About 18 pieces', 65),
  it('Oatmeal Raisin Cookies', 'About 20 pieces', 65), it('Krinkles', 'About 22 pieces', 65),
  it('Biscotti', 'About 15 pieces', 150),
];

type Card = { img: string; alt: string; name: string; price: string; text: string; ube?: boolean };
const PIECE_CARDS: Card[] = [
  { img: 'salted-egg-ensaymada', alt: 'Salted egg ensaymada, one cut in half', name: 'Salted Egg Ensaymada', price: p(45), text: 'Buttercream, salted egg yolk and cheese.' },
  { img: 'ube-ensaymada', alt: 'Ube ensaymadas on purple, one torn open', name: 'Ube Ensaymada', price: p(40), text: 'Ube brioche, ube buttercream. ₱45.00 with cream filling.', ube: true },
  { img: 'mamon-with-cheese', alt: 'Mamon with grated cheese, one torn open', name: 'Mamon with Cheese', price: p(35), text: 'Chiffon sponge, butter, sugar and cheese.' },
  { img: 'cinnamon-roll', alt: 'Glazed cinnamon rolls with raisins', name: 'Cinnamon Roll', price: p(35), text: 'Raisins, cinnamon and a white glaze.' },
  { img: 'pan-de-coco-ube-monggo', alt: 'Pan de coco, ube and monggo buns torn open', name: 'Pan de Coco, Ube, Monggo', price: p(35), text: 'Three filled buns. Pick your filling.' },
  { img: 'egg-pie', alt: 'Egg pie with a dark top, one slice cut out', name: 'Egg Pie', price: p(45), text: 'A slice, or ₱65.00 for a whole small pie.' },
];
const PACK_CARDS: Card[] = [
  { img: 'ube-cheese-pandesal', alt: 'Ube cheese pandesal pulled apart with melted cheese', name: 'Ube Cheese Pandesal', price: p(85), text: '8 pieces with a cheese and ube centre.', ube: true },
  { img: 'cheese-roll', alt: 'Sugar-coated cheese rolls, one cut to show the cheese', name: 'Cheese Roll', price: p(40), text: 'Sugar-coated rolls around a cheese stick. 4 pieces.' },
  { img: 'loaf-bread', alt: 'Plain, ube, pandan and chocolate marble loaves', name: 'Loaf Bread', price: p(35), text: 'About 12 slices, plain. Ube or pandan ₱38.00, choco ₱40.00.' },
  { img: 'kalihim', alt: 'Kalihim in red, pandan and ube', name: 'Kalihim', price: p(45), text: '12 pieces. Classic, ube or pandan.' },
  { img: 'kababayan', alt: 'Kababayan muffins, one broken open', name: 'Kababayan', price: p(40), text: '6 pieces of the little gem-shaped muffins.' },
  { img: 'wheat-bread', alt: 'Whole wheat loaf and wheat pandesal', name: 'Wheat Bread and Pandesal', price: p(85), text: 'About 10 slices, or about 8 wheat pandesal.' },
  { img: 'garlic-bread-tostados', alt: 'Garlic bread toasts and sugared tostados', name: 'Garlic Bread and Tostados', price: p(35), text: 'Crisp toasts for coffee. About 40 garlic slices.' },
  { img: 'yellow-ube-cookies', alt: 'Yellow and ube cookie rusks', name: 'Yellow and Ube Cookies', price: p(35), text: 'Crunchy twice-baked cookies. 4 pieces.' },
  { img: 'pudding', alt: 'Squares of bread pudding with raisins', name: 'Pudding', price: p(35), text: 'Baked bread pudding with raisins. 6 slices.' },
];
const SHARE_CARDS: Card[] = [
  { img: 'special-cheesy-ensaymada', alt: 'A box of eight classic and ube cheesy ensaymada', name: 'Special Cheesy Ensaymada', price: p(120), text: '8 pieces. ₱125.00 for the ube and cheese box.' },
  { img: 'happy-box-pianono', alt: 'A box of rainbow pianono slices', name: 'Happy Box Pianono', price: p(440), text: '32 slices, all classic. Rainbow ₱460.00, all choco ₱490.00.' },
  { img: 'double-cheese-bread', alt: 'Pull-apart double cheese bread', name: 'Double Cheese Bread', price: p(120), text: '13 pull-apart buns crowned with cheese.' },
  { img: 'brownies', alt: 'A stack of fudgy brownies with nuts', name: 'Brownies', price: p(130), text: '4 fudgy bars with nuts.' },
  { img: 'cheese-ensaymada-cream', alt: 'Cheese ensaymada with cream filling', name: 'Big Ensaymada Box', price: p(300), text: '6 big ensaymada in a Happy Box.' },
  { img: 'pianono-rainbow', alt: 'Five pianono rolls in five flavours', name: 'Pianono Large', price: p(110), text: '8 slices, classic. Ube, pandan, strawberry or choco up to ₱120.00.' },
];

const FLAVORS = ['Black', 'Vanilla Latte', 'Cappuccino', 'Hazelnut Latte', 'Vietnamese Coffee', 'Spanish Coffee', 'Caramel Macchiato'];
const SIZES = [['₱40', '16 oz'], ['₱55', '22 oz'], ['₱75', '32 oz']];

const FOOTER_COLUMNS = [
  { title: 'Visit', links: [{ label: 'Find a store', href: '/#stores' }, { label: 'Full menu', href: '/menu' }, { label: "Pidol's Bakeshop app", href: '/club' }] },
  { title: 'Franchise', links: [{ label: 'Packages', href: '/franchise' }, { label: 'Apply', href: '/franchise#apply' }, { label: 'Partner sign in', href: '/signin' }] },
  { title: "Pidol's", links: [{ label: 'Our story', href: '/#story' }, { label: 'Our brands', href: '/#brands' }, { label: 'Facebook', href: 'https://www.facebook.com/search/top?q=Pidol%27s%20Bakeshop' }] },
];

const NAV = [['/menu', 'Menu'], ['/#story', 'Our story'], ['/#club', 'Bread Club'], ['/#brands', 'Our brands'], ['/#stores', 'Find a store']];

/** Responsive photo from /img/menu: 640 and 1400 px WebP versions. */
function Photo({ name, alt, sizes, eager, className }: { name: string; alt: string; sizes: string; eager?: boolean; className?: string }) {
  return (
    <img className={className} src={`/img/menu/${name}.webp`} srcSet={`/img/menu/${name}-640.webp 640w, /img/menu/${name}.webp 1400w`} sizes={sizes}
      alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" {...(eager ? { fetchPriority: 'high' as const } : {})} />
  );
}

function Cards({ cards }: { cards: Card[] }) {
  return (
    <ShowMore as="div" className="cards" initial={4} noun="favourites" below={768}>
      {cards.map((c) => (
        <article key={c.name} className={c.ube ? 'mcard ube' : 'mcard'}>
          <div className="mframe"><Photo name={c.img} alt={c.alt} sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 280px" /></div>
          <div className="mrow"><h3 className="serif">{c.name}</h3><span className="price num">{c.price}</span></div>
          <p>{c.text}</p>
        </article>
      ))}
    </ShowMore>
  );
}

function PriceList({ items }: { items: Item[] }) {
  return (
    <ShowMore as="ul" className="plist" initial={6} noun="items" below={768}>
      {items.map((x, i) => (
        <li key={x.name + x.detail + i}>
          <div className="pl-name"><span className="serif">{x.name}</span><span className="pl-detail">{x.detail}</span>{x.v && <span className="pl-var">{x.v}</span>}</div>
          <span className="price num">{x.price}</span>
        </li>
      ))}
    </ShowMore>
  );
}

/** Small-screen disclosure menu for the site links (the shared MobileMenu links to Home's own sections). */
function SiteMenu({ signedIn, home }: { signedIn: boolean; home: string }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    const outside = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    addEventListener('keydown', esc);
    addEventListener('pointerdown', outside);
    return () => { removeEventListener('keydown', esc); removeEventListener('pointerdown', outside); };
  }, [open]);
  return (
    <div className="mnav" ref={box}>
      <button ref={btn} type="button" className="mnav__btn" aria-expanded={open} aria-controls="mnav-panel" onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path d={open ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
        <span>Site menu</span>
      </button>
      {open && (
        <ul id="mnav-panel" className="mnav__panel">
          {NAV.map(([href, label]) => <li key={href}><a href={href} aria-current={href === '/menu' ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</a></li>)}
          {SHOW_FRANCHISE_CTA && <li><a href="/franchise">Become a franchisee</a></li>}
          <li><a href={home}>{signedIn ? 'Open my app' : 'Sign in'}</a></li>
          <li className="mnav__app"><AppDownloadLink className="app-dl--menu" /></li>
        </ul>
      )}
    </div>
  );
}

export default function Menu() {
  useTitle('The full menu');
  const { session } = useAuth();
  const home = session ? homeFor(session.user.role) : '/signin';
  return (
    <div className="pg-menu">
      <div className="pw" style={{width: '100%'}}>
        <SkipLink />
        <header className="mhero">
          <nav className="wrap mhero-nav" aria-label="Main">
            <div className="navlogo-slot"><Logo variant="badge" size="header" src={BADGE} href="/" alt="Pidol's Bakeshop home" className="navlogo" /></div>
            <div className="navlinks">
              {NAV.map(([href, label]) => (
                <a key={href} className="navl dark" href={href} aria-current={href === '/menu' ? 'page' : undefined}>{label}</a>
              ))}
            </div>
            <div className="navend">
              <SiteMenu signedIn={!!session} home={home} />
              <AppDownloadLink className="app-dl--nav app-dl--on-light" />
              <a className="navl dark signin" href={home}>{session ? 'Open my app' : 'Sign in'}</a>
              {SHOW_FRANCHISE_CTA && <a className="btn btn-red navcta ph-sheen" href="/franchise">Become a franchisee</a>}
            </div>
          </nav>
          <Photo className="mhero-img" name="bakery-spread" eager sizes="100vw" alt="A spread of Pidol's breads on kraft paper: pandesal, ensaymada, pianono, egg pie, brownies and cinnamon rolls" />
          <div className="wrap">
            <div className="mhero-copy">
              <h1 className="disp"><span>The full</span><span>menu.</span></h1>
              <p className="lede">Every bread, cake, box and coffee we bake and brew, with today's prices.</p>
              <div className="hero-actions">
                <a className="btn btn-ink ph-sheen" href="/club/menu">Reserve in the app</a>
                <a className="btn btn-line" href="/#stores">Find a store</a>
              </div>
            </div>
          </div>
        </header>

        <main id="main" tabIndex={-1}>
          <div className="cbar">
            <div className="wrap">
              <nav aria-label="Menu sections">
                <ul>
                  <li><a className="cl" href="#piece">Per piece <b className="num">13<span className="sr-only"> items</span></b></a></li>
                  <li><a className="cl" href="#pack">Per pack <b className="num">18<span className="sr-only"> items</span></b></a></li>
                  <li><a className="cl" href="#share">Sharing and gifts <b className="num">14<span className="sr-only"> items</span></b></a></li>
                  <li><a className="cl" href="#jars">Jars <b className="num">5<span className="sr-only"> items</span></b></a></li>
                  <li><a className="cl" href="#coffee">Coffee and cakes</a></li>
                </ul>
              </nav>
              <a className="btn btn-butter cbar-cta" href="/club/menu">Reserve a batch</a>
            </div>
          </div>

          <section id="piece" className="msec butter" aria-labelledby="piece-h">
            <div className="wrap mgrid">
              <div className="mside">
                <p className="kick">13 items, from ₱30.00</p>
                <h2 id="piece-h" className="disp ph-in-view ph-in-view--clip">Per piece.</h2>
                <p className="lede">Pick one of each. Ensaymada, mamon and the merienda breads, sold by the piece at the counter.</p>
                <div className="mfeat"><Photo name="cheese-ensaymada-cream" sizes="380px" alt="Cheese ensaymada torn open to show the cream filling" /></div>
              </div>
              <div className="mmain">
                <Cards cards={PIECE_CARDS} />
                <div className="list-h"><h3>The full list</h3><span className="note">Prices at Pidol's Manila Depot</span></div>
                <PriceList items={PIECE} />
              </div>
            </div>
          </section>

          <section id="pack" className="msec flour" aria-labelledby="pack-h">
            <div className="wrap mgrid">
              <div className="mside">
                <p className="kick">18 items, from ₱25.00</p>
                <h2 id="pack-h" className="disp ph-in-view ph-in-view--clip">Per pack.</h2>
                <p className="lede">Bags and packs for the whole table: pandesal by the bagful, loaves, rolls, cookies and pianono.</p>
                <div className="mfeat"><Photo name="pianono-rainbow" sizes="380px" alt="Five pianono rolls: classic, ube, pandan, strawberry and chocolate" /></div>
              </div>
              <div className="mmain">
                <Cards cards={PACK_CARDS} />
                <div className="list-h"><h3>The full list</h3><span className="note">Prices at Pidol's Manila Depot</span></div>
                <PriceList items={PACK} />
              </div>
            </div>
          </section>

          <section id="share" className="msec oven" aria-labelledby="share-h">
            <div className="wrap mgrid">
              <div className="mside">
                <p className="kick">14 items, from ₱110.00</p>
                <h2 id="share-h" className="disp ph-in-view ph-in-view--clip">Sharing and gifts.</h2>
                <p className="lede">Sharing packs for the office and Happy Boxes for birthdays, reunions and pasalubong.</p>
                <div className="mfeat"><Photo name="happy-box-ensaymada" sizes="380px" alt="A Happy Box of fifteen assorted ensaymada" /></div>
              </div>
              <div className="mmain">
                <Cards cards={SHARE_CARDS} />
                <div className="list-h"><h3>Sharing packs</h3><span className="note">Prices at Pidol's Manila Depot</span></div>
                <PriceList items={SHARE} />
                <div className="list-h" style={{marginTop: 8}}><h3>Happy Boxes</h3><span className="note">Order a day ahead for parties</span></div>
                <PriceList items={BOXES} />
              </div>
            </div>
          </section>

          <section id="jars" className="msec butter" aria-labelledby="jars-h">
            <div className="wrap mgrid">
              <div className="mside">
                <p className="kick">5 jars, from ₱65.00</p>
                <h2 id="jars-h" className="disp ph-in-view ph-in-view--clip">Jars.</h2>
                <p className="lede">Cookie jars for the pantry and the merienda table. Every jar is ₱65.00 except biscotti.</p>
              </div>
              <div className="mmain">
                <div className="jarimg"><Photo name="cookie-jars" sizes="(max-width: 900px) 100vw, 820px" alt="Five glass jars of broas, chocolate cookies, oatmeal cookies, crinkles and biscotti" /></div>
                <div className="list-h"><h3>All jars</h3><span className="note">Prices at Pidol's Manila Depot</span></div>
                <PriceList items={JARS} />
              </div>
            </div>
          </section>

          <section id="coffee" className="msec flour" aria-labelledby="coffee-h">
            <div className="wrap mgrid">
              <div className="mside">
                <p className="kick">Hot or iced, 7 flavours</p>
                <h2 id="coffee-h" className="disp ph-in-view ph-in-view--clip">Coffee.</h2>
                <p className="lede">Made at the counter to go with your pandesal. Same price hot or iced.</p>
                <div className="mfeat"><Photo name="coffee-and-pandesal" sizes="380px" alt="An iced Spanish latte, a hot black coffee and a bag of pandesal" /></div>
              </div>
              <div className="mmain">
                <ul className="sizes" aria-label="Cup sizes and prices">
                  {SIZES.map(([price, size]) => <li key={size} className="size"><b className="num">{price}</b><span>{size}</span></li>)}
                </ul>
                <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
                  <h3 style={{margin: 0, fontSize: 15, fontWeight: 700}}>Flavours</h3>
                  <ul className="flavors">{FLAVORS.map((f) => <li key={f}>{f}</li>)}</ul>
                </div>
                <div className="cake">
                  <Photo name="heart-custard-cake" sizes="(max-width: 900px) 100vw, 500px" alt="A heart-shaped custard cake with a caramel top, sprinkles and a little bear" />
                  <div className="cake-copy">
                    <h3 className="disp">Cakes for the day itself.</h3>
                    <p>Heart-shaped custard cakes and celebration cakes, baked to order. Ask your branch for sizes and prices, and order two days ahead.</p>
                    <a className="btn btn-ink" href="/#stores">Ask your branch</a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <div className="foot-org">
          <div>
            <SiteFooter
              logoSrc={BADGE}
              logoAlt="Pidol's Bakeshop home"
              homeHref="/"
              tagline="Mainit pa. Every morning, in every branch."
              columns={FOOTER_COLUMNS}
              legal={<>
                <span>© 2026 Pidol's Bakeshop. Prices are from Pidol's Manila Depot and can differ by branch. Food photos are placeholders until the brand shoot. <a href="/privacy">Privacy notice</a></span>
                <span className="foot-legal__end"><AppDownloadLink className="app-dl--footer" /><PoweredByVelxsyra /></span>
              </>}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
