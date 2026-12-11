import { cx, Icon, useControllable, useOutside, useFocusTrap, rovingKey, format } from './util.jsx';
import { Button, IconButton, Kbd } from './core.jsx';
const { useState, useRef, useId, useEffect, cloneElement } = React;

/* ================= Tooltip ================= */
export function Tooltip({ content, children, side = 'top', delay = 400, open: forced }) {
  const [open, setOpen] = useState(false); const t = useRef(); const auto = useId(); const id = 'tt' + auto.replace(/:/g, '');
  const show = () => { clearTimeout(t.current); t.current = setTimeout(() => setOpen(true), delay); };
  const hide = () => { clearTimeout(t.current); setOpen(false); };
  const isOpen = forced ?? open;
  return (
    <span className="ph-tip-anchor" onMouseEnter={show} onMouseLeave={hide} onFocus={() => setOpen(true)} onBlur={hide}
      onKeyDown={(e) => e.key === 'Escape' && hide()}>
      {cloneElement(children, { 'aria-describedby': id })}
      <span role="tooltip" id={id} className={cx('ph-tip', `ph-tip--${side}`, isOpen && 'is-open')}>{content}</span>
    </span>
  );
}

/* ================= Popover (non-modal dialog) ================= */
export function Popover({ trigger, title, children, open, defaultOpen = false, onOpenChange, align = 'start', width = 320, className }) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const wrap = useRef(null); const btn = useRef(null); const panel = useRef(null);
  const auto = useId(); const id = 'pop' + auto.replace(/:/g, '');
  useOutside(wrap, () => setOpen(false), isOpen);
  useEffect(() => { if (isOpen && panel.current) { const f = panel.current.querySelector('[data-autofocus],button,input,select,[tabindex="0"]'); f && f.focus({ preventScroll: true }); } }, [isOpen]);
  return (
    <div ref={wrap} className={cx('ph-pop-anchor', className)}
      onKeyDown={(e) => { if (e.key === 'Escape' && isOpen) { e.stopPropagation(); setOpen(false); btn.current?.focus(); } }}>
      {cloneElement(trigger, { ref: btn, 'aria-expanded': isOpen, 'aria-controls': id, 'aria-haspopup': 'dialog', onClick: () => setOpen(!isOpen) })}
      {isOpen && (
        <div ref={panel} id={id} role="dialog" aria-label={title} className={cx('ph-pop', `ph-pop--${align}`)} style={{ width }}>
          {title && <p className="ph-pop__title">{title}</p>}
          {typeof children === 'function' ? children(() => { setOpen(false); btn.current?.focus(); }) : children}
        </div>
      )}
    </div>
  );
}

/* ================= Menu (menu button pattern) ================= */
export function Menu({ trigger, items, align = 'end', label, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen); const [active, setActive] = useState(0);
  const wrap = useRef(null); const btn = useRef(null); const refs = useRef([]);
  const auto = useId(); const id = 'mn' + auto.replace(/:/g, '');
  useOutside(wrap, () => setOpen(false), open);
  const enabled = items.filter((i) => !i.separator);
  useEffect(() => { if (open) refs.current[active]?.focus(); }, [open, active]);
  const close = () => { setOpen(false); btn.current?.focus(); };
  let k = -1;
  return (
    <div ref={wrap} className="ph-pop-anchor">
      {cloneElement(trigger, { ref: btn, 'aria-haspopup': 'menu', 'aria-expanded': open, 'aria-controls': id,
        onClick: () => { setActive(0); setOpen(!open); }, onKeyDown: (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setActive(0); setOpen(true); } } })}
      {open && (
        <ul id={id} role="menu" aria-label={label} className={cx('ph-menu', `ph-pop--${align}`)}
          onKeyDown={(e) => { if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); close(); } else rovingKey(e, enabled.length, active, setActive, { orientation: 'vertical' }); }}>
          {items.map((it, i) => {
            if (it.separator) return <li key={'s' + i} role="separator" className="ph-menu__sep" />;
            k++; const my = k;
            return (
              <li key={it.label} role="none">
                <button ref={(el) => (refs.current[my] = el)} role="menuitem" type="button" tabIndex={-1} disabled={it.disabled}
                  className={cx('ph-menu__item', it.tone === 'danger' && 'is-danger')} onClick={() => { it.onSelect && it.onSelect(); close(); }}>
                  {it.icon && <Icon name={it.icon} size={16} />}<span>{it.label}</span>
                  {it.hint && <span className="ph-menu__hint">{it.hint}</span>}
                  {it.disabled && it.reason && <Icon name="lock" size={14} label={it.reason} className="ph-menu__lock" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ================= Modal ================= */
export function Modal({ open = true, onClose, title, description, children, footer, size = 'md', tone, inline = false, initialFocus, dismissible = true }) {
  const ref = useRef(null); const auto = useId(); const id = 'md' + auto.replace(/:/g, '');
  useFocusTrap(ref, open && !inline, dismissible ? onClose : undefined);
  if (!open) return null;
  const dialog = (
    <div ref={ref} role={tone === 'danger' ? 'alertdialog' : 'dialog'} aria-modal={inline ? undefined : true} aria-labelledby={id + '-t'} aria-describedby={description ? id + '-d' : undefined}
      className={cx('ph-modal', `ph-modal--${size}`, tone && `ph-modal--${tone}`)} tabIndex={-1}>
      <header className="ph-modal__head">
        {tone === 'danger' && <span className="ph-modal__glyph"><Icon name="triangle-alert" size={20} /></span>}
        <div><h2 id={id + '-t'} className="ph-modal__title">{title}</h2>{description && <p id={id + '-d'} className="ph-modal__desc">{description}</p>}</div>
        {dismissible && <IconButton icon="x" label="Close" onClick={onClose} className="ph-modal__close" />}
      </header>
      {children && <div className="ph-modal__body">{children}</div>}
      {footer && <footer className="ph-modal__foot">{footer}</footer>}
    </div>
  );
  return <div className={cx('ph-scrim', inline && 'is-inline')} onMouseDown={(e) => { if (dismissible && e.target === e.currentTarget) onClose && onClose(); }}>{dialog}</div>;
}

/* ================= Drawer ================= */
export function Drawer({ open = true, onClose, title, subtitle, children, footer, side = 'right', width = 440, inline = false }) {
  const ref = useRef(null); const auto = useId(); const id = 'dr' + auto.replace(/:/g, '');
  useFocusTrap(ref, open && !inline, onClose);
  if (!open) return null;
  return (
    <div className={cx('ph-scrim', 'ph-scrim--drawer', `is-${side}`, inline && 'is-inline')} onMouseDown={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <aside ref={ref} role="dialog" aria-modal={inline ? undefined : true} aria-labelledby={id} className={cx('ph-drawer', `ph-drawer--${side}`)} style={{ width }} tabIndex={-1}>
        <header className="ph-drawer__head"><div><h2 id={id} className="ph-drawer__title">{title}</h2>{subtitle && <p className="ph-card__sub">{subtitle}</p>}</div><IconButton icon="x" label="Close" onClick={onClose} /></header>
        <div className="ph-drawer__body">{children}</div>
        {footer && <footer className="ph-drawer__foot">{footer}</footer>}
      </aside>
    </div>
  );
}

/* ================= Toast ================= */
const TOAST_ICON = { success: 'circle-check', danger: 'circle-alert', warning: 'triangle-alert', info: 'info', neutral: 'bell', offline: 'cloud-off' };
export function Toast({ tone = 'neutral', title, description, action, onDismiss, progress }) {
  return (
    <div className={cx('ph-toast', `ph-toast--${tone}`)} role={tone === 'danger' ? 'alert' : 'status'}>
      <Icon name={TOAST_ICON[tone]} size={20} className="ph-toast__icon" />
      <div className="ph-toast__body"><p className="ph-toast__title">{title}</p>{description && <p className="ph-toast__desc">{description}</p>}</div>
      {action && <button type="button" className="ph-toast__action" onClick={action.onClick}>{action.label}</button>}
      {onDismiss && <IconButton icon="x" size="sm" label="Dismiss notification" onClick={onDismiss} className="ph-toast__close" />}
    </div>
  );
}
export function Toaster({ children, position = 'bottom-right', inline }) {
  return <div className={cx('ph-toaster', `ph-toaster--${position}`, inline && 'is-inline')} aria-live="polite" aria-relevant="additions">{children}</div>;
}

/* ================= Banner ================= */
const BANNER_ICON = { info: 'info', success: 'circle-check', warning: 'triangle-alert', danger: 'circle-alert', offline: 'wifi-off', brand: 'croissant' };
export function Banner({ tone = 'info', title, children, action, onDismiss, className }) {
  return (
    <div className={cx('ph-banner', `ph-banner--${tone}`, className)} role={tone === 'danger' ? 'alert' : 'status'}>
      <Icon name={BANNER_ICON[tone]} size={20} className="ph-banner__icon" />
      <div className="ph-banner__body">{title && <p className="ph-banner__title">{title}</p>}{children && <div className="ph-banner__text">{children}</div>}</div>
      {action && <div className="ph-banner__action">{action}</div>}
      {onDismiss && <IconButton icon="x" size="sm" label="Dismiss" onClick={onDismiss} />}
    </div>
  );
}

/* ================= DateRangePicker ================= */
const DAY = 864e5;
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const sameDay = (a, b) => a && b && startOfDay(a).getTime() === startOfDay(b).getTime();
export function rangePresets(today) {
  const t = startOfDay(today); const y = new Date(t - DAY);
  const mStart = new Date(t.getFullYear(), t.getMonth(), 1); const pmStart = new Date(t.getFullYear(), t.getMonth() - 1, 1); const pmEnd = new Date(mStart - DAY);
  return [
    { id: 'today', label: 'Today', from: t, to: t }, { id: 'yesterday', label: 'Yesterday', from: y, to: y },
    { id: '7d', label: 'Last 7 days', from: new Date(t - 6 * DAY), to: t }, { id: '28d', label: 'Last 28 days', from: new Date(t - 27 * DAY), to: t },
    { id: 'mtd', label: 'Month to date', from: mStart, to: t }, { id: 'lm', label: 'Last month', from: pmStart, to: pmEnd },
  ];
}
function Calendar({ month, from, to, hover, onPick, onHover, focusDay, setFocusDay, max }) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const startPad = first.getDay(); const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = []; for (let i = 0; i < startPad; i++) cells.push(null); for (let d = 1; d <= days; d++) cells.push(new Date(month.getFullYear(), month.getMonth(), d));
  const end = to || hover;
  const rows = []; for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  const label = month.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
  return (
    <table role="grid" className="ph-cal" aria-label={label}>
      <caption className="ph-cal__caption">{label}</caption>
      <thead><tr>{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <th key={d} scope="col" abbr={d}>{d}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((d, j) => {
        if (!d) return <td key={j} />;
        const inRange = from && end && d >= startOfDay(from < end ? from : end) && d <= startOfDay(from < end ? end : from);
        const isEdge = sameDay(d, from) || sameDay(d, to);
        const disabled = max && d > max;
        return <td key={j} role="gridcell" aria-selected={inRange || undefined}>
          <button type="button" tabIndex={sameDay(d, focusDay) ? 0 : -1} disabled={disabled} data-day={d.toISOString()}
            className={cx('ph-cal__day ph-num', inRange && 'is-range', isEdge && 'is-edge', sameDay(d, max) && 'is-today')}
            aria-label={d.toLocaleDateString('en-PH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            onClick={() => onPick(d)} onMouseEnter={() => onHover(d)} onFocus={() => setFocusDay(d)}>{d.getDate()}</button></td>;
      })}</tr>)}</tbody>
    </table>
  );
}
export function DateRangePicker({ label = 'Date range', value, defaultValue, onChange, today = new Date(), presets, compare, onCompareChange, size, disabled, error, inlineOpen }) {
  const pre = presets || rangePresets(today);
  const [val, setVal] = useControllable(value, defaultValue || { from: pre[2].from, to: pre[2].to }, onChange);
  const [draft, setDraft] = useState({ from: val.from, to: val.to }); const [hover, setHover] = useState(null);
  const [month, setMonth] = useState(new Date(startOfDay(val.to || today).setDate(1))); const [focusDay, setFocusDay] = useState(val.to || today);
  const grid = useRef(null);
  const text = val.from ? (sameDay(val.from, val.to) ? format.date(val.from) : `${format.date(val.from, { day: 'numeric', month: 'short' })} – ${format.date(val.to)}`) : 'Pick dates';
  const active = pre.find((p) => sameDay(p.from, val.from) && sameDay(p.to, val.to));
  const pick = (d) => { if (!draft.from || draft.to) setDraft({ from: d, to: null }); else setDraft(d < draft.from ? { from: d, to: draft.from } : { from: draft.from, to: d }); };
  const onGridKey = (e) => {
    const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (m == null) return;
    e.preventDefault(); const nd = new Date(+startOfDay(focusDay) + m * DAY); setFocusDay(nd);
    if (nd.getMonth() !== month.getMonth()) setMonth(new Date(nd.getFullYear(), nd.getMonth(), 1));
    setTimeout(() => grid.current?.querySelector(`[data-day="${startOfDay(nd).toISOString()}"]`)?.focus(), 0);
  };
  return (
    <div className="ph-field ph-daterange">
      {label && <span className="ph-field__label">{label}</span>}
      <Popover defaultOpen={inlineOpen} width={560} title={label} trigger={
        <button type="button" disabled={disabled} className={cx('ph-input', 'ph-daterange__btn', size && `ph-input--${size}`, error && 'is-invalid')}>
          <Icon name="calendar" size={16} className="ph-input__icon" /><span className="ph-daterange__text">{active ? <><b>{active.label}</b> · </> : null}{text}</span><Icon name="chevron-down" size={16} />
        </button>}>
        {(close) => (
          <div className="ph-daterange__panel">
            <ul className="ph-daterange__presets" aria-label="Presets">
              {pre.map((p) => <li key={p.id}><button type="button" className={cx('ph-daterange__preset', active?.id === p.id && 'is-selected')} onClick={() => { setVal({ from: p.from, to: p.to }); setDraft({ from: p.from, to: p.to }); close(); }}>{p.label}</button></li>)}
            </ul>
            <div className="ph-daterange__cal" ref={grid} onKeyDown={onGridKey}>
              <div className="ph-daterange__nav">
                <IconButton size="sm" icon="chevron-left" label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} />
                <IconButton size="sm" icon="chevron-right" label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} />
              </div>
              <Calendar month={month} from={draft.from} to={draft.to} hover={hover} onPick={pick} onHover={setHover} focusDay={focusDay} setFocusDay={setFocusDay} max={startOfDay(today)} />
              {onCompareChange && <label className="ph-daterange__compare"><input type="checkbox" checked={!!compare} onChange={(e) => onCompareChange(e.target.checked)} /> Compare with same period last year</label>}
              <div className="ph-daterange__foot">
                <span className="ph-field__hint" aria-live="polite">{draft.from && !draft.to ? 'Pick an end date' : draft.from ? `${Math.round((startOfDay(draft.to) - startOfDay(draft.from)) / DAY) + 1} days selected` : ''}</span>
                <Button variant="ghost" size="sm" onClick={close}>Cancel</Button>
                <Button size="sm" disabled={!draft.to} onClick={() => { setVal({ from: draft.from, to: draft.to }); close(); }}>Apply</Button>
              </div>
            </div>
          </div>
        )}
      </Popover>
      {error && <p className="ph-field__error"><Icon name="circle-alert" size={14} />{error}</p>}
    </div>
  );
}

/* ================= CommandPalette (⌘K) ================= */
export function CommandPalette({ open = true, onClose, groups, onSelect, placeholder = 'Search branches, products, POs, or type a command…', inline, recent }) {
  const [q, setQ] = useState(''); const [active, setActive] = useState(0); const ref = useRef(null);
  useFocusTrap(ref, open && !inline, onClose);
  const auto = useId(); const id = 'cp' + auto.replace(/:/g, '');
  const lq = q.trim().toLowerCase();
  const filtered = groups.map((g) => ({ ...g, items: g.items.filter((i) => !lq || (i.label + ' ' + (i.hint || '') + ' ' + (i.keywords || '')).toLowerCase().includes(lq)) })).filter((g) => g.items.length);
  const flat = filtered.flatMap((g) => g.items);
  useEffect(() => setActive(0), [q]);
  if (!open) return null;
  const choose = (it) => { onSelect && onSelect(it); onClose && onClose(); };
  let n = -1;
  return (
    <div className={cx('ph-scrim', 'ph-scrim--top', inline && 'is-inline')} onMouseDown={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <div ref={ref} role="dialog" aria-modal={inline ? undefined : true} aria-label="Command palette" className="ph-cmd">
        <div className="ph-cmd__search">
          <Icon name="search" size={20} />
          <input data-autofocus role="combobox" aria-expanded="true" aria-controls={id} aria-activedescendant={flat[active] ? `${id}-${active}` : undefined}
            aria-autocomplete="list" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(flat.length - 1, a + 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); } else if (e.key === 'Enter' && flat[active]) choose(flat[active]); }} />
          <Kbd>Esc</Kbd>
        </div>
        <div id={id} role="listbox" aria-label="Results" className="ph-cmd__list">
          {flat.length === 0 && <p className="ph-cmd__empty">No results for “{q}”. Try a branch code (STB-01) or a PO number.</p>}
          {filtered.map((g) => (
            <div key={g.label} role="group" aria-label={g.label}>
              <p className="ph-cmd__group" aria-hidden="true">{g.label}</p>
              {g.items.map((it) => { n++; const i = n; return (
                <div key={it.id} id={`${id}-${i}`} role="option" aria-selected={i === active} aria-disabled={it.disabled || undefined}
                  className={cx('ph-cmd__item', i === active && 'is-active', it.disabled && 'is-disabled')} onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); !it.disabled && choose(it); }}>
                  <Icon name={it.icon || 'chevron-right'} size={18} /><span className="ph-cmd__label">{it.label}</span>
                  {it.hint && <span className="ph-cmd__hint">{it.hint}</span>}
                  {it.disabled && <Icon name="lock" size={14} label={it.reason || 'Not available for your role'} />}
                  {it.shortcut && <span className="ph-cmd__keys">{it.shortcut.map((k) => <Kbd key={k}>{k}</Kbd>)}</span>}
                </div>); })}
            </div>
          ))}
        </div>
        <footer className="ph-cmd__foot"><span><Kbd>↑</Kbd><Kbd>↓</Kbd> to move</span><span><Kbd>↵</Kbd> to open</span><span><Kbd>⌘</Kbd><Kbd>K</Kbd> anywhere</span></footer>
      </div>
    </div>
  );
}
