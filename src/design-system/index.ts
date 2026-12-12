// The Pidol's HQ design system (copied from the design canvas) is a prebuilt React bundle.
// It is wrapped in a factory (scripts/wrap-ds.mjs) so it renders on the server as well as in the
// browser: public pages ship real HTML instead of a loading screen (audit finding 7).
/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from 'react';
import install from '@/design-system/vendor/pidols-ds-factory.js';
import { limitFor } from '@/lib/limits';
type C = (props: any) => any;
declare global { interface Window { Pidols: any; React: any } }
const target: any = typeof window !== 'undefined' ? window : {};
const registry: any = target.Pidols ?? install(React, target);
const P = () => registry;
const pick = (name: string): C => (props: any) => React.createElement(registry[name], props);
export const AppShell = pick('AppShell');
export const Button = pick('Button');
export const IconButton = pick('IconButton');
export const Icon = pick('Icon');
/**
 * TextField with a character limit on every field. maxLength comes from the field's own prop, or from its
 * type and label (src/lib/limits.ts). Notes and messages, and any field once it's 80% full, show a counter
 * ("120 / 500") under the box; screen readers hear it only as the limit gets close.
 */
const RawTextField = pick('TextField');
export function TextField(props: any) {
  const max: number | undefined = props.maxLength ?? limitFor(props);
  const [typed, setTyped] = React.useState(String(props.defaultValue ?? ''));
  const value = props.value != null ? String(props.value) : typed;
  const onChange = (e: any) => { if (props.value == null) setTyped(e.target.value); props.onChange?.(e); };
  const field = React.createElement(RawTextField, { ...props, maxLength: max, onChange });
  if (!max) return field;
  // Same element tree whether or not the counter shows, so the input never remounts (and keeps focus).
  const n = value.length;
  const show = !!props.multiline || n >= max * 0.8;
  const full = n >= max;
  return React.createElement('div', { className: 'tf-limit' }, field,
    React.createElement('p', { className: 'tf-count' + (full ? ' is-full' : ''), hidden: !show, 'aria-live': n >= max * 0.9 ? 'polite' : 'off' },
      full ? `${max} / ${max}, limit reached` : `${n} / ${max}`));
}
export const Select = pick('Select');
export const Checkbox = pick('Checkbox');
export const Switch = pick('Switch');
export const ChipGroup = pick('ChipGroup');
export const SegmentedControl = pick('SegmentedControl');
export const QuantityStepper = pick('QuantityStepper');
export const ProgressBar = pick('ProgressBar');
export const StatusPill = pick('StatusPill');
export const CountUp = pick('CountUp');
export const EmptyState = pick('EmptyState');
export const Avatar = pick('Avatar');
export const FreshnessTimer = pick('FreshnessTimer');
export const BakeBoard = pick('BakeBoard');
export const KpiTile = pick('KpiTile');
export const LineChart = pick('LineChart');
export const BarChart = pick('BarChart');
export const DataTable = pick('DataTable');
export const ApprovalTimeline = pick('ApprovalTimeline');
export const Banner = pick('Banner');
export const Toast = pick('Toast');
export const Toaster = pick('Toaster');
export const Modal = pick('Modal');
export const WastageLogger = pick('WastageLogger');
export const Skeleton = pick('Skeleton');
export const AuditLog = pick('AuditLog');
export const fmt = () => P().format;
export const Tabs = pick('Tabs');
export const RadioGroup = pick('RadioGroup');
export const FileUpload = pick('FileUpload');
export const Drawer = pick('Drawer');
export const Badge = pick('Badge');
export const Logo = pick('Logo');
export const SiteFooter = pick('SiteFooter');
