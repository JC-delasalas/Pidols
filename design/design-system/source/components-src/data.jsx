import { cx, Icon, Spinner, format, useControllable, useOutside } from './util.jsx';
import { Button, IconButton, Checkbox, Badge, StatusPill, Skeleton, EmptyState, Avatar, ProgressBar } from './core.jsx';
import { Tooltip, Menu, Popover } from './overlay.jsx';
import { Sparkline } from './charts.jsx';
const { useState, useRef, useMemo, useId, useEffect, useLayoutEffect } = React;

/* ================= DataTable =================
 * columns: [{ key, header, width, minWidth, align:'left'|'right'|'center', pin:'left', sortable, editable, type:'text'|'number'|'money'|'pct'|'qty'|'status'|'date', render(row), total }]
 */
export function DataTable({ columns: cols, rows, getRowId = (r) => r.id, caption, selectable = true, selected: selProp, onSelectedChange, sort: sortProp, onSortChange,
  bulkActions = [], views, activeView, onViewChange, onExport, onEdit, loading, height, virtualize = 'auto', rowHeight, emptyState, totals, toolbar, density, offline, className, rowActions }) {
  const [sel, setSel] = useControllable(selProp, [], onSelectedChange);
  const [sort, setSort] = useControllable(sortProp, null, onSortChange);
  const [widths, setWidths] = useState(() => Object.fromEntries(cols.map((c) => [c.key, c.width || 160])));
  const [editing, setEditing] = useState(null); const [draft, setDraft] = useState('');
  const [hidden, setHidden] = useState([]);
  const scroller = useRef(null); const [scrollTop, setScrollTop] = useState(0); const [viewH, setViewH] = useState(height || 480);
  const columns = cols.filter((c) => !hidden.includes(c.key));
  const sorted = useMemo(() => {
    if (!sort) return rows; const c = cols.find((x) => x.key === sort.key); const get = c?.sortValue || ((r) => r[sort.key]);
    return [...rows].sort((a, b) => { const x = get(a), y = get(b); const r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'en-PH'); return sort.dir === 'asc' ? r : -r; });
  }, [rows, sort]);
  const rh = rowHeight || (density === 'compact' ? 32 : density === 'touch' ? 56 : 44);
  const virtual = virtualize === true || (virtualize === 'auto' && sorted.length > 200);
  useLayoutEffect(() => { if (scroller.current) setViewH(scroller.current.clientHeight); }, [height]);
  const start = virtual ? Math.max(0, Math.floor(scrollTop / rh) - 8) : 0;
  const end = virtual ? Math.min(sorted.length, Math.ceil((scrollTop + viewH) / rh) + 8) : sorted.length;
  const visible = sorted.slice(start, end);
  const ids = sorted.map(getRowId); const allSel = ids.length > 0 && ids.every((i) => sel.includes(i)); const someSel = sel.length > 0 && !allSel;
  const toggleSort = (c) => { if (!c.sortable) return; setSort(!sort || sort.key !== c.key ? { key: c.key, dir: c.type && c.type !== 'text' && c.type !== 'status' ? 'desc' : 'asc' } : sort.dir === 'asc' ? { key: c.key, dir: 'desc' } : sort.dir === 'desc' && sort.key === c.key ? null : { key: c.key, dir: 'asc' }); };
  let left = selectable ? 44 : 0; const pinOffset = {};
  columns.forEach((c) => { if (c.pin === 'left') { pinOffset[c.key] = left; left += widths[c.key]; } });
  const lastPin = [...columns].reverse().find((c) => c.pin === 'left')?.key;
  const fmtCell = (c, r) => {
    if (c.render) return c.render(r); const v = r[c.key];
    switch (c.type) { case 'money': return format.peso(v); case 'pct': return format.pct(v); case 'qty': return format.qty(v, c.unit); case 'number': return format.num(v);
      case 'date': return format.date(v); case 'status': return <StatusPill status={v} size="sm" />; default: return v; }
  };
  const startResize = (e, c) => {
    e.preventDefault(); e.stopPropagation(); const x0 = e.clientX, w0 = widths[c.key];
    const mv = (ev) => setWidths((w) => ({ ...w, [c.key]: Math.max(c.minWidth || 72, w0 + ev.clientX - x0) }));
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  };
  const commit = (r, c) => { onEdit && onEdit(getRowId(r), c.key, c.type && c.type !== 'text' ? Number(draft) : draft); setEditing(null); };
  const align = (c) => c.align || (['money', 'pct', 'qty', 'number'].includes(c.type) ? 'right' : 'left');
  const colStyle = (c) => ({ width: widths[c.key], minWidth: widths[c.key], maxWidth: widths[c.key], left: c.pin === 'left' ? pinOffset[c.key] : undefined });
  return (
    <div className={cx('ph-table-wrap', className)} data-density={density}>
      {(toolbar || views || onExport || sel.length > 0) && (
        <div className="ph-table__bar">
          {sel.length > 0 ? (
            <div className="ph-table__bulk" role="region" aria-label="Bulk actions">
              <span className="ph-table__count ph-num" aria-live="polite"><b>{sel.length}</b> selected</span>
              {bulkActions.map((a) => a.allowed === false ?
                <Tooltip key={a.label} content={a.reason}><Button size="sm" variant="secondary" icon="lock" aria-disabled="true" onClick={(e) => e.preventDefault()} className="is-locked">{a.label}</Button></Tooltip>
                : <Button key={a.label} size="sm" variant={a.tone === 'danger' ? 'danger' : 'secondary'} icon={a.icon} onClick={() => a.onClick(sel)}>{a.label}</Button>)}
              <Button size="sm" variant="ghost" onClick={() => setSel([])}>Clear</Button>
            </div>
          ) : (
            <>
              {views && <Menu label="Saved views" trigger={<Button variant="ghost" size="sm" icon="bookmark" iconRight="chevron-down">{activeView || 'All rows'}</Button>}
                items={[...views.map((v) => ({ label: v, icon: v === activeView ? 'check' : undefined, onSelect: () => onViewChange && onViewChange(v) })), { separator: true }, { label: 'Save current view…', icon: 'plus' }]} />}
              <div className="ph-table__spacer">{toolbar}</div>
              <Popover title="Columns" width={240} align="end" trigger={<Button variant="ghost" size="sm" icon="columns-3">Columns</Button>}>
                <div className="ph-stack-sm">{cols.map((c) => <Checkbox key={c.key} label={c.header} checked={!hidden.includes(c.key)} disabled={c.pin === 'left'}
                  onChange={(on) => setHidden((h) => on ? h.filter((k) => k !== c.key) : [...h, c.key])} />)}</div>
              </Popover>
              {onExport && <Menu label="Export" trigger={<Button variant="secondary" size="sm" icon="download">Export</Button>}
                items={[{ label: 'CSV (all rows)', icon: 'file-text', onSelect: () => onExport('csv') }, { label: 'Excel (.xlsx)', icon: 'file-text', onSelect: () => onExport('xlsx') }, { label: 'PDF (print layout)', icon: 'printer', onSelect: () => onExport('pdf') }]} />}
            </>
          )}
        </div>
      )}
      <div ref={scroller} className="ph-table-scroll" style={{ maxHeight: height }} onScroll={(e) => virtual && setScrollTop(e.currentTarget.scrollTop)} tabIndex={0} role="region" aria-label={caption}>
        <table className="ph-table" aria-rowcount={sorted.length + 1} aria-busy={loading || undefined}>
          {caption && <caption className="ph-sr">{caption}</caption>}
          <thead>
            <tr>
              {selectable && <th className="ph-table__sel is-pinned" style={{ left: 0 }} scope="col"><Checkbox aria-label="Select all rows" checked={allSel} indeterminate={someSel} onChange={(on) => setSel(on ? ids : [])} /></th>}
              {columns.map((c) => (
                <th key={c.key} scope="col" style={colStyle(c)} aria-sort={sort?.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : c.sortable ? 'none' : undefined}
                  className={cx(`is-${align(c)}`, c.pin === 'left' && 'is-pinned', c.key === lastPin && 'is-pin-edge')}>
                  {c.sortable ? <button type="button" className="ph-table__sort" onClick={() => toggleSort(c)}>{c.header}
                    <Icon name={sort?.key === c.key ? (sort.dir === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrow-up-down'} size={14} className={cx('ph-table__sorticon', sort?.key === c.key && 'is-active')} /></button>
                    : <span className="ph-table__th">{c.header}</span>}
                  {c.pin === 'left' && <Icon name="pin" size={12} className="ph-table__pinicon" label="Pinned column" />}
                  <span role="separator" aria-orientation="vertical" aria-label={`Resize ${c.header}`} tabIndex={0} aria-valuenow={widths[c.key]} className="ph-table__resize"
                    onPointerDown={(e) => startResize(e, c)} onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setWidths((w) => ({ ...w, [c.key]: Math.max(72, w[c.key] + (e.key === 'ArrowRight' ? 16 : -16)) })); } }} />
                </th>
              ))}
              {rowActions && <th className="ph-table__actions" scope="col"><span className="ph-sr">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {loading ? Array.from({ length: 6 }, (_, i) => <tr key={i} className="is-skeleton">{selectable && <td className="ph-table__sel" />}{columns.map((c) => <td key={c.key} style={colStyle(c)}><Skeleton width={c.type === 'text' || !c.type ? '70%' : '50%'} /></td>)}{rowActions && <td />}</tr>)
              : sorted.length === 0 ? <tr><td colSpan={columns.length + 2}>{emptyState || <EmptyState kind="no-results" compact title="No rows match these filters" description="Clear a filter or widen the date range." />}</td></tr>
                : (<>
                  {virtual && start > 0 && <tr aria-hidden="true" style={{ height: start * rh }} />}
                  {visible.map((r, vi) => {
                    const id = getRowId(r); const isSel = sel.includes(id);
                    return (
                      <tr key={id} aria-rowindex={start + vi + 2} aria-selected={selectable ? isSel : undefined} className={cx(isSel && 'is-selected', r._pending && 'is-pending', r._conflict && 'is-conflict')} style={{ height: rh }}>
                        {selectable && <td className="ph-table__sel is-pinned" style={{ left: 0 }}><Checkbox aria-label={`Select ${r[columns[0].key]}`} checked={isSel} onChange={(on) => setSel(on ? [...sel, id] : sel.filter((x) => x !== id))} /></td>}
                        {columns.map((c) => {
                          const isEdit = editing && editing.id === id && editing.key === c.key;
                          const editable = !!c.editable && (typeof c.editable === 'function' ? c.editable(r) : true);
                          return (
                            <td key={c.key} style={colStyle(c)} className={cx(`is-${align(c)}`, c.pin === 'left' && 'is-pinned', c.key === lastPin && 'is-pin-edge', ['money', 'pct', 'qty', 'number'].includes(c.type) && 'ph-num', editable && 'is-editable', isEdit && 'is-editing')}
                              onDoubleClick={() => { if (editable) { setEditing({ id, key: c.key }); setDraft(r[c.key]); } }}>
                              {isEdit ? <input className="ph-table__edit ph-num" autoFocus value={draft} aria-label={`Edit ${c.header}`} inputMode={c.type && c.type !== 'text' ? 'decimal' : undefined}
                                onChange={(e) => setDraft(e.target.value)} onBlur={() => commit(r, c)} onKeyDown={(e) => { if (e.key === 'Enter') commit(r, c); if (e.key === 'Escape') setEditing(null); }} />
                                : editable ? <button type="button" className="ph-table__cellbtn" aria-label={`${c.header}: ${typeof fmtCell(c, r) === 'string' ? fmtCell(c, r) : r[c.key]}. Press Enter to edit`}
                                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); setEditing({ id, key: c.key }); setDraft(r[c.key]); } }}>{fmtCell(c, r)}<Icon name="pencil" size={12} className="ph-table__editicon" /></button>
                                  : fmtCell(c, r)}
                            </td>
                          );
                        })}
                        {rowActions && <td className="ph-table__actions">{rowActions(r)}</td>}
                      </tr>
                    );
                  })}
                  {virtual && end < sorted.length && <tr aria-hidden="true" style={{ height: (sorted.length - end) * rh }} />}
                </>)}
          </tbody>
          {totals && !loading && sorted.length > 0 && (
            <tfoot><tr>
              {selectable && <td className="ph-table__sel is-pinned" style={{ left: 0 }} />}
              {columns.map((c, i) => <td key={c.key} style={colStyle(c)} className={cx(`is-${align(c)}`, c.pin === 'left' && 'is-pinned', c.key === lastPin && 'is-pin-edge', 'ph-num')}>{i === 0 ? 'Total' : totals[c.key] != null ? fmtCell(c, { [c.key]: totals[c.key] }) : ''}</td>)}
              {rowActions && <td />}
            </tr></tfoot>
          )}
        </table>
      </div>
      {virtual && <p className="ph-table__virtual ph-num"><Icon name="list-checks" size={14} /> {format.num(sorted.length)} rows · virtualized ({end - start} in the DOM)</p>}
    </div>
  );
}

/* ================= KpiTile ================= */
export function KpiTile({ label, value, delta, deltaFormat = format.delta, deltaLabel = 'vs last year', goodWhen = 'up', target, targetLabel, spark, sparkCompare, loading, info, onClick, size = 'md', footnote, state }) {
  const dir = delta == null ? null : delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
  const good = dir === 'flat' ? null : (dir === goodWhen);
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className={cx('ph-kpi', `ph-kpi--${size}`, onClick && 'is-interactive', state && `is-${state}`)} onClick={onClick} type={onClick ? 'button' : undefined} aria-busy={loading || undefined}>
      <div className="ph-kpi__head">
        <p className="ph-overline">{label}</p>
        {info && <Tooltip content={info}><span tabIndex={0} className="ph-kpi__info" aria-label={`About ${label}`}><Icon name="info" size={14} /></span></Tooltip>}
        {state === 'stale' && <span className="ph-kpi__stale"><Icon name="cloud-off" size={12} />cached</span>}
      </div>
      {loading ? <><Skeleton width="60%" height={28} /><Skeleton width="40%" height={12} /></> : (
        <>
          <div className="ph-kpi__row">
            <p className="ph-kpi__value ph-num">{value}</p>
            {spark && <Sparkline data={spark} compare={sparkCompare} width={size === 'sm' ? 64 : 96} height={size === 'sm' ? 24 : 32} label={`${label} trend`} />}
          </div>
          {delta != null && (
            <p className={cx('ph-kpi__delta', good === true && 'is-good', good === false && 'is-bad')}>
              <Icon name={dir === 'up' ? 'trending-up' : dir === 'down' ? 'trending-down' : 'minus'} size={14} strokeWidth={2.5} />
              <span className="ph-num">{deltaFormat(delta)}</span>
              <span className="ph-kpi__dlabel">{deltaLabel}</span>
              <span className="ph-sr">{good === true ? '(favourable)' : good === false ? '(unfavourable)' : ''}</span>
            </p>
          )}
          {target != null && <div className="ph-kpi__target"><ProgressBar value={Math.min(target, 1.5) * 100} max={150} marker={100} size="sm" tone={target >= 1 ? 'success' : target >= 0.9 ? 'warning' : 'danger'} label={`${format.pct(target, 0)} of target`} /><span className="ph-num">{targetLabel || `${format.pct(target, 0)} of target`}</span></div>}
          {footnote && <p className="ph-kpi__foot">{footnote}</p>}
        </>
      )}
    </Tag>
  );
}

/* ================= FilterBar ================= */
export function FilterChip({ label, options, value = [], onChange, single }) {
  const sel = options.filter((o) => value.includes(o.value));
  const summary = sel.length === 0 ? 'All' : sel.length === 1 ? sel[0].label : `${sel.length} selected`;
  return (
    <Popover title={label} width={260} trigger={<button type="button" className={cx('ph-chip', sel.length > 0 && 'is-active')}>{label}: <b>{summary}</b><Icon name="chevron-down" size={14} /></button>}>
      <div className="ph-stack-sm" role="group" aria-label={label}>
        {options.map((o) => <Checkbox key={o.value} label={<>{o.label}{o.count != null && <span className="ph-chip__count ph-num">{o.count}</span>}</>} checked={value.includes(o.value)}
          onChange={(on) => onChange(single ? (on ? [o.value] : []) : on ? [...value, o.value] : value.filter((v) => v !== o.value))} />)}
      </div>
    </Popover>
  );
}
export function FilterBar({ search, onSearch, searchPlaceholder = 'Search', children, activeCount = 0, onClear, resultLabel, actions, className }) {
  return (
    <div className={cx('ph-filterbar', className)} role="search">
      {onSearch && <div className="ph-input ph-filterbar__search"><Icon name="search" size={16} className="ph-input__icon" /><input className="ph-input__control" aria-label={searchPlaceholder} placeholder={searchPlaceholder} value={search} onChange={(e) => onSearch(e.target.value)} />{search && <IconButton size="sm" icon="x" label="Clear search" onClick={() => onSearch('')} />}</div>}
      <div className="ph-filterbar__chips">{children}</div>
      {activeCount > 0 && <Button variant="ghost" size="sm" onClick={onClear}>Clear {activeCount} filter{activeCount > 1 ? 's' : ''}</Button>}
      <span className="ph-filterbar__spacer" />
      {resultLabel && <span className="ph-filterbar__count ph-num" aria-live="polite">{resultLabel}</span>}
      {actions}
    </div>
  );
}

/* ================= ScopeSwitcher (HQ › Region › Area › Franchisee › Branch) ================= */
const LEVELS = ['HQ', 'Region', 'Area', 'Franchisee', 'Branch'];
export function ScopeSwitcher({ path, options = {}, onChange, lockedUntil = 0, compact }) {
  // path: [{level, id, label}] ; options: {Region:[{id,label,meta}], ...} for the next level; lockedUntil: index above which the user cannot go (role scope)
  return (
    <nav aria-label="Data scope" className={cx('ph-scope', compact && 'ph-scope--compact')}>
      <ol>
        {path.map((p, i) => {
          const locked = i < lockedUntil; const next = LEVELS[i + 1]; const opts = options[LEVELS[i]];
          return (
            <li key={p.level}>
              {i > 0 && <Icon name="chevron-right" size={14} className="ph-scope__sep" />}
              {opts && !locked ? (
                <Menu label={`Choose ${p.level}`} align="start" trigger={<button type="button" className={cx('ph-scope__btn', i === path.length - 1 && 'is-current')} aria-label={`${p.level}: ${p.label}. Change ${p.level.toLowerCase()}`}>
                  <span className="ph-scope__level">{p.level}</span><span className="ph-scope__label">{p.label}</span><Icon name="chevrons-up-down" size={14} /></button>}
                  items={opts.map((o) => ({ label: o.label, hint: o.meta, icon: o.id === p.id ? 'check' : undefined, onSelect: () => onChange && onChange(i, o) }))} />
              ) : (
                <span className={cx('ph-scope__btn is-static', locked && 'is-locked', i === path.length - 1 && 'is-current')} title={locked ? 'Outside your access scope' : undefined}>
                  <span className="ph-scope__level">{p.level}</span><span className="ph-scope__label">{p.label}</span>{locked && <Icon name="lock" size={12} label="Locked to your scope" />}
                </span>
              )}
            </li>
          );
        })}
        {path.length < LEVELS.length && options[LEVELS[path.length]] && (
          <li><Icon name="chevron-right" size={14} className="ph-scope__sep" />
            <Menu label={`Drill into ${LEVELS[path.length]}`} align="start" trigger={<button type="button" className="ph-scope__btn is-add"><Icon name="plus" size={14} />{LEVELS[path.length]}</button>}
              items={options[LEVELS[path.length]].map((o) => ({ label: o.label, hint: o.meta, onSelect: () => onChange && onChange(path.length, o) }))} /></li>
        )}
      </ol>
    </nav>
  );
}

/* ================= ApprovalTimeline ================= */
const STEP_ICON = { done: 'circle-check', current: 'clock', pending: 'circle-help', rejected: 'circle-x', skipped: 'minus', returned: 'refresh-cw' };
export function ApprovalTimeline({ steps, label = 'Approval steps', orientation = 'vertical' }) {
  return (
    <ol className={cx('ph-timeline', `ph-timeline--${orientation}`)} aria-label={label}>
      {steps.map((s, i) => (
        <li key={i} className={cx('ph-timeline__step', `is-${s.status}`)} aria-current={s.status === 'current' ? 'step' : undefined}>
          <span className="ph-timeline__dot"><Icon name={STEP_ICON[s.status]} size={16} strokeWidth={2.25} /></span>
          <div className="ph-timeline__body">
            <p className="ph-timeline__title">{s.label}<span className="ph-sr"> — {s.status}</span></p>
            {(s.actor || s.time || s.sla) && <p className="ph-timeline__meta">{[s.actor, s.role, s.time && <time key="t">{s.time}</time>].filter(Boolean).reduce((a, x, k) => a.length ? [...a, ' · ', x] : [x], [])}{s.sla && <span className={cx('ph-timeline__sla', s.slaBreached && 'is-breached')}>{(s.actor || s.time) ? ' · ' : ''}{s.sla}</span>}</p>}
            {s.note && <p className="ph-timeline__note">{s.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ================= AuditLog ================= */
const SRC_ICON = { web: 'layout-dashboard', tablet: 'store', mobile: 'map-pin', sync: 'refresh-cw', system: 'settings' };
export function AuditLog({ entries, label = 'Audit log', dense }) {
  return (
    <ol className={cx('ph-audit', dense && 'ph-audit--dense')} aria-label={label}>
      {entries.map((e, i) => (
        <li key={i} className="ph-audit__item">
          <Avatar name={e.actor} size={28} tone={e.source === 'system' ? 'neutral' : 'brand'} />
          <div className="ph-audit__body">
            <p className="ph-audit__line"><b>{e.actor}</b> <span className="ph-audit__role">{e.role}</span> {e.action} <span className="ph-mono">{e.entity}</span></p>
            {e.diff && <dl className="ph-audit__diff">{e.diff.map((d) => <div key={d.field}><dt>{d.field}</dt><dd><del className="ph-num">{d.from}</del><Icon name="chevron-right" size={12} /><ins className="ph-num">{d.to}</ins></dd></div>)}</dl>}
            {e.reason && <p className="ph-audit__reason">“{e.reason}”</p>}
          </div>
          <div className="ph-audit__meta"><time className="ph-num">{e.time}</time><span className="ph-audit__src"><Icon name={SRC_ICON[e.source] || 'layout-dashboard'} size={12} />{e.source}{e.syncedLate && ' · synced late'}</span></div>
        </li>
      ))}
    </ol>
  );
}

/* ================= Permission-aware actions ================= */
/** mode: 'disable' (default; shows lock + reason), 'hide' (removes from DOM), 'readonly' (renders children with readOnly) */
export function Can({ allowed, reason = 'Your role cannot do this.', mode = 'disable', children, request }) {
  if (allowed) return children;
  if (mode === 'hide') return null;
  const el = React.Children.only(children);
  return (
    <Tooltip content={<>{reason}{request && <><br /><b>{request}</b></>}</>}>
      {React.cloneElement(el, { 'aria-disabled': true, disabled: undefined, onClick: (e) => e.preventDefault(), icon: 'lock', className: cx(el.props.className, 'is-locked') })}
    </Tooltip>
  );
}

/* ================= SyncIndicator ================= */
const SYNC = {
  online: ['success', 'circle-check', 'All changes saved'], syncing: ['info', 'refresh-cw', 'Syncing'], offline: ['warning', 'wifi-off', 'Offline'],
  conflict: ['danger', 'git-compare-arrows', 'Sync conflict'], error: ['danger', 'cloud-off', 'Sync failed'],
};
export function SyncIndicator({ state = 'online', pending = 0, lastSynced, onRetry, onResolve, compact }) {
  const [tone, icon, label] = SYNC[state];
  const detail = state === 'offline' ? `${pending} change${pending === 1 ? '' : 's'} saved on this tablet` : state === 'syncing' ? `${pending} left` : state === 'conflict' ? `${pending} need review` : lastSynced ? `Last synced ${lastSynced}` : '';
  return (
    <div className={cx('ph-sync', `ph-sync--${tone}`, compact && 'ph-sync--compact')} role="status" aria-live="polite">
      <Icon name={icon} size={16} className={state === 'syncing' ? 'ph-spin' : undefined} />
      <span className="ph-sync__label">{label}</span>
      {!compact && detail && <span className="ph-sync__detail ph-num">{detail}</span>}
      {state === 'error' && onRetry && <button type="button" className="ph-sync__act" onClick={onRetry}>Retry</button>}
      {state === 'conflict' && onResolve && <button type="button" className="ph-sync__act" onClick={onResolve}>Review</button>}
    </div>
  );
}
