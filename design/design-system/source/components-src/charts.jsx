import { cx, Icon, format } from './util.jsx';
const { useState, useRef, useEffect, useId, useLayoutEffect } = React;

function useWidth(ref, fallback = 640) {
  const [w, setW] = useState(fallback);
  useLayoutEffect(() => {
    if (!ref.current) return; const el = ref.current; setW(el.clientWidth || fallback);
    const ro = new ResizeObserver(() => setW(el.clientWidth || fallback)); ro.observe(el); return () => ro.disconnect();
  }, []);
  return w;
}
const niceMax = (v) => { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; };
const ticks = (max, n = 4) => Array.from({ length: n + 1 }, (_, i) => (max / n) * i);
const niceStep = (range, n) => { const raw = range / n; const p = Math.pow(10, Math.floor(Math.log10(raw))); const m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; };
/** Nice [min, max, ticks] for a line chart; bars always start at zero, lines may not. */
function domain(vals, { zero = false, n = 4 } = {}) {
  const v = vals.filter((x) => x != null); let lo = zero ? 0 : Math.min(...v), hi = Math.max(...v);
  if (!zero) { const pad = (hi - lo) * 0.15 || hi * 0.1; lo = Math.max(0, lo - pad); }
  const step = niceStep(hi - lo || 1, n); lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  const t = []; for (let x = lo; x <= hi + step / 2; x += step) t.push(+x.toFixed(6));
  return [lo, hi, t];
}
const seriesVar = (s) => s.role === 'comparison' ? 'var(--viz-comparison)' : s.role === 'target' ? 'var(--viz-target)' : `var(--viz-${s.slot || 1})`;

/* ================= Sparkline ================= */
export function Sparkline({ data, compare, width = 96, height = 32, label, slot = 1 }) {
  const all = [...data, ...(compare || [])]; const max = Math.max(...all), min = Math.min(...all); const r = max - min || 1;
  const pt = (arr) => arr.map((v, i) => `${(i / (arr.length - 1)) * (width - 4) + 2},${height - 3 - ((v - min) / r) * (height - 6)}`).join(' ');
  const last = data[data.length - 1];
  return (
    <svg className="ph-spark" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${label}: ${data.length} points, latest ${format.num(last)}`}>
      {compare && <polyline points={pt(compare)} fill="none" stroke="var(--viz-comparison)" strokeWidth="1.5" strokeDasharray="2 2" />}
      <polyline points={pt(data)} fill="none" stroke={`var(--viz-${slot})`} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={width - 2} cy={height - 3 - ((last - min) / r) * (height - 6)} r="2.5" fill={`var(--viz-${slot})`} />
    </svg>
  );
}

/* ================= ChartFrame: title, legend, table toggle ================= */
export function ChartFrame({ title, subtitle, legend = [], table, children, actions, note }) {
  const [asTable, setAsTable] = useState(false); const auto = useId(); const id = 'cf' + auto.replace(/:/g, '');
  return (
    <figure className="ph-chart" aria-labelledby={id}>
      <header className="ph-chart__head">
        <div><figcaption id={id} className="ph-chart__title">{title}</figcaption>{subtitle && <p className="ph-chart__sub">{subtitle}</p>}</div>
        <div className="ph-chart__tools">
          {actions}
          {table && <button type="button" className="ph-chart__toggle" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}><Icon name={asTable ? 'trending-up' : 'list-checks'} size={14} />{asTable ? 'Chart' : 'Table'}</button>}
        </div>
      </header>
      {legend.length > 1 && !asTable && (
        <ul className="ph-legend" aria-label="Legend">
          {legend.map((l) => <li key={l.name}><span className={cx('ph-legend__swatch', l.kind && `is-${l.kind}`)} style={{ '--c': l.color }} aria-hidden="true" />{l.name}</li>)}
        </ul>
      )}
      {asTable ? <div className="ph-chart__table">{table}</div> : children}
      {note && <p className="ph-chart__note">{note}</p>}
    </figure>
  );
}
function ChartTable({ head, rows }) {
  return <table className="ph-table ph-table--plain"><thead><tr>{head.map((h, i) => <th key={i} scope="col" className={i ? 'is-right' : ''}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => j ? <td key={j} className="is-right ph-num">{c}</td> : <th key={j} scope="row">{c}</th>)}</tr>)}</tbody></table>;
}

/* ================= LineChart ================= */
export function LineChart({ title, subtitle, labels, series, yFormat = (v) => format.num(v), height = 240, target, note, area, zeroBased = false }) {
  const ref = useRef(null); const W = useWidth(ref); const [hover, setHover] = useState(null);
  const pad = { l: 52, r: 16, t: 12, b: 28 }; const iw = W - pad.l - pad.r, ih = height - pad.t - pad.b;
  const [min, max, yt] = domain([...series.flatMap((s) => s.data), ...(target != null ? [target] : [])], { zero: !!zeroBased });
  const x = (i) => pad.l + (labels.length === 1 ? iw / 2 : (i / (labels.length - 1)) * iw); const y = (v) => pad.t + ih - ((v - min) / (max - min)) * ih;
  const path = (d) => d.map((v, i) => (v == null ? '' : `${i && d[i - 1] != null ? 'L' : 'M'}${x(i)},${y(v)}`)).join('');
  const ordered = [...series].sort((a, b) => (a.role === 'comparison' ? -1 : 0) - (b.role === 'comparison' ? -1 : 0));
  const step = Math.ceil(labels.length / Math.max(2, Math.floor(iw / 56)));
  const legend = series.map((s) => ({ name: s.name, color: seriesVar(s), kind: s.role === 'comparison' ? 'dashed' : 'line' })).concat(target ? [{ name: 'Target', color: 'var(--viz-target)', kind: 'dashed' }] : []);
  return (
    <ChartFrame title={title} subtitle={subtitle} legend={legend} note={note}
      table={<ChartTable head={['', ...series.map((s) => s.name)]} rows={labels.map((l, i) => [l, ...series.map((s) => yFormat(s.data[i]))])} />}>
      <div ref={ref} className="ph-chart__plot" onMouseLeave={() => setHover(null)}>
        <svg width={W} height={height} role="img" aria-label={`${title}. ${series.map((s) => `${s.name} latest ${yFormat(s.data[s.data.length - 1])}`).join('; ')}`}
          onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.round(((e.clientX - r.left - pad.l) / iw) * (labels.length - 1)); setHover(Math.max(0, Math.min(labels.length - 1, i))); }}>
          {yt.map((t) => <g key={t}><line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="ph-chart__grid" /><text x={pad.l - 8} y={y(t)} className="ph-chart__ytick" dy="0.32em">{yFormat(t)}</text></g>)}
          <line x1={pad.l} x2={W - pad.r} y1={y(min)} y2={y(min)} className="ph-chart__axis" />
          {labels.map((l, i) => i % step === 0 && <text key={i} x={x(i)} y={height - 8} className="ph-chart__xtick">{l}</text>)}
          {target != null && <line x1={pad.l} x2={W - pad.r} y1={y(target)} y2={y(target)} className="ph-chart__target" />}
          {area && min === 0 && ordered.filter((s) => !s.role).slice(0, 1).map((s) => { const last = s.data.reduce((a, v, i) => v != null ? i : a, 0); return <path key="a" d={`${path(s.data.slice(0, last + 1))}L${x(last)},${y(0)}L${x(0)},${y(0)}Z`} fill={seriesVar(s)} opacity="0.12" />; })}
          {ordered.map((s) => <path key={s.id} d={path(s.data)} fill="none" stroke={seriesVar(s)} strokeWidth="2" strokeDasharray={s.role === 'comparison' ? '4 3' : undefined} strokeLinejoin="round" strokeLinecap="round" />)}
          {hover != null && <g><line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} className="ph-chart__cross" />
            {series.map((s) => s.data[hover] != null && <circle key={s.id} cx={x(hover)} cy={y(s.data[hover])} r="4.5" fill={seriesVar(s)} stroke="var(--surface)" strokeWidth="2" />)}</g>}
        </svg>
        {hover != null && <div className="ph-chart__tip" style={{ left: Math.min(x(hover) + 12, W - 180), top: 8 }}>
          <p className="ph-chart__tiptitle">{labels[hover]}</p>
          {series.map((s) => <p key={s.id}><span className="ph-legend__swatch" style={{ '--c': seriesVar(s) }} />{s.name}<b className="ph-num">{yFormat(s.data[hover])}</b></p>)}
          {target != null && <p><span className="ph-legend__swatch is-dashed" style={{ '--c': 'var(--viz-target)' }} />Target<b className="ph-num">{yFormat(target)}</b></p>}
        </div>}
      </div>
    </ChartFrame>
  );
}

/* ================= BarChart (horizontal ranking, with target + last-year ticks) ================= */
export function BarChart({ title, subtitle, data, valueFormat = (v) => format.num(v), showTarget, showCompare, highlight, note, sort = true, slot = 1, maxRows }) {
  const rows = (sort ? [...data].sort((a, b) => b.value - a.value) : data).slice(0, maxRows || data.length);
  const max = niceMax(Math.max(...rows.map((r) => Math.max(r.value, r.target || 0, r.compare || 0))) * 1.02);
  const [hover, setHover] = useState(null);
  const legend = [{ name: 'This period', color: `var(--viz-${slot})`, kind: 'bar' }].concat(showCompare ? [{ name: 'Last year', color: 'var(--viz-comparison)', kind: 'tick' }] : []).concat(showTarget ? [{ name: 'Target', color: 'var(--viz-target)', kind: 'tick' }] : []);
  return (
    <ChartFrame title={title} subtitle={subtitle} legend={legend} note={note}
      table={<ChartTable head={['', 'Value', ...(showTarget ? ['Target'] : []), ...(showCompare ? ['Last year'] : [])]} rows={rows.map((r) => [r.label, valueFormat(r.value), ...(showTarget ? [valueFormat(r.target)] : []), ...(showCompare ? [valueFormat(r.compare)] : [])])} />}>
      <ul className="ph-bars" role="list">
        {rows.map((r, i) => {
          const below = showTarget && r.target && r.value < r.target;
          return (
            <li key={r.label} className={cx('ph-bars__row', highlight === r.label && 'is-highlight', hover === i && 'is-hover')} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} tabIndex={0}
              aria-label={`${r.label}: ${valueFormat(r.value)}${showTarget && r.target ? `, target ${valueFormat(r.target)}` : ''}${showCompare && r.compare ? `, last year ${valueFormat(r.compare)}` : ''}`}>
              <span className="ph-bars__label">{r.label}{r.meta && <span className="ph-bars__meta">{r.meta}</span>}</span>
              <span className="ph-bars__track" aria-hidden="true">
                <span className="ph-bars__fill" style={{ width: (r.value / max) * 100 + '%', background: `var(--viz-${slot})` }} />
                {showCompare && r.compare != null && <span className="ph-bars__tick is-compare" style={{ left: (r.compare / max) * 100 + '%' }} />}
                {showTarget && r.target != null && <span className="ph-bars__tick is-target" style={{ left: (r.target / max) * 100 + '%' }} />}
              </span>
              <span className={cx('ph-bars__value ph-num', below && 'is-below')}>{valueFormat(r.value)}{below && <Icon name="triangle-alert" size={12} label="Below target" />}</span>
            </li>
          );
        })}
      </ul>
    </ChartFrame>
  );
}

/* ================= SalesVsBakeChart: aligned small multiples, one shared hour axis (never dual-axis) ================= */
export function SalesVsBakeChart({ title = 'Hourly sales vs bake schedule', subtitle, hours, sales, salesLY, shelf, batches, product = 'Pandesal', unit = 'pcs', now }) {
  const ref = useRef(null); const W = useWidth(ref); const [hover, setHover] = useState(null);
  const pad = { l: 52, r: 16 }; const iw = W - pad.l - pad.r; const H1 = 150, H2 = 84, gap = 26, top = 10;
  const n = hours.length; const bw = iw / n; const x = (i) => pad.l + i * bw + bw / 2;
  const [, max1, t1] = domain([...sales, ...(salesLY || []), ...(shelf || [])], { zero: true, n: 3 }); const y1 = (v) => top + H1 - (v / max1) * H1;
  const [, max2, t2] = domain(batches.map((b) => b.qty), { zero: true, n: 2 }); const y2base = top + H1 + gap + H2; const y2 = (v) => y2base - (v / max2) * H2;
  const line = (d) => d.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y1(v)}`).join('');
  const out = shelf ? shelf.map((v, i) => v === 0 ? i : null).filter((v) => v != null) : [];
  const hLabel = (h) => (h % 12 || 12) + (h < 12 ? 'a' : 'p');
  const legend = [{ name: `${product} sold`, color: 'var(--viz-1)', kind: 'line' }, ...(salesLY ? [{ name: 'Same day last year', color: 'var(--viz-comparison)', kind: 'dashed' }] : []), ...(shelf ? [{ name: 'On the shelf', color: 'var(--viz-2)', kind: 'line' }] : []), { name: 'Batch ready (out of oven)', color: 'var(--viz-5)', kind: 'bar' }, ...(out.length ? [{ name: 'Stock-out hour', color: 'var(--danger-bg)', kind: 'band' }] : [])];
  const totalH = y2base + 28;
  return (
    <ChartFrame title={title} subtitle={subtitle} legend={legend}
      note={out.length ? `${out.length} stock-out hour${out.length > 1 ? 's' : ''} (${out.map((i) => hLabel(hours[i])).join(', ')}): move a batch earlier or add one.` : null}
      table={<ChartTable head={['Hour', 'Sold', ...(salesLY ? ['Last year'] : []), ...(shelf ? ['On shelf'] : []), 'Baked']} rows={hours.map((h, i) => [hLabel(h), format.num(sales[i]), ...(salesLY ? [format.num(salesLY[i])] : []), ...(shelf ? [format.num(shelf[i])] : []), format.num(batches.filter((b) => b.hourIndex === i).reduce((a, b) => a + b.qty, 0))])} />}>
      <div ref={ref} className="ph-chart__plot" onMouseLeave={() => setHover(null)}>
        <svg width={W} height={totalH} role="img" aria-label={`${title}. Peak sales ${format.num(Math.max(...sales))} ${unit}. ${out.length} stock-out hours.`}
          onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left - pad.l) / bw)))); }}>
          {out.map((i) => <g key={'o' + i}><rect x={pad.l + i * bw} y={top} width={bw} height={H1} className="ph-chart__stockout" /><text x={pad.l + i * bw + bw / 2} y={top + H1 - 6} className="ph-chart__stocklabel">Sold out</text></g>)}
          {t1.map((t) => <g key={t}><line x1={pad.l} x2={W - pad.r} y1={y1(t)} y2={y1(t)} className="ph-chart__grid" /><text x={pad.l - 8} y={y1(t)} className="ph-chart__ytick" dy="0.32em">{format.num(t)}</text></g>)}
          <text x={pad.l} y={top - 1} className="ph-chart__paneltitle">Sold per hour ({unit})</text>
          {salesLY && <path d={line(salesLY)} fill="none" stroke="var(--viz-comparison)" strokeWidth="2" strokeDasharray="4 3" />}
          {shelf && <path d={line(shelf)} fill="none" stroke="var(--viz-2)" strokeWidth="2" />}
          <path d={line(sales)} fill="none" stroke="var(--viz-1)" strokeWidth="2.25" strokeLinejoin="round" />
          {now != null && <g><line x1={pad.l + now * bw} x2={pad.l + now * bw} y1={top} y2={y2base} className="ph-chart__now" /><text x={pad.l + now * bw + 4} y={top + 10} className="ph-chart__nowlabel">Now</text></g>}
          <text x={pad.l} y={top + H1 + gap - 6} className="ph-chart__paneltitle">Batches out of the oven ({unit})</text>
          {t2.map((t) => <g key={'b' + t}><line x1={pad.l} x2={W - pad.r} y1={y2(t)} y2={y2(t)} className="ph-chart__grid" /><text x={pad.l - 8} y={y2(t)} className="ph-chart__ytick" dy="0.32em">{format.num(t)}</text></g>)}
          {batches.map((b, k) => { const w = Math.max(6, Math.min(18, bw * 0.5)); return <rect key={k} x={x(b.hourIndex) - w / 2 + (b.offset || 0) * (w + 2)} y={y2(b.qty)} width={w} height={y2base - y2(b.qty)} rx="3" fill="var(--viz-5)" className={b.planned ? 'is-planned' : ''}><title>{`${b.label}: ${b.qty} ${unit}${b.planned ? ' (planned)' : ''}`}</title></rect>; })}
          <line x1={pad.l} x2={W - pad.r} y1={y2base} y2={y2base} className="ph-chart__axis" />
          {hours.map((h, i) => (i % Math.ceil(n / Math.max(4, Math.floor(iw / 40))) === 0) && <text key={h} x={x(i)} y={totalH - 8} className="ph-chart__xtick">{hLabel(h)}</text>)}
          {hover != null && <rect x={pad.l + hover * bw} y={top} width={bw} height={y2base - top} className="ph-chart__hoverband" />}
        </svg>
        {hover != null && <div className="ph-chart__tip" style={{ left: Math.min(x(hover) + 14, W - 190), top: 24 }}>
          <p className="ph-chart__tiptitle">{hLabel(hours[hover])}–{hLabel(hours[hover] + 1)}</p>
          <p><span className="ph-legend__swatch" style={{ '--c': 'var(--viz-1)' }} />Sold<b className="ph-num">{format.num(sales[hover])}</b></p>
          {salesLY && <p><span className="ph-legend__swatch is-dashed" style={{ '--c': 'var(--viz-comparison)' }} />Last year<b className="ph-num">{format.num(salesLY[hover])}</b></p>}
          {shelf && <p><span className="ph-legend__swatch" style={{ '--c': 'var(--viz-2)' }} />On shelf<b className="ph-num">{shelf[hover] === 0 ? 'Sold out' : format.num(shelf[hover])}</b></p>}
          <p><span className="ph-legend__swatch" style={{ '--c': 'var(--viz-5)' }} />Baked<b className="ph-num">{format.num(batches.filter((b) => b.hourIndex === hover).reduce((a, b) => a + b.qty, 0))}</b></p>
        </div>}
      </div>
    </ChartFrame>
  );
}

/* ================= Heatmap (sequential) ================= */
export function Heatmap({ title, subtitle, rows, cols, values, valueFormat = (v) => format.pct(v), domain, note, invert }) {
  const flat = values.flat(); const [lo, hi] = domain || [Math.min(...flat), Math.max(...flat)];
  const step = (v) => Math.max(1, Math.min(7, 1 + Math.floor(((v - lo) / (hi - lo || 1)) * 6.999)));
  return (
    <ChartFrame title={title} subtitle={subtitle} note={note}
      table={<ChartTable head={['', ...cols]} rows={rows.map((r, i) => [r, ...values[i].map(valueFormat)])} />}>
      <div className="ph-heat" role="table" aria-label={title} style={{ gridTemplateColumns: `minmax(120px,1.4fr) repeat(${cols.length}, minmax(40px,1fr))` }}>
        <div role="row" className="ph-heat__row"><span role="columnheader" />{cols.map((c) => <span key={c} role="columnheader" className="ph-heat__col">{c}</span>)}</div>
        {rows.map((r, i) => <div key={r} role="row" className="ph-heat__row"><span role="rowheader" className="ph-heat__rowh">{r}</span>
          {values[i].map((v, j) => { const s = step(v); return <span key={j} role="cell" className={'ph-heat__cell ph-num is-s' + s} style={{ background: `var(--viz-seq-${s})` }} title={`${r} · ${cols[j]}: ${valueFormat(v)}`}>{valueFormat(v)}</span>; })}</div>)}
      </div>
      <div className="ph-heat__scale" aria-hidden="true"><span>{valueFormat(lo)}</span>{[1, 2, 3, 4, 5, 6, 7].map((s) => <i key={s} style={{ background: `var(--viz-seq-${s})` }} />)}<span>{valueFormat(hi)}</span></div>
    </ChartFrame>
  );
}
