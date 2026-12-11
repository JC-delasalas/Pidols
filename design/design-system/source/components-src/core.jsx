import { cx, Icon, Spinner, useControllable, rovingKey, format } from './util.jsx';
const { useState, useRef, useId, useEffect, forwardRef } = React;

/* ================= Button ================= */
export const Button = forwardRef(function Button({ variant = 'primary', size = 'md', shape = 'default', href, icon, iconRight, loading = false, disabled, fullWidth, className, children, type = 'button', ...rest }, ref) {
  const cls = cx('ph-btn', `ph-btn--${variant}`, `ph-btn--${size}`, shape === 'pill' && 'ph-btn--pill', fullWidth && 'ph-btn--full', loading && 'is-loading', className);
  const inner = (
    <>
      {loading ? <Spinner size={size === 'lg' ? 20 : 16} /> : icon && <Icon name={icon} size={size === 'lg' ? 22 : size === 'sm' ? 16 : 18} />}
      {children && <span className="ph-btn__label">{children}</span>}
      {iconRight && !loading && <Icon name={iconRight} size={size === 'lg' ? 22 : 16} />}
    </>
  );
  if (href && !disabled) return <a ref={ref} href={href} {...rest} className={cls}>{inner}</a>;
  return (
    <button ref={ref} type={type} {...rest} className={cls}
      disabled={disabled || loading} aria-busy={loading || undefined} aria-disabled={rest['aria-disabled'] || disabled || loading || undefined}>
      {inner}
    </button>
  );
});

export const IconButton = forwardRef(function IconButton({ label, icon, variant = 'ghost', size = 'md', className, badge, ...rest }, ref) {
  return (
    <button ref={ref} type="button" aria-label={label} title={rest.title} {...rest}
      className={cx('ph-btn', 'ph-btn--icon', `ph-btn--${variant}`, `ph-btn--${size}`, className)}>
      <Icon name={icon} size={size === 'lg' ? 24 : size === 'sm' ? 16 : 20} />
      {badge != null && <span className="ph-btn__badge" aria-hidden="true">{badge}</span>}
    </button>
  );
});

/* ================= Field wrapper ================= */
export function Field({ id, label, hint, error, required, optional, children, className, labelHidden, counter }) {
  return (
    <div className={cx('ph-field', error && 'is-invalid', className)}>
      {label && (
        <label htmlFor={id} className={cx('ph-field__label', labelHidden && 'ph-sr')}>
          {label}{required && <span className="ph-field__req" aria-hidden="true"> *</span>}
          {optional && <span className="ph-field__opt"> (optional)</span>}
        </label>
      )}
      {children}
      {(error || hint || counter) && (
        <div className="ph-field__foot">
          {error ? <p id={id + '-err'} className="ph-field__error"><Icon name="circle-alert" size={14} />{error}</p>
            : hint ? <p id={id + '-hint'} className="ph-field__hint">{hint}</p> : <span />}
          {counter}
        </div>
      )}
    </div>
  );
}
const describedBy = (id, error, hint) => [error && id + '-err', !error && hint && id + '-hint'].filter(Boolean).join(' ') || undefined;

/* ================= TextField ================= */
export const TextField = forwardRef(function TextField({ label, hint, error, required, optional, prefix, suffix, icon, loading, readOnly, disabled, multiline, rows = 3, className, id: idProp, size, inputMode, state, ...rest }, ref) {
  const auto = useId(); const id = idProp || 'tf' + auto.replace(/:/g, '');
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} optional={optional} className={className}>
      <div data-state={state} className={cx('ph-input', multiline && 'ph-input--multi', size && `ph-input--${size}`, readOnly && 'is-readonly', disabled && 'is-disabled', error && 'is-invalid')}>
        {icon && <Icon name={icon} size={16} className="ph-input__icon" />}
        {prefix && <span className="ph-input__affix" aria-hidden="true">{prefix}</span>}
        <Tag ref={ref} id={id} className="ph-input__control" readOnly={readOnly} disabled={disabled} required={required}
          aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)} rows={multiline ? rows : undefined} inputMode={inputMode} {...rest} />
        {suffix && <span className="ph-input__affix">{suffix}</span>}
        {loading && <Spinner size={14} label="Checking" />}
        {readOnly && !loading && <Icon name="lock" size={14} className="ph-input__lock" label="Read-only" />}
      </div>
    </Field>
  );
});

/* ================= Select (native) ================= */
export function Select({ label, hint, error, options = [], placeholder, required, disabled, readOnly, className, id: idProp, value, defaultValue, onChange, size, ...rest }) {
  const auto = useId(); const id = idProp || 'sel' + auto.replace(/:/g, '');
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <div className={cx('ph-input', 'ph-select', size && `ph-input--${size}`, disabled && 'is-disabled', readOnly && 'is-readonly', error && 'is-invalid')}>
        <select id={id} className="ph-input__control" disabled={disabled || readOnly} required={required} value={value} defaultValue={defaultValue}
          onChange={(e) => onChange && onChange(e.target.value, e)} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)} {...rest}>
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((o) => typeof o === 'string' ? <option key={o} value={o}>{o}</option>
            : o.options ? <optgroup key={o.label} label={o.label}>{o.options.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</optgroup>
              : <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
        </select>
        <Icon name="chevron-down" size={16} className="ph-select__chev" />
      </div>
    </Field>
  );
}

/* ================= Combobox (ARIA 1.2 combobox + listbox) ================= */
export function Combobox({ label, hint, error, options = [], value, defaultValue = null, onChange, placeholder = 'Search…', required, disabled, className, emptyText = 'No matches. Try the branch code, e.g. STB-01.', renderOption, size }) {
  const [val, setVal] = useControllable(value, defaultValue, onChange);
  const sel = options.find((o) => o.value === val);
  const [query, setQuery] = useState(''); const [open, setOpen] = useState(false); const [active, setActive] = useState(0);
  const auto = useId(); const id = 'cb' + auto.replace(/:/g, ''); const listId = id + '-list';
  const q = query.trim().toLowerCase();
  const items = q ? options.filter((o) => (o.label + ' ' + (o.meta || '') + ' ' + (o.keywords || '')).toLowerCase().includes(q)) : options;
  const commit = (o) => { setVal(o.value); setQuery(''); setOpen(false); };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(items.length - 1, open ? a + 1 : 0)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter' && open && items[active]) { e.preventDefault(); commit(items[active]); }
    else if (e.key === 'Escape') { if (open) { e.preventDefault(); setOpen(false); } else setQuery(''); }
  };
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={cx('ph-combo', className)}>
      <div className={cx('ph-input', size && `ph-input--${size}`, disabled && 'is-disabled', error && 'is-invalid', open && 'is-open')}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
        <Icon name="search" size={16} className="ph-input__icon" />
        <input id={id} className="ph-input__control" role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={open && items[active] ? `${id}-o${active}` : undefined} disabled={disabled}
          aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)}
          placeholder={sel ? sel.label : placeholder} value={open ? query : (sel ? sel.label : query)}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }} onFocus={() => setOpen(true)} onKeyDown={onKey} />
        <Icon name="chevrons-up-down" size={16} className="ph-select__chev" />
        {open && (
          <ul id={listId} role="listbox" className="ph-listbox" aria-label={label}>
            {items.length === 0 && <li className="ph-listbox__empty" role="presentation">{emptyText}</li>}
            {items.map((o, i) => (
              <li key={o.value} id={`${id}-o${i}`} role="option" aria-selected={o.value === val} tabIndex={-1}
                className={cx('ph-listbox__opt', i === active && 'is-active')} onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); commit(o); }}>
                {renderOption ? renderOption(o) : (<><span className="ph-listbox__label">{o.label}</span>{o.meta && <span className="ph-listbox__meta">{o.meta}</span>}</>)}
                {o.value === val && <Icon name="check" size={16} className="ph-listbox__check" />}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Field>
  );
}

/* ================= Checkbox / Radio / Switch ================= */
export function Checkbox({ label, description, checked, defaultChecked, indeterminate, onChange, disabled, error, className, size, ...rest }) {
  const ref = useRef(null); const auto = useId(); const id = 'ck' + auto.replace(/:/g, '');
  useEffect(() => { if (ref.current) ref.current.indeterminate = !!indeterminate; }, [indeterminate]);
  return (
    <div className={cx('ph-check', size && `ph-check--${size}`, disabled && 'is-disabled', error && 'is-invalid', className)}>
      <span className="ph-check__box">
        <input ref={ref} id={id} type="checkbox" checked={checked} defaultChecked={defaultChecked} disabled={disabled}
          onChange={(e) => onChange && onChange(e.target.checked, e)} aria-invalid={error ? true : undefined}
          aria-describedby={description ? id + '-d' : undefined} aria-label={label ? undefined : rest['aria-label']} {...rest} />
        <Icon name={indeterminate ? 'minus' : 'check'} size={14} strokeWidth={3} className="ph-check__mark" />
      </span>
      {label && <label htmlFor={id} className="ph-check__label">{label}{description && <span id={id + '-d'} className="ph-check__desc">{description}</span>}</label>}
    </div>
  );
}

export function RadioGroup({ label, options = [], value, defaultValue, onChange, orientation = 'vertical', disabled, error, name, size, className }) {
  const [v, setV] = useControllable(value, defaultValue, onChange);
  const auto = useId(); const n = name || 'rg' + auto.replace(/:/g, '');
  return (
    <fieldset className={cx('ph-radio-group', `is-${orientation}`, size && `ph-check--${size}`, error && 'is-invalid', className)} disabled={disabled}>
      {label && <legend className="ph-field__label">{label}</legend>}
      <div className="ph-radio-group__items">
        {options.map((o) => (
          <label key={o.value} className={cx('ph-radio', (disabled || o.disabled) && 'is-disabled')}>
            <input type="radio" name={n} value={o.value} checked={v === o.value} disabled={o.disabled} onChange={() => setV(o.value)} />
            <span className="ph-radio__dot" aria-hidden="true" />
            <span className="ph-check__label">{o.label}{o.description && <span className="ph-check__desc">{o.description}</span>}</span>
          </label>
        ))}
      </div>
      {error && <p className="ph-field__error"><Icon name="circle-alert" size={14} />{error}</p>}
    </fieldset>
  );
}

export function Switch({ label, description, checked, defaultChecked = false, onChange, disabled, loading, size, className }) {
  const [on, setOn] = useControllable(checked, defaultChecked, onChange);
  const auto = useId(); const id = 'sw' + auto.replace(/:/g, '');
  return (
    <div className={cx('ph-switch', size && `ph-switch--${size}`, disabled && 'is-disabled', className)}>
      <button id={id} type="button" role="switch" aria-checked={on} disabled={disabled || loading} aria-busy={loading || undefined}
        aria-labelledby={id + '-l'} aria-describedby={description ? id + '-d' : undefined} className="ph-switch__track" onClick={() => setOn(!on)}>
        <span className="ph-switch__thumb">{loading ? <Spinner size={10} /> : on && <Icon name="check" size={10} strokeWidth={3.5} />}</span>
      </button>
      <span className="ph-check__label"><span id={id + '-l'} onClick={() => !disabled && setOn(!on)}>{label}</span>{description && <span id={id + '-d'} className="ph-check__desc">{description}</span>}</span>
    </div>
  );
}

/* ================= SegmentedControl ================= */
export function SegmentedControl({ label, options, value, defaultValue, onChange, size, tone, className }) {
  const [v, setV] = useControllable(value, defaultValue, onChange);
  const refs = useRef([]); const idx = Math.max(0, options.findIndex((o) => o.value === v));
  const thumb = useThumb(refs, idx, [options.length, size]);
  return (
    <div role="radiogroup" aria-label={label} className={cx('ph-seg', size && `ph-seg--${size}`, tone && `ph-seg--${tone}`, thumb.ready && 'has-thumb', className)}>
      <span className={cx('ph-seg__thumb', options[idx]?.tone && `is-tone-${options[idx].tone}`)} style={thumb.style} aria-hidden="true" />
      {options.map((o, i) => (
        <button key={o.value} ref={(el) => (refs.current[i] = el)} type="button" role="radio" aria-checked={o.value === v} tabIndex={i === idx ? 0 : -1}
          className={cx('ph-seg__opt', o.value === v && 'is-selected', o.tone && `is-tone-${o.tone}`)} onClick={() => setV(o.value)}
          onKeyDown={(e) => rovingKey(e, options.length, i, (j) => { setV(options[j].value); refs.current[j]?.focus(); })}>
          {o.icon && <Icon name={o.icon} size={16} />}{o.label}
        </button>
      ))}
    </div>
  );
}

/** Measures the selected option so an indicator can slide (morph) to it. */
export function useThumb(refs, idx, deps = []) {
  const [box, setBox] = useState(null);
  React.useLayoutEffect(() => {
    const measure = () => { const el = refs.current[idx]; if (el) setBox({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }); };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    const host = refs.current[idx]?.parentElement; if (ro && host) ro.observe(host);
    return () => ro && ro.disconnect();
  }, [idx, ...deps]);
  return { ready: !!box, style: box ? { transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h } : { opacity: 0 } };
}

/* ================= QuantityStepper ================= */
export function QuantityStepper({ label, value, defaultValue = 0, onChange, min = 0, max = 9999, step = 1, unit = 'pcs', size = 'md', hint, error, disabled, readOnly, className, labelHidden }) {
  const [v, setV] = useControllable(value, defaultValue, onChange);
  const [draft, setDraft] = useState(null);
  const auto = useId(); const id = 'qs' + auto.replace(/:/g, '');
  const clamp = (n) => Math.max(min, Math.min(max, n));
  const commitDraft = () => { if (draft === null) return; const n = parseInt(String(draft).replace(/[^\d-]/g, ''), 10); setV(isNaN(n) ? v : clamp(n)); setDraft(null); };
  return (
    <Field id={id} label={label} hint={hint} error={error} className={className} labelHidden={labelHidden}>
      <div className={cx('ph-stepper', `ph-stepper--${size}`, disabled && 'is-disabled', readOnly && 'is-readonly', error && 'is-invalid')}>
        <button type="button" className="ph-stepper__btn" aria-label={`Decrease ${label || ''}`} tabIndex={-1} disabled={disabled || readOnly || v <= min} onClick={() => setV(clamp(v - step))}><Icon name="minus" size={size === 'lg' ? 24 : 18} /></button>
        <input id={id} className="ph-stepper__input ph-num" role="spinbutton" inputMode="numeric" aria-valuenow={v} aria-valuemin={min} aria-valuemax={max}
          aria-valuetext={`${v} ${unit}`} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)}
          value={draft ?? v} disabled={disabled} readOnly={readOnly}
          onChange={(e) => setDraft(e.target.value)} onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') { e.preventDefault(); setV(clamp(v + step)); } else if (e.key === 'ArrowDown') { e.preventDefault(); setV(clamp(v - step)); }
            else if (e.key === 'PageUp') { e.preventDefault(); setV(clamp(v + step * 10)); } else if (e.key === 'PageDown') { e.preventDefault(); setV(clamp(v - step * 10)); }
            else if (e.key === 'Home') { e.preventDefault(); setV(min); } else if (e.key === 'End') { e.preventDefault(); setV(max); } else if (e.key === 'Enter') commitDraft();
          }} />
        {unit && <span className="ph-stepper__unit" aria-hidden="true">{unit}</span>}
        <button type="button" className="ph-stepper__btn" aria-label={`Increase ${label || ''}`} tabIndex={-1} disabled={disabled || readOnly || v >= max} onClick={() => setV(clamp(v + step))}><Icon name="plus" size={size === 'lg' ? 24 : 18} /></button>
      </div>
    </Field>
  );
}

/* ================= FileUpload ================= */
export function FileUpload({ label, hint = 'PDF, JPG or PNG up to 10 MB', accept, multiple = true, files = [], onFiles, onRemove, disabled, error, offline, className }) {
  const [drag, setDrag] = useState(false); const input = useRef(null);
  const auto = useId(); const id = 'fu' + auto.replace(/:/g, '');
  const take = (list) => onFiles && onFiles([...list]);
  return (
    <Field id={id} label={label} error={error} className={className}>
      <div className={cx('ph-drop', drag && 'is-drag', disabled && 'is-disabled', error && 'is-invalid')}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); !disabled && take(e.dataTransfer.files); }}>
        <Icon name="cloud-upload" size={28} className="ph-drop__icon" />
        <p className="ph-drop__title"><button type="button" className="ph-link" onClick={() => input.current?.click()} disabled={disabled} aria-describedby={id + '-hint'}>Choose files</button> or drag them here</p>
        <p id={id + '-hint'} className="ph-field__hint">{offline ? 'Offline: files are kept on this device and upload when you reconnect.' : hint}</p>
        <input ref={input} id={id} type="file" className="ph-sr" tabIndex={-1} accept={accept} multiple={multiple} onChange={(e) => take(e.target.files)} />
      </div>
      {files.length > 0 && (
        <ul className="ph-filelist" aria-label="Attached files">
          {files.map((f) => (
            <li key={f.name} className={cx('ph-filelist__item', f.status === 'error' && 'is-error')}>
              <Icon name="file-text" size={18} />
              <div className="ph-filelist__body">
                <div className="ph-filelist__row"><span className="ph-filelist__name">{f.name}</span><span className="ph-filelist__size ph-num">{f.size}</span></div>
                {f.status === 'uploading' && <ProgressBar value={f.progress} label={`Uploading ${f.name}`} size="sm" />}
                {f.status === 'queued' && <span className="ph-filelist__meta"><Icon name="cloud-off" size={14} /> Queued, uploads when online</span>}
                {f.status === 'error' && <span className="ph-filelist__meta ph-text-danger"><Icon name="circle-alert" size={14} /> {f.error}</span>}
                {f.status === 'done' && <span className="ph-filelist__meta ph-text-success"><Icon name="circle-check" size={14} /> Uploaded</span>}
              </div>
              <IconButton size="sm" icon={f.status === 'error' ? 'refresh-cw' : 'x'} label={f.status === 'error' ? `Retry ${f.name}` : `Remove ${f.name}`} onClick={() => onRemove && onRemove(f)} />
            </li>
          ))}
        </ul>
      )}
    </Field>
  );
}

export function ProgressBar({ value = 0, max = 100, label, tone = 'brand', size = 'md', showValue, marker }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cx('ph-progress', `ph-progress--${tone}`, `ph-progress--${size}`)}>
      <div className="ph-progress__track" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max}>
        <div className="ph-progress__fill" style={{ width: pct + '%' }} />
        {marker != null && <div className="ph-progress__marker" style={{ left: Math.min(100, (marker / max) * 100) + '%' }} />}
      </div>
      {showValue && <span className="ph-progress__value ph-num">{Math.round(pct)}%</span>}
    </div>
  );
}

/* ================= Badge / StatusPill ================= */
export function Badge({ tone = 'neutral', children, count, className }) {
  return <span className={cx('ph-badge', `ph-badge--${tone}`, count != null && 'ph-badge--count', className)}>{count != null ? (count > 99 ? '99+' : count) : children}</span>;
}

/** Every lifecycle state in Pidol's HQ maps to exactly one tone + icon + label. */
export const STATUS = {
  // Branch
  prospect: ['neutral', 'circle-help', 'Prospect'], signed: ['info', 'file-text', 'Signed'], 'pre-opening': ['warning', 'clock', 'Pre-opening'],
  open: ['success', 'store', 'Open'], suspended: ['danger', 'lock', 'Suspended'], closed: ['neutral', 'circle-x', 'Closed'],
  // Purchase order
  draft: ['neutral', 'pencil', 'Draft'], submitted: ['info', 'arrow-up', 'Submitted'], approved: ['success', 'circle-check', 'Approved'],
  rejected: ['danger', 'circle-x', 'Rejected'], delivered: ['info', 'truck', 'Delivered'], reconciled: ['success', 'list-checks', 'Reconciled'],
  // Bake batch
  planned: ['neutral', 'calendar', 'Planned'], proofing: ['proofing', 'wheat', 'Proofing'], baking: ['baking', 'flame', 'Baking'],
  ready: ['fresh', 'croissant', 'Ready'], 'sold-out': ['soldout', 'circle-check', 'Sold out'], 'day-old': ['dayold', 'history', 'Day-old'],
  // Freshness
  fresh: ['fresh', 'croissant', 'Fresh'], aging: ['aging', 'timer', 'Aging'], waste: ['waste', 'trash-2', 'Wastage'], 'bad-order': ['waste', 'package', 'Bad order'],
  // Finance / audit
  paid: ['success', 'circle-check', 'Paid'], due: ['warning', 'clock', 'Due'], overdue: ['danger', 'triangle-alert', 'Overdue'], partial: ['info', 'hand-coins', 'Partially paid'],
  passed: ['success', 'shield-check', 'Passed'], 'needs-action': ['warning', 'triangle-alert', 'Needs action'], failed: ['danger', 'circle-x', 'Failed'],
  // Sync
  synced: ['success', 'circle-check', 'Synced'], pending: ['warning', 'cloud-upload', 'Pending sync'], conflict: ['danger', 'git-compare-arrows', 'Conflict'],
};
export function StatusPill({ status, tone, icon, children, size = 'md', className }) {
  const s = STATUS[status] || [tone || 'neutral', icon, children || status];
  return (
    <span className={cx('ph-pill', `ph-pill--${tone || s[0]}`, `ph-pill--${size}`, className)}>
      {(icon || s[1]) && <Icon name={icon || s[1]} size={size === 'lg' ? 16 : 14} strokeWidth={2.25} />}
      <span>{children || s[2]}</span>
    </span>
  );
}

/* ================= Tabs ================= */
export function Tabs({ tabs, value, defaultValue, onChange, variant = 'line', label, size, className }) {
  const [v, setV] = useControllable(value, defaultValue ?? tabs[0]?.id, onChange);
  const refs = useRef([]); const auto = useId(); const base = 'tb' + auto.replace(/:/g, '');
  const idx = Math.max(0, tabs.findIndex((t) => t.id === v));
  const cur = tabs[idx];
  return (
    <div className={cx('ph-tabs', `ph-tabs--${variant}`, size && `ph-tabs--${size}`, className)}>
      <div role="tablist" aria-label={label} className="ph-tabs__list">
        {tabs.map((t, i) => (
          <button key={t.id} ref={(el) => (refs.current[i] = el)} role="tab" id={`${base}-t${i}`} aria-selected={t.id === v} aria-controls={`${base}-p${i}`}
            tabIndex={t.id === v ? 0 : -1} disabled={t.disabled} className={cx('ph-tabs__tab', t.id === v && 'is-selected')} onClick={() => setV(t.id)}
            onKeyDown={(e) => rovingKey(e, tabs.length, i, (j) => { refs.current[j]?.focus(); setV(tabs[j].id); })}>
            {t.icon && <Icon name={t.icon} size={16} />}{t.label}{t.count != null && <Badge count={t.count} tone={t.id === v ? 'brand' : 'neutral'} />}
          </button>
        ))}
      </div>
      {cur && cur.content !== undefined && <div role="tabpanel" id={`${base}-p${idx}`} aria-labelledby={`${base}-t${idx}`} tabIndex={0} className="ph-tabs__panel">{cur.content}</div>}
    </div>
  );
}

/* ================= Breadcrumbs ================= */
export function Breadcrumbs({ items, className }) {
  return (
    <nav aria-label="Breadcrumb" className={cx('ph-crumbs', className)}>
      <ol>
        {items.map((it, i) => (
          <li key={i}>
            {i < items.length - 1 ? <a href={it.href || '#'} className="ph-crumbs__link">{it.label}</a> : <span aria-current="page" className="ph-crumbs__current">{it.label}</span>}
            {i < items.length - 1 && <Icon name="chevron-right" size={14} className="ph-crumbs__sep" />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ================= Pagination ================= */
export function Pagination({ page, pageCount, total, pageSize = 25, onPageChange, pageSizes = [25, 50, 100], onPageSizeChange, itemLabel = 'rows', className }) {
  const from = (page - 1) * pageSize + 1, to = Math.min(total, page * pageSize);
  const pages = [];
  for (let p = 1; p <= pageCount; p++) if (p === 1 || p === pageCount || Math.abs(p - page) <= 1) pages.push(p); else if (pages[pages.length - 1] !== '…') pages.push('…');
  return (
    <nav aria-label="Pagination" className={cx('ph-pager', className)}>
      <span className="ph-pager__range ph-num">{format.num(from)}–{format.num(to)} of {format.num(total)} {itemLabel}</span>
      <div className="ph-pager__pages">
        <IconButton size="sm" icon="chevron-left" label="Previous page" disabled={page <= 1} onClick={() => onPageChange && onPageChange(page - 1)} />
        {pages.map((p, i) => p === '…' ? <span key={'e' + i} className="ph-pager__gap" aria-hidden="true">…</span> :
          <button key={p} type="button" className={cx('ph-pager__page ph-num', p === page && 'is-current')} aria-current={p === page ? 'page' : undefined}
            aria-label={`Page ${p}`} onClick={() => onPageChange && onPageChange(p)}>{p}</button>)}
        <IconButton size="sm" icon="chevron-right" label="Next page" disabled={page >= pageCount} onClick={() => onPageChange && onPageChange(page + 1)} />
      </div>
      {onPageSizeChange && <label className="ph-pager__size">Rows per page
        <select value={pageSize} onChange={(e) => onPageSizeChange(+e.target.value)}>{pageSizes.map((s) => <option key={s}>{s}</option>)}</select></label>}
    </nav>
  );
}

/* ================= Card ================= */
export function Card({ title, eyebrow, subtitle, actions, children, footer, className, padding, interactive, selected, as: Tag = 'section', onClick, headingLevel = 3, ...rest }) {
  const H = 'h' + headingLevel;
  return (
    <Tag className={cx('ph-card', interactive && 'is-interactive', selected && 'is-selected', padding === 'none' && 'ph-card--flush', className)} onClick={onClick} {...rest}>
      {(title || actions || eyebrow) && (
        <header className="ph-card__head">
          <div className="ph-card__titles">
            {eyebrow && <p className="ph-overline">{eyebrow}</p>}
            {title && <H className="ph-card__title">{title}</H>}
            {subtitle && <p className="ph-card__sub">{subtitle}</p>}
          </div>
          {actions && <div className="ph-card__actions">{actions}</div>}
        </header>
      )}
      {children && <div className="ph-card__body">{children}</div>}
      {footer && <footer className="ph-card__foot">{footer}</footer>}
    </Tag>
  );
}

/* ================= EmptyState ================= */
const EMPTY_ICON = { 'first-use': 'croissant', 'no-results': 'search', error: 'triangle-alert', offline: 'wifi-off', 'no-access': 'lock', done: 'circle-check' };
export function EmptyState({ kind = 'first-use', icon, title, description, action, secondaryAction, compact, className }) {
  return (
    <div className={cx('ph-empty', `ph-empty--${kind}`, compact && 'ph-empty--compact', className)} role={kind === 'error' ? 'alert' : undefined}>
      <span className="ph-empty__icon"><Icon name={icon || EMPTY_ICON[kind]} size={compact ? 24 : 32} strokeWidth={1.75} /></span>
      <h3 className="ph-empty__title">{title}</h3>
      {description && <p className="ph-empty__desc">{description}</p>}
      {(action || secondaryAction) && <div className="ph-empty__actions">{action}{secondaryAction}</div>}
    </div>
  );
}

export function Skeleton({ width = '100%', height = 14, radius, lines, className }) {
  if (lines) return <div className="ph-skel-lines" aria-hidden="true">{Array.from({ length: lines }, (_, i) => <span key={i} className="ph-skel" style={{ width: i === lines - 1 ? '60%' : '100%', height }} />)}</div>;
  return <span className={cx('ph-skel', className)} aria-hidden="true" style={{ width, height, borderRadius: radius }} />;
}

export function Avatar({ name, size = 32, tone = 'brand' }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]).join('').toUpperCase();
  return <span className={cx('ph-avatar', `ph-avatar--${tone}`)} style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">{initials}</span>;
}

export function Kbd({ children }) { return <kbd className="ph-kbd">{children}</kbd>; }
