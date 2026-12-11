import { cx, Icon, format, useControllable } from './util.jsx';
import { Logo } from './brand.jsx';
import { Button, IconButton, QuantityStepper, StatusPill, Avatar, TextField, Kbd, Badge } from './core.jsx';
import { Tooltip } from './overlay.jsx';
import { SyncIndicator } from './data.jsx';
const { useState, useRef, useId } = React;

/* ================= FreshnessTimer ================= */
export function freshness(bakedAt, windowMins, now) {
  const elapsed = (new Date(now) - new Date(bakedAt)) / 60000; const left = windowMins - elapsed;
  const state = left <= 0 ? 'day-old' : left <= windowMins * 0.25 ? 'aging' : 'fresh';
  return { elapsed, left, state, fraction: Math.max(0, Math.min(1, left / windowMins)) };
}
export function FreshnessTimer({ product, bakedAt, windowMins = 480, now = new Date(), variant = 'ring', size = 'md', soldOut, showName }) {
  const f = freshness(bakedAt, windowMins, now); const state = soldOut ? 'sold-out' : f.state;
  const text = soldOut ? 'Sold out' : f.state === 'day-old' ? `Day-old since ${format.time(new Date(+new Date(bakedAt) + windowMins * 60000))}` : `${format.duration(f.left)} left`;
  const label = `${product}: ${STATE_LABEL[state]}, ${text}. Baked ${format.time(bakedAt)}.`;
  if (variant === 'bar') return (
    <div className={cx('ph-fresh-bar', `is-${state}`)} role="img" aria-label={label}>
      {showName && <span className="ph-fresh-bar__name">{product}</span>}
      <span className="ph-fresh-bar__track"><span className="ph-fresh-bar__fill" style={{ width: (soldOut ? 0 : f.fraction * 100) + '%' }} /></span>
      <span className="ph-fresh-bar__text ph-num"><Icon name={STATE_ICON[state]} size={14} strokeWidth={2.25} />{text}</span>
    </div>
  );
  const R = size === 'lg' ? 34 : 24, S = (R + 6) * 2, C = 2 * Math.PI * R;
  return (
    <div className={cx('ph-fresh', `ph-fresh--${size}`, `is-${state}`)} role="img" aria-label={label}>
      <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} aria-hidden="true">
        <circle cx={S / 2} cy={S / 2} r={R} className="ph-fresh__track" />
        <circle cx={S / 2} cy={S / 2} r={R} className="ph-fresh__arc" strokeDasharray={C} strokeDashoffset={C * (1 - (soldOut ? 0 : f.fraction))} transform={`rotate(-90 ${S / 2} ${S / 2})`} />
      </svg>
      <span className="ph-fresh__glyph"><Icon name={STATE_ICON[state]} size={size === 'lg' ? 24 : 18} /></span>
      <div className="ph-fresh__text"><p className="ph-fresh__product">{product}</p><p className="ph-fresh__left ph-num">{text}</p><p className="ph-fresh__meta ph-num">Baked {format.time(bakedAt)} · {format.duration(windowMins)} window</p></div>
    </div>
  );
}
const STATE_ICON = { fresh: 'croissant', aging: 'timer', 'day-old': 'history', 'sold-out': 'circle-check' };
const STATE_LABEL = { fresh: 'Fresh', aging: 'Aging', 'day-old': 'Day-old', 'sold-out': 'Sold out' };

/* ================= BakeBoard (oven lanes × time) ================= */
export function BakeBoard({ ovens, batches, startHour = 4, endHour = 14, now, selected, onSelect, label = 'Bake schedule', density }) {
  const span = (endHour - startHour) * 60; const pos = (d) => { const t = new Date(d); return ((t.getHours() * 60 + t.getMinutes() - startHour * 60) / span) * 100; };
  const hours = []; for (let h = startHour; h <= endHour; h++) hours.push(h);
  const stageAt = (b) => { if (b.status) return b.status; const n = +new Date(now); if (n < +b.proofStart) return 'planned'; if (n < +b.bakeStart) return 'proofing'; if (n < +b.bakeEnd) return 'baking'; return 'ready'; };
  return (
    <div className={cx('ph-board', density === 'touch' && 'ph-board--touch')} role="group" aria-label={label}>
      <div className="ph-board__axis" aria-hidden="true"><span className="ph-board__lanehead" />
        <div className="ph-board__ticks">{hours.map((h) => <span key={h} style={{ left: ((h - startHour) / (endHour - startHour)) * 100 + '%' }}>{(h % 12 || 12) + (h < 12 ? ' AM' : ' PM')}</span>)}</div></div>
      {ovens.map((o) => (
        <div key={o.id} className="ph-board__lane" role="list" aria-label={`${o.name} batches`}>
          <div className="ph-board__lanehead"><Icon name="flame" size={16} /><div><p className="ph-board__oven">{o.name}</p><p className="ph-board__ovenmeta">{o.meta}</p></div></div>
          <div className="ph-board__track">
            {hours.map((h) => <span key={h} className="ph-board__grid" style={{ left: ((h - startHour) / (endHour - startHour)) * 100 + '%' }} />)}
            {batches.filter((b) => b.oven === o.id).map((b) => {
              const st = stageAt(b); const l = pos(b.proofStart), pb = pos(b.bakeStart), r = pos(b.bakeEnd);
              return (
                <button key={b.id} role="listitem" type="button" className={cx('ph-batch', `is-${st}`, selected === b.id && 'is-selected')} style={{ left: l + '%', width: r - l + '%' }}
                  onClick={() => onSelect && onSelect(b.id)} aria-pressed={selected === b.id}
                  aria-label={`${b.product}, ${b.qty} ${b.unit || 'pcs'}. ${STAGE[st]}. Proof ${format.time(b.proofStart)}, bake ${format.time(b.bakeStart)} to ${format.time(b.bakeEnd)}.${b.actual != null ? ` Actual yield ${b.actual}.` : ''}`}>
                  <span className="ph-batch__proof" style={{ width: ((pb - l) / (r - l)) * 100 + '%' }} aria-hidden="true" />
                  <span className="ph-batch__text"><span className="ph-batch__name">{b.product}</span><span className="ph-batch__qty ph-num">{b.actual != null ? `${b.actual}/${b.qty}` : b.qty} · {STAGE[st]}</span></span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {now && pos(now) >= 0 && pos(now) <= 100 && <div className="ph-board__now" style={{ '--x': pos(now) / 100 }} aria-hidden="true"><span>{format.time(now)}</span></div>}
    </div>
  );
}
const STAGE = { planned: 'Planned', proofing: 'Proofing', baking: 'Baking', ready: 'Ready', 'sold-out': 'Sold out', 'day-old': 'Day-old' };

/* ================= WastageLogger ================= */
export const WASTE_REASONS = [
  { value: 'unsold', label: 'Unsold day-old', icon: 'history' }, { value: 'burnt', label: 'Burnt / overbaked', icon: 'flame' },
  { value: 'damaged', label: 'Damaged / dropped', icon: 'package' }, { value: 'bad-order', label: 'Bad order (commissary)', icon: 'truck' },
  { value: 'expired', label: 'Past shelf life', icon: 'clock' }, { value: 'qa', label: 'QA hold', icon: 'shield-check' },
];
export function WastageLogger({ products, reasons = WASTE_REASONS, offline, onSubmit, defaultProduct, recent = [] }) {
  const [pid, setPid] = useState(defaultProduct || products[0]?.id); const [qty, setQty] = useState(0); const [reason, setReason] = useState(null); const [note, setNote] = useState('');
  const [done, setDone] = useState(null);
  const p = products.find((x) => x.id === pid); const value = p ? qty * p.unitCost : 0;
  const can = p && qty > 0 && reason;
  const auto = useId(); const id = 'wl' + auto.replace(/:/g, '');
  return (
    <div className="ph-waste" data-density="touch">
      <fieldset className="ph-waste__section"><legend className="ph-waste__step"><span>1</span>Product</legend>
        <div className="ph-waste__products" role="radiogroup" aria-label="Product">
          {products.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={x.id === pid} className={cx('ph-waste__product', x.id === pid && 'is-selected')} onClick={() => { setPid(x.id); setDone(null); }}>
              <span className="ph-waste__pname">{x.name}</span><span className="ph-waste__pmeta ph-num">{x.onShelf} on shelf · {x.state && <StatusPill status={x.state} size="sm" />}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <div className="ph-waste__row">
        <fieldset className="ph-waste__section"><legend className="ph-waste__step"><span>2</span>How many?</legend>
          <QuantityStepper label={`Wastage quantity for ${p?.name}`} labelHidden value={qty} onChange={(v) => { setQty(v); setDone(null); }} max={p?.onShelf ?? 999} unit={p?.unit || 'pcs'} size="lg"
            hint={qty > 0 ? `Cost value ${format.peso(value)} at ${format.peso(p.unitCost)} per ${p.unit === 'packs' ? 'pack' : 'pc'}` : `Up to ${p?.onShelf} on the shelf`} />
        </fieldset>
        <fieldset className="ph-waste__section"><legend className="ph-waste__step"><span>3</span>Why?</legend>
          <div className="ph-waste__reasons" role="radiogroup" aria-label="Reason">
            {reasons.map((r) => <button key={r.value} type="button" role="radio" aria-checked={reason === r.value} className={cx('ph-chip ph-chip--touch', reason === r.value && 'is-active')} onClick={() => setReason(r.value)}><Icon name={r.icon} size={18} />{r.label}</button>)}
          </div>
        </fieldset>
      </div>
      <TextField label="Note" optional placeholder="e.g. Oven 2 ran hot after 5 AM" value={note} onChange={(e) => setNote(e.target.value)} size="touch" />
      <div className="ph-waste__submit">
        <Button size="lg" variant="ghost" icon="camera">Add photo</Button>
        <Button size="lg" icon="trash-2" disabled={!can} onClick={() => { const rec = { product: p.name, qty, reason, value, at: new Date() }; onSubmit && onSubmit(rec); setDone(rec); setQty(0); setReason(null); setNote(''); }}>
          {can ? `Log ${qty} ${p.unit || 'pcs'} · ${format.peso(value)}` : 'Log wastage'}
        </Button>
      </div>
      <p className="ph-waste__status" role="status" aria-live="polite">
        {done && <><Icon name={offline ? 'cloud-off' : 'circle-check'} size={18} />{offline ? `Saved on this tablet: ${done.qty} ${done.product}. Syncs when the connection is back.` : `Logged ${done.qty} ${done.product} (${format.peso(done.value)}). Salamat!`}</>}
      </p>
    </div>
  );
}

/* ================= App shell ================= */
export function AppShell({ variant = 'desktop', tone = 'default', brand = "Pidol's HQ", logoSrc, logoVariant = 'icon', nav = [], active, onNavigate, header, user, sync, children, onCommand, notifications = 0, title, subtitle }) {
  const toneCls = tone === 'brand' ? 'ph-shell--brand' : null;
  if (variant === 'mobile') return (
    <div className={cx('ph-shell ph-shell--mobile', toneCls)} data-density="touch">
      <header className="ph-shell__mbar">
        {logoSrc ? <Logo variant={logoVariant} size={tone === 'brand' ? 'appbar' : 'sm'} src={logoSrc} alt="" className="ph-shell__logo" /> : <span className="ph-shell__mark" aria-hidden="true">P</span>}
        <div className="ph-shell__mtitle"><p className="ph-shell__mname">{title || brand}</p>{subtitle && <p className="ph-shell__msub">{subtitle}</p>}</div>
        {sync && <SyncIndicator {...sync} compact />}
      </header>
      <main id="ph-main" tabIndex={-1} className="ph-shell__mmain">{children}</main>
      <nav className="ph-shell__tabbar" aria-label="Primary">
        {nav.slice(0, 5).map((n) => <a key={n.id} href="#" aria-current={n.id === active ? 'page' : undefined} className={cx('ph-shell__tab', n.id === active && 'is-active')} onClick={(e) => { e.preventDefault(); onNavigate && onNavigate(n.id); }}>
          <Icon name={n.icon} size={22} /><span>{n.label}</span>{n.badge ? <Badge count={n.badge} tone="brand" /> : null}</a>)}
      </nav>
    </div>
  );
  if (variant === 'tablet') return (
    <div className={cx('ph-shell ph-shell--tablet', toneCls)} data-density="touch">
      <header className="ph-shell__tbar">
        {logoSrc ? <Logo variant={logoVariant} size={tone === 'brand' ? 58 : 'md'} src={logoSrc} className="ph-shell__logo ph-shell__logo--lg" /> : <span className="ph-shell__mark">P</span>}
        <div className="ph-shell__mtitle"><p className="ph-shell__tname">{title}</p>{subtitle && <p className="ph-shell__msub">{subtitle}</p>}</div>
        <nav className="ph-shell__tnav" aria-label="Primary">
          {nav.map((n) => <a key={n.id} href="#" aria-current={n.id === active ? 'page' : undefined} className={cx('ph-shell__tnavitem', n.id === active && 'is-active')} onClick={(e) => { e.preventDefault(); onNavigate && onNavigate(n.id); }}><Icon name={n.icon} size={22} />{n.label}</a>)}
        </nav>
        {sync && <SyncIndicator {...sync} />}
        {user && <span className="ph-shell__user"><Avatar name={user.name} size={40} /><span><b>{user.name}</b><br />{user.role}</span></span>}
      </header>
      <main id="ph-main" tabIndex={-1} className="ph-shell__tmain">{children}</main>
    </div>
  );
  return (
    <div className={cx('ph-shell ph-shell--desktop', toneCls)}>
      <a href="#ph-main" className="ph-skip">Skip to main content</a>
      <aside className="ph-shell__side">
        <div className="ph-shell__brand">{logoSrc ? <Logo variant={logoVariant} size={tone === 'brand' ? 'appbar' : 'sm'} src={logoSrc} alt="" className="ph-shell__logo" /> : <span className="ph-shell__mark" aria-hidden="true">P</span>}<span className="ph-shell__brandname">{brand}</span></div>
        <button type="button" className="ph-shell__search" onClick={onCommand}><Icon name="search" size={16} /><span>Search or jump to…</span><span className="ph-shell__keys"><Kbd>⌘</Kbd><Kbd>K</Kbd></span></button>
        <nav aria-label="Primary" className="ph-shell__nav">
          {nav.map((g) => (
            <div key={g.label} className="ph-shell__group">
              {g.label && <p className="ph-shell__grouplabel">{g.label}</p>}
              <ul>{g.items.map((n) => (
                <li key={n.id}><a href="#" aria-current={n.id === active ? 'page' : undefined} className={cx('ph-shell__item', n.id === active && 'is-active', n.locked && 'is-locked')}
                  onClick={(e) => { e.preventDefault(); onNavigate && onNavigate(n.id); }}><Icon name={n.icon} size={18} /><span>{n.label}</span>{n.badge ? <Badge count={n.badge} tone={n.id === active ? 'brand' : 'neutral'} /> : null}{n.locked && <Icon name="lock" size={12} label="Not in your role" />}</a></li>
              ))}</ul>
            </div>
          ))}
        </nav>
        {user && <div className="ph-shell__me"><Avatar name={user.name} size={32} /><div><p className="ph-shell__mename">{user.name}</p><p className="ph-shell__merole">{user.role}</p></div></div>}
      </aside>
      <div className="ph-shell__main">
        <header className="ph-shell__header">
          <div className="ph-shell__headerlead">{header}</div>
          {sync && <SyncIndicator {...sync} />}
          <IconButton icon="bell" label={`Notifications, ${notifications} unread`} badge={notifications || null} />
        </header>
        <main id="ph-main" tabIndex={-1} className="ph-shell__content">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions, meta, breadcrumbs }) {
  return (
    <div className="ph-pagehead">
      {breadcrumbs}
      <div className="ph-pagehead__row">
        <div>{eyebrow && <p className="ph-overline ph-text-brand">{eyebrow}</p>}<h1 className="ph-pagehead__title">{title}</h1>{description && <p className="ph-pagehead__desc">{description}</p>}</div>
        {actions && <div className="ph-pagehead__actions">{actions}</div>}
      </div>
      {meta && <div className="ph-pagehead__meta">{meta}</div>}
    </div>
  );
}

/* ================= BranchMap (offline schematic: real lat/lng, no tiles) ================= */
const BOUNDS = { latMin: 4.6, latMax: 19.2, lngMin: 116.8, lngMax: 127.0 };
const REGIONS = [{ name: 'North Luzon', lat: 17.0, lng: 123.0 }, { name: 'NCR', lat: 14.7, lng: 119.6 }, { name: 'South Luzon', lat: 13.0, lng: 124.9 }, { name: 'VisMin', lat: 8.9, lng: 120.6 }];
export function BranchMap({ branches, selected, onSelect, height = 420, metric, label = 'Branch map' }) {
  const px = (b) => ({ left: ((b.lng - BOUNDS.lngMin) / (BOUNDS.lngMax - BOUNDS.lngMin)) * 100 + '%', top: ((BOUNDS.latMax - b.lat) / (BOUNDS.latMax - BOUNDS.latMin)) * 100 + '%' });
  const sel = branches.find((b) => b.id === selected);
  const max = metric ? Math.max(...branches.map((b) => b[metric.key] || 0)) : 1;
  return (
    <div className="ph-map">
      <div className="ph-map__canvas" style={{ height, aspectRatio: String(((BOUNDS.lngMax - BOUNDS.lngMin) * Math.cos((12 * Math.PI) / 180)) / (BOUNDS.latMax - BOUNDS.latMin)) }} role="group" aria-label={`${label}: ${branches.length} branches. Use Tab to move between branches.`}>
        {[6, 8, 10, 12, 14, 16, 18].map((lat) => <span key={lat} className="ph-map__lat" style={{ top: ((BOUNDS.latMax - lat) / (BOUNDS.latMax - BOUNDS.latMin)) * 100 + '%' }}><i>{lat}°N</i></span>)}
        {REGIONS.map((r) => <span key={r.name} className="ph-map__region" style={px(r)} aria-hidden="true">{r.name}</span>)}
        {branches.map((b) => {
          const s = metric ? 10 + 14 * Math.sqrt((b[metric.key] || 0) / max) : 12;
          return (
            <button key={b.id} type="button" className={cx('ph-map__pin', `is-${b.status}`, selected === b.id && 'is-selected')} style={{ ...px(b), width: s, height: s }}
              aria-pressed={selected === b.id} aria-label={`${b.name}, ${b.region}. ${b.status}${metric ? `. ${metric.label} ${metric.format(b[metric.key])}` : ''}`} onClick={() => onSelect && onSelect(b.id)}>
              <span className="ph-sr">{b.name}</span>
            </button>
          );
        })}
        {sel && <div className={cx('ph-map__card', sel.lng > 122.4 && 'is-left', sel.lat > 15.5 && 'is-below')} style={px(sel)} role="status"><p className="ph-map__cardname">{sel.name}</p><p className="ph-map__cardmeta">{sel.region} · {sel.type}</p><StatusPill status={sel.status} size="sm" />{metric && <p className="ph-num ph-map__cardval">{metric.label}: <b>{metric.format(sel[metric.key])}</b></p>}</div>}
      </div>
      <ul className="ph-map__legend" aria-label="Legend">
        {[['open', 'Open'], ['pre-opening', 'Pre-opening'], ['suspended', 'Suspended']].map(([k, l]) => <li key={k}><span className={cx('ph-map__pin is-static', `is-${k}`)} />{l}</li>)}
        {metric && <li className="ph-map__legend-size">Dot size = {metric.label}</li>}
      </ul>
    </div>
  );
}
