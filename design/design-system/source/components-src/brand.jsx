import { cx, Icon } from './util.jsx';
import { useThumb, Button } from './core.jsx';
const { useState, useRef, useEffect } = React;

const reduced = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True once the element has scrolled into view (stays true). */
export function useInView(ref, { rootMargin = '0px 0px -10% 0px', once = true } = {}) {
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { setIn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setIn(true); if (once) io.disconnect(); } else if (!once) setIn(false); }, { rootMargin });
    io.observe(el); return () => io.disconnect();
  }, []);
  return inView;
}

/* ================= ATOMS ================= */

const LOGO_SIZES = { xs: 28, sm: 36, md: 48, appbar: 52, lg: 64, header: 132, footer: 160, hero: 720 };
/** The brand mascot. variant: badge = half-body figure on transparency (headers, footers);
 *  icon = half-body figure on a butter square (app bars, favicons, small sizes); mascot = the full figure (heroes, promos).
 *  size: a named size (xs sm md appbar lg header footer hero) or a pixel height. Never crop it to a head shot. */
export function Logo({ variant = 'badge', src, size = 'header', alt = "Pidol's Bakeshop", href, className, style, ...rest }) {
  const h = typeof size === 'number' ? size : (LOGO_SIZES[size] || LOGO_SIZES.header);
  const img = <img className={cx('ph-logo', `ph-logo--${variant}`, typeof size === 'string' && `ph-logo--${size}`, !href && className)}
    src={src} alt={href ? '' : alt} style={{ height: h, ...(href ? null : style) }} {...(href ? null : rest)} />;
  return href ? <a className={cx('ph-logo-link', className)} href={href} aria-label={alt} style={style} {...rest}>{img}</a> : img;
}

/** Brand display headline: Fraunces Black, soft. Each line rises in on mount when animate is set. */
export function Display({ as: Tag = 'h2', level = 'l', tone = 'ink', lines, animate = false, className, children, ...rest }) {
  return (
    <Tag className={cx('ph-display', `ph-display--${level}`, `ph-display--${tone}`, animate && 'ph-display--rise', className)} {...rest}>
      {lines ? lines.map((l, i) => <span key={i} className="ph-display__line" style={{ '--i': i }}>{l}</span>) : children}
    </Tag>
  );
}

/** Reveals its content when it scrolls into view. effect: rise | fade | scale | clip. stagger: ms between direct children. */
export function Reveal({ as: Tag = 'div', effect = 'rise', delay = 0, stagger, className, style, children, ...rest }) {
  const ref = useRef(null); const shown = useInView(ref);
  return (
    <Tag ref={ref} className={cx('ph-reveal', `ph-reveal--${effect}`, stagger != null && 'ph-reveal--stagger', shown && 'is-in', className)}
      style={{ ...style, '--reveal-delay': delay + 'ms', '--stagger': (stagger || 0) + 'ms' }} {...rest}>
      {children}
    </Tag>
  );
}

/** Counts a number up to its value when it scrolls into view. Screen readers get the final value only. */
export function CountUp({ value, format = (v) => Math.round(v).toLocaleString('en-PH'), duration = 1400, className }) {
  const ref = useRef(null); const shown = useInView(ref);
  const [v, setV] = useState(0); const cur = useRef(0);
  useEffect(() => {
    if (!shown) return;
    if (reduced()) { cur.current = value; setV(value); return; }
    // counts from 0 the first time, then tweens from the number on screen to the new value
    let raf; const t0 = performance.now(); const from = cur.current; const dur = from === 0 ? duration : Math.min(duration, 700);
    const tick = (t) => { const p = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - p, 4); const n = from + (value - from) * e; cur.current = n; setV(n); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [shown, value, duration]);
  return (
    <span ref={ref} className={cx('ph-countup ph-num', className)}>
      <span aria-hidden="true">{format(shown ? v : 0)}</span><span className="ph-sr">{format(value)}</span>
    </span>
  );
}

/** Rising steam over warm food. Decorative: means "fresh out of the oven". */
export function Steam({ size = 200, className, style }) {
  return (
    <svg className={cx('ph-steam', className)} style={{ width: size, height: size * 1.65, ...style }} viewBox="0 0 200 330" aria-hidden="true" focusable="false">
      <path d="M100 330 C 60 270, 140 220, 100 160 S 70 60, 110 0" />
      <path d="M80 330 C 40 260, 120 230, 85 170 S 50 80, 90 10" />
      <path d="M120 330 C 160 270, 80 220, 125 150 S 150 70, 115 5" />
    </svg>
  );
}

/** A food photo shot on a brand ground. feather melts its edges into that ground; drift adds a slow push-in. */
export function FoodPhoto({ src, alt = '', ratio = '4 / 3', feather = 'radial', drift = false, position, className, style }) {
  return (
    <img src={src} alt={alt} loading="lazy" decoding="async"
      className={cx('ph-photo', feather !== 'none' && `ph-photo--feather-${feather}`, drift && 'ph-photo--drift', className)}
      style={{ aspectRatio: ratio, objectPosition: position, ...style }} />
  );
}

/* ================= MOLECULES ================= */

/** Single-choice pill chips with an indicator that slides to the chosen chip. Wraps on small screens. */
export function ChipGroup({ label, options, value, onChange, tone = 'ink', className }) {
  const refs = useRef([]); const idx = Math.max(0, options.findIndex((o) => o.value === value));
  const thumb = useThumb(refs, idx, [options.length]);
  return (
    <div role="radiogroup" aria-label={label} className={cx('ph-chips', `ph-chips--${tone}`, thumb.ready && 'has-thumb', className)}>
      <span className="ph-chips__thumb" style={thumb.style} aria-hidden="true" />
      {options.map((o, i) => (
        <button key={o.value} ref={(el) => (refs.current[i] = el)} type="button" role="radio" aria-checked={i === idx}
          className={cx('ph-chips__chip', i === idx && 'is-selected')} onClick={() => onChange && onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

/** A menu item: feathered photo, serif name, price, one line of description. */
export function ProductTile({ name, price, unit, description, image, alt = '', href, cta, feature = false, ratio, className }) {
  return (
    <article className={cx('ph-product', feature && 'ph-product--feature', className)}>
      <div className="ph-product__media"><FoodPhoto src={image} alt={alt} ratio={ratio || (feature ? '5 / 4' : '4 / 3')} /></div>
      <div className="ph-product__row"><h3 className="ph-product__name">{name}</h3><span className="ph-product__price ph-num">{price}</span></div>
      {(description || unit) && <p className="ph-product__desc">{description}{unit && <> <span className="ph-product__unit">{unit}</span></>}</p>}
      {cta && <a className="ph-tlink" href={href || '#'}>{cta}</a>}
    </article>
  );
}

/** A promoted item on a brand ground, usually the Bread Club monthly exclusive. */
export function PromoCard({ label, title, price, image, alt = '', cta = 'Pre-order', href = '#', tone = 'ube', className }) {
  return (
    <a href={href} className={cx('ph-promo', `ph-promo--${tone}`, className)}>
      {image && <span className="ph-promo__media"><FoodPhoto src={image} alt={alt} ratio="16 / 10" feather="bottom" /></span>}
      <span className="ph-promo__body">
        {label && <span className="ph-promo__label">{label}</span>}
        <span className="ph-promo__title">{title}</span>
        <span className="ph-promo__foot"><span className="ph-promo__price ph-num">{price}</span><span className="ph-promo__cta">{cta}</span></span>
      </span>
    </a>
  );
}

/** A selectable subscription plan. Use inside a radiogroup. */
export function PlanCard({ name, tag, summary, perks, price, per, selected = false, featured = false, onSelect, className }) {
  return (
    <button type="button" role="radio" aria-checked={selected} onClick={onSelect}
      className={cx('ph-plan', featured && 'ph-plan--featured', selected && 'is-selected', className)}>
      <span className="ph-plan__head"><span className="ph-plan__name">{name}</span>{tag && <span className="ph-plan__tag">{tag}</span>}</span>
      {summary && <span className="ph-plan__summary">{summary}</span>}
      {perks && <span className="ph-plan__perks">{perks}</span>}
      <span className="ph-plan__price"><b className="ph-num">{price}</b>{per && <span>{per}</span>}</span>
    </button>
  );
}

/** One payment method in a checkout radiogroup. mark: a letter or an icon name. */
/** One payment method. logo: the provider's official mark (one image, or several for card schemes), shown unaltered on a white tile
 *  (logoTone="dark" for a mark the brand shows on black, like Maya); else mark (letters, e.g. ₱ for cash) or icon. */
export function PaymentOption({ logo, logoSrc, secondLogoSrc, logoTone = 'light', mark, icon, title, detail, selected = false, onSelect, className }) {
  const logos = [].concat(logo || [], logoSrc || [], secondLogoSrc || []);
  return (
    <button type="button" role="radio" aria-checked={selected} onClick={onSelect} className={cx('ph-payopt', selected && 'is-selected', className)}>
      {logos.length ? <span className={cx('ph-payopt__mark ph-payopt__mark--logo', logoTone === 'dark' && 'is-dark')} aria-hidden="true">{logos.map((l) => <img key={l} src={l} alt="" />)}</span>
        : <span className="ph-payopt__mark" aria-hidden="true">{icon ? <Icon name={icon} size={22} /> : mark}</span>}
      <span className="ph-payopt__text"><b>{title}</b>{detail && <span>{detail}</span>}</span>
      <span className="ph-payopt__dot" aria-hidden="true" />
    </button>
  );
}

const BANNER_BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
/** The brand cover: one bakery scene art-directed for every screen, with the full mascot logo.
 *  desktop 3:1 and tablet 2:1: the mascot stands in front of the counter. mobile 4:5: he stands behind the bread
 *  (images.mobileFront is the bread cut out, laid over him). layout: auto (by screen width: <600 mobile, <1024 tablet)
 *  or a fixed desktop | tablet | mobile. Composes the Logo atom (mascot) and the Display atom. */
export function BrandBanner({ images = {}, mascotSrc, mascotAlt = "Pidol, the Pidol's Bakeshop mascot, making an OK sign with both hands",
  headline = 'Mainit pa.', sub, layout = 'auto', motion = true, as: Tag = 'section', className, ...rest }) {
  const fixed = layout !== 'auto';
  const one = fixed && (layout === 'mobile' ? images.mobile : layout === 'tablet' ? images.tablet : images.desktop);
  return (
    <Tag className={cx('ph-cover', `ph-cover--${layout}`, motion && 'ph-cover--motion', className)} {...rest}>
      <div className="ph-cover__frame">
        {fixed ? <img className="ph-cover__scene" src={one} alt="" />
          : <picture className="ph-cover__scene"><source media="(max-width: 599px)" srcSet={images.mobile} /><source media="(max-width: 1023px)" srcSet={images.tablet} /><img src={images.desktop} alt="" /></picture>}
        <Logo className="ph-cover__mascot" variant="mascot" size={100} src={mascotSrc} alt={mascotAlt} style={{ height: undefined }} />
        {images.mobileFront && (fixed ? (layout === 'mobile' && <img className="ph-cover__front" src={images.mobileFront} alt="" />)
          : <picture className="ph-cover__front"><source media="(max-width: 599px)" srcSet={images.mobileFront} /><img src={BANNER_BLANK} alt="" /></picture>)}
        <div className="ph-cover__copy">
          <Display className={cx('ph-cover__title', headline.length > 12 && 'ph-cover__title--long')} level="m" tone="ink" lines={[headline]} animate={motion} />
          {sub && <p className="ph-cover__sub">{sub}</p>}
        </div>
      </div>
    </Tag>
  );
}

/** One big number on a brand card, counting up, with up to three comparisons under it. */
export function HeroStat({ label, value, format, comparisons = [], tone = 'oven', className }) {
  return (
    <section className={cx('ph-herostat', `ph-herostat--${tone}`, className)}>
      <p className="ph-herostat__label">{label}</p>
      <p className="ph-herostat__value"><CountUp value={value} format={format} /></p>
      {comparisons.length > 0 && (
        <div className="ph-herostat__cmp">
          {comparisons.map((c, i) => <div key={i}><span>{c.label}</span><b className={cx('ph-num', c.tone && `is-${c.tone}`)}>{c.value}</b></div>)}
        </div>
      )}
    </section>
  );
}

/* ================= ORGANISMS ================= */

/** Marketing site header. overlay sits on a hero photo; solid sits on bg. Composes the Logo atom (badge).
 *  actions: React nodes, or use signIn {label, href} and cta {label, href} from markup. */
export function SiteHeader({ logoSrc, logoAlt = "Pidol's Bakeshop", homeHref = '#', links = [], actions, signIn, cta, tone = 'overlay', className }) {
  return (
    <header className={cx('ph-site-header', `ph-site-header--${tone}`, className)}>
      {logoSrc ? <Logo className="ph-site-header__logo" variant="badge" size={tone === 'solid' ? 84 : 'header'} src={logoSrc} alt={logoAlt} href={homeHref} />
        : <a className="ph-site-header__logo" href={homeHref}>{logoAlt}</a>}
      <nav className="ph-site-header__links" aria-label="Main">{links.map((l) => <a key={l.label} href={l.href}>{l.label}</a>)}</nav>
      <div className="ph-site-header__actions">{actions}
        {signIn && <a className="ph-site-header__signin" href={signIn.href || '#'}>{signIn.label || 'Sign in'}</a>}
        {cta && <Button variant={cta.variant || 'brand'} shape="pill" href={cta.href || '#'}>{cta.label}</Button>}
      </div>
    </header>
  );
}

/** Full-bleed photographic hero: the headline rises in, steam rises over the food, the photo drifts. */
export function Hero({ image, alt = '', lines = [], lede, actions, header, align = 'end', steam, mascot, minHeight = 820, className }) {
  return (
    <section className={cx('ph-hero', `ph-hero--${align}`, className)} style={{ minHeight }}>
      <img className="ph-hero__img" src={image} alt={alt} />
      <span className="ph-hero__scrim" aria-hidden="true" />
      {steam && <Steam className="ph-hero__steam" style={{ left: steam.x, top: steam.y }} size={steam.size || 200} />}
      {mascot && <Logo className="ph-hero__mascot" variant="mascot" size={mascot.size || 'hero'} src={mascot.src || mascot} alt={mascot.alt || "Pidol, the Pidol's Bakeshop mascot"} />}
      {header}
      <div className="ph-hero__copy">
        <Display as="h1" level="xl" tone="flour" lines={lines} animate />
        {lede && <p className="ph-hero__lede">{lede}</p>}
        {actions && <div className="ph-hero__actions">{actions}</div>}
      </div>
    </section>
  );
}

/** Where an order is: a vertical line that fills to the current step, which pulses. */
export function OrderTracker({ steps, label = 'Order progress', className }) {
  const cur = Math.max(0, steps.findIndex((s) => s.status === 'current'));
  const pct = steps.length > 1 ? (cur / (steps.length - 1)) * 100 : 0;
  return (
    <ol className={cx('ph-tracker', className)} aria-label={label} style={{ '--fill': pct + '%' }}>
      <span className="ph-tracker__rail" aria-hidden="true"><span className="ph-tracker__fill" /></span>
      {steps.map((s, i) => (
        <li key={i} className={cx('ph-tracker__step', `is-${s.status}`)} aria-current={s.status === 'current' ? 'step' : undefined}>
          <span className="ph-tracker__dot" aria-hidden="true">{s.status === 'done' && <Icon name="check" size={14} strokeWidth={3} />}</span>
          <span className="ph-tracker__text"><b>{s.label}</b>{s.meta && <span>{s.meta}</span>}<span className="ph-sr"> — {s.status === 'todo' ? 'not yet' : s.status}</span></span>
        </li>
      ))}
    </ol>
  );
}

/** Franchise package picker: big price columns, a red block that slides to the chosen one, and the chosen package's details. */
export function PackagePicker({ label = 'Choose a package', options, value, onChange, children, className }) {
  const refs = useRef([]); const idx = Math.max(0, options.findIndex((o) => o.value === value));
  const thumb = useThumb(refs, idx, [options.length]);
  return (
    <div className={cx('ph-pkg', className)}>
      <div role="radiogroup" aria-label={label} className={cx('ph-pkg__row', thumb.ready && 'has-thumb')}>
        <span className="ph-pkg__thumb" style={thumb.style} aria-hidden="true" />
        {options.map((o, i) => (
          <button key={o.value} ref={(el) => (refs.current[i] = el)} type="button" role="radio" aria-checked={i === idx}
            className={cx('ph-pkg__opt', i === idx && 'is-selected')} onClick={() => onChange && onChange(o.value)}>
            <span className="ph-pkg__amt ph-num">{o.amount}</span><span className="ph-pkg__name">{o.name}</span>{o.sub && <span className="ph-pkg__sub">{o.sub}</span>}
          </button>
        ))}
      </div>
      {children && <div key={value} className="ph-pkg__detail">{children}</div>}
    </div>
  );
}

/** Marketing site footer on surface-oven. */
export function SiteFooter({ logoSrc, logoAlt = "Pidol's Bakeshop", homeHref, tagline, columns = [], legal, className }) {
  return (
    <footer className={cx('ph-site-footer', className)}>
      <div className="ph-site-footer__top">
        <div className="ph-site-footer__brand">{logoSrc && <Logo variant="badge" size="footer" src={logoSrc} alt={logoAlt} href={homeHref} />}{tagline && <p>{tagline}</p>}</div>
        {columns.map((c) => (
          <div key={c.title}><h4>{c.title}</h4><ul>{c.links.map((l) => <li key={l.label}><a href={l.href}>{l.label}</a></li>)}</ul></div>
        ))}
      </div>
      {legal && <p className="ph-site-footer__legal">{legal}</p>}
    </footer>
  );
}
