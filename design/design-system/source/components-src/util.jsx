import { ICONS } from './icons.js';
const { useState, useRef, useEffect, useCallback } = React;

export const cx = (...a) => a.filter(Boolean).join(' ');

/* ---------- Formatting (en-PH / fil-PH, Asia/Manila) ---------- */
let LOCALE = 'en-PH';
const NF = (o) => new Intl.NumberFormat(LOCALE, o);
export const format = {
  /** 'en-PH' (default) or 'fil-PH' */
  setLocale(l) { LOCALE = l; }, get locale() { return LOCALE; },
  /** ₱18,430.50 · compact → ₱1.24M */
  peso(v, { compact = false, decimals } = {}) {
    if (v == null || isNaN(v)) return '—';
    if (compact && Math.abs(v) >= 10000) {
      const abs = Math.abs(v); const sign = v < 0 ? '−' : '';
      const [d, s] = abs >= 1e9 ? [1e9, 'B'] : abs >= 1e6 ? [1e6, 'M'] : [1e3, 'K'];
      const n = abs / d; const dp = n >= 100 ? 0 : n >= 10 ? 1 : 2;
      return sign + '₱' + n.toFixed(dp).replace(/\.0+$|(\.\d*?)0+$/, '$1') + s;
    }
    const dp = decimals ?? (Number.isInteger(v) ? 0 : 2);
    const s = NF({ minimumFractionDigits: dp, maximumFractionDigits: dp }).format(Math.abs(v));
    return (v < 0 ? '−₱' : '₱') + s;
  },
  /** 0.324 → 32.4% */
  pct(v, dp = 1) { if (v == null || isNaN(v)) return '—'; return (v * 100).toFixed(dp) + '%'; },
  /** signed point change: 0.021 → +2.1 pts */
  pts(v, dp = 1) { if (v == null) return '—'; return (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(dp) + ' pts'; },
  /** signed percent change: 0.083 → +8.3% */
  delta(v, dp = 1) { if (v == null) return '—'; return (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(dp) + '%'; },
  /** 1250 → 1,250 pcs */
  qty(v, unit = 'pcs') { if (v == null) return '—'; return NF({ maximumFractionDigits: 1 }).format(v) + (unit ? ' ' + unit : ''); },
  num(v, dp = 0) { if (v == null) return '—'; return NF({ minimumFractionDigits: dp, maximumFractionDigits: dp }).format(v); },
  /** 11 Dec 2026 */
  date(d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) { return new Date(d).toLocaleDateString(LOCALE, { timeZone: 'Asia/Manila', ...opts }); },
  /** 6:30 AM */
  time(d) { return new Date(d).toLocaleTimeString(LOCALE, { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit' }); },
  /** 2h 15m */
  duration(mins) { const m = Math.max(0, Math.round(mins)); const h = Math.floor(m / 60); return h ? `${h}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; },
};

/* ---------- Icon ---------- */
export function Icon({ name, size = 20, label, className, strokeWidth = 2, style }) {
  const inner = ICONS[name] || ICONS['circle-help'];
  return (
    <svg className={cx('ph-icon', className)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={style}
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false"
      dangerouslySetInnerHTML={{ __html: (label ? `<title>${label}</title>` : '') + inner }} />
  );
}
export const iconNames = Object.keys(ICONS);

export function Spinner({ size = 16, label }) {
  return <span className="ph-spinner" role={label ? 'status' : undefined} aria-label={label} style={{ width: size, height: size }} />;
}

export function VisuallyHidden({ children }) { return <span className="ph-sr">{children}</span>; }

/* ---------- Hooks ---------- */
export function useControllable(value, defaultValue, onChange) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const v = controlled ? value : inner;
  const set = useCallback((nv) => { if (!controlled) setInner(nv); onChange && onChange(nv); }, [controlled, onChange]);
  return [v, set];
}

export function useOutside(ref, handler, active = true) {
  useEffect(() => {
    if (!active) return;
    const f = (e) => { if (ref.current && !ref.current.contains(e.target)) handler(e); };
    document.addEventListener('pointerdown', f);
    return () => document.removeEventListener('pointerdown', f);
  }, [active, handler]);
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
export function useFocusTrap(ref, active, onEscape) {
  useEffect(() => {
    if (!active || !ref.current) return;
    const prev = document.activeElement;
    const el = ref.current;
    const first = el.querySelector('[data-autofocus]') || el.querySelector(FOCUSABLE);
    (first || el).focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onEscape && onEscape(); return; }
      if (e.key !== 'Tab') return;
      const f = [...el.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    el.addEventListener('keydown', key);
    return () => { el.removeEventListener('keydown', key); prev && prev.focus && prev.focus({ preventScroll: true }); };
  }, [active]);
}

/* Roving focus for lists (tabs, segmented, radios, menus) */
export function rovingKey(e, count, index, set, { orientation = 'horizontal', loop = true } = {}) {
  const next = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
  const prev = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
  let i = null;
  if (e.key === next) i = index + 1; else if (e.key === prev) i = index - 1;
  else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = count - 1;
  if (i === null) return false;
  e.preventDefault();
  if (loop) i = (i + count) % count; else i = Math.max(0, Math.min(count - 1, i));
  set(i); return true;
}

export function useNow(intervalMs = 30000, fixed) {
  const [now, setNow] = useState(() => fixed ? new Date(fixed) : new Date());
  useEffect(() => { if (fixed) return; const t = setInterval(() => setNow(new Date()), intervalMs); return () => clearInterval(t); }, [fixed]);
  return now;
}
