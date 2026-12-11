// The Pidol's HQ design system (copied from the design canvas) is a prebuilt React bundle that
// registers itself on window.Pidols. main.tsx exposes React globally and loads it before render.
/* eslint-disable @typescript-eslint/no-explicit-any */
type C = (props: any) => any;
declare global { interface Window { Pidols: any; React: any } }
const P = () => window.Pidols;
const pick = (name: string): C => (props: any) => {
  const Comp = P()[name];
  return window.React.createElement(Comp, props);
};
export const AppShell = pick('AppShell');
export const Button = pick('Button');
export const IconButton = pick('IconButton');
export const Icon = pick('Icon');
export const TextField = pick('TextField');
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
