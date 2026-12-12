/* Pidol's HQ components — window.Pidols. Types as documentation (React 18). */
import type * as React from 'react';
type Node = React.ReactNode;
export type Tone = 'neutral' | 'brand' | 'accent' | 'highlight' | 'success' | 'warning' | 'danger' | 'info';
export type Density = 'compact' | 'comfortable' | 'touch';
export type StatusKey = 'prospect' | 'signed' | 'pre-opening' | 'open' | 'suspended' | 'closed' | 'draft' | 'submitted' | 'approved' | 'rejected' | 'delivered' | 'reconciled'
  | 'planned' | 'proofing' | 'baking' | 'ready' | 'sold-out' | 'day-old' | 'fresh' | 'aging' | 'waste' | 'bad-order' | 'paid' | 'due' | 'overdue' | 'partial' | 'passed' | 'needs-action' | 'failed' | 'synced' | 'pending' | 'conflict';

export interface IconProps { name: string; size?: number; label?: string; strokeWidth?: number; className?: string }
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'link' | 'brand' | 'butter' | 'ink' | 'inverse'; size?: 'sm' | 'md' | 'lg'; /** pill: fully rounded, lifts on hover (website and apps) */ shape?: 'default' | 'pill'; /** renders an <a> styled as a button */ href?: string; icon?: string; iconRight?: string; loading?: boolean; fullWidth?: boolean }
export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { label: string; icon: string; variant?: 'ghost' | 'secondary'; size?: 'sm' | 'md' | 'lg'; badge?: number | null }
export interface MenuItem { label: string; icon?: string; hint?: string; onSelect?: () => void; disabled?: boolean; reason?: string; tone?: 'danger'; separator?: never }
export interface MenuProps { trigger: React.ReactElement; items: (MenuItem | { separator: true })[]; label?: string; align?: 'start' | 'end'; defaultOpen?: boolean }
export interface CanProps { allowed: boolean; reason?: string; request?: string; mode?: 'disable' | 'hide'; children: React.ReactElement }
export interface FieldBase { label?: string; hint?: string; error?: string; required?: boolean; disabled?: boolean; readOnly?: boolean; className?: string }
export interface TextFieldProps extends FieldBase, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> { optional?: boolean; prefix?: Node; suffix?: Node; icon?: string; loading?: boolean; multiline?: boolean; rows?: number; size?: 'sm' | 'touch'; state?: 'hover' | 'focus' }
export interface Option { value: string; label: string; disabled?: boolean }
export interface SelectProps extends FieldBase { options: (string | Option | { label: string; options: Option[] })[]; value?: string; defaultValue?: string; onChange?: (value: string, e: React.ChangeEvent) => void; placeholder?: string; size?: 'sm' | 'touch' }
export interface ComboboxOption { value: string; label: string; meta?: string; keywords?: string }
export interface ComboboxProps extends FieldBase { options: ComboboxOption[]; value?: string | null; defaultValue?: string | null; onChange?: (value: string) => void; placeholder?: string; emptyText?: string; renderOption?: (o: ComboboxOption) => Node; size?: 'sm' | 'touch' }
export interface DateRange { from: Date; to: Date }
export interface DateRangePickerProps { label?: string; value?: DateRange; defaultValue?: DateRange; onChange?: (r: DateRange) => void; today?: Date; presets?: { id: string; label: string; from: Date; to: Date }[]; compare?: boolean; onCompareChange?: (on: boolean) => void; size?: 'sm' | 'touch'; disabled?: boolean; error?: string; inlineOpen?: boolean }
export interface CheckboxProps { label?: Node; description?: Node; checked?: boolean; defaultChecked?: boolean; indeterminate?: boolean; onChange?: (checked: boolean, e: React.ChangeEvent) => void; disabled?: boolean; error?: boolean; size?: 'touch' }
export interface RadioGroupProps { label?: string; options: { value: string; label: Node; description?: Node; disabled?: boolean }[]; value?: string; defaultValue?: string; onChange?: (v: string) => void; orientation?: 'vertical' | 'horizontal'; disabled?: boolean; error?: string; name?: string }
export interface SwitchProps { label: Node; description?: Node; checked?: boolean; defaultChecked?: boolean; onChange?: (on: boolean) => void; disabled?: boolean; loading?: boolean; size?: 'touch' }
export interface SegmentedControlProps { label: string; options: { value: string; label: Node; icon?: string; tone?: 'success' | 'danger' | 'neutral' }[]; value?: string; defaultValue?: string; onChange?: (v: string) => void; size?: 'touch'; /** brand: pill track with an ink thumb */ tone?: 'brand' }
export interface QuantityStepperProps extends FieldBase { value?: number; defaultValue?: number; onChange?: (n: number) => void; min?: number; max?: number; step?: number; unit?: string; size?: 'md' | 'lg'; labelHidden?: boolean }
export interface UploadFile { name: string; size: string; status: 'uploading' | 'queued' | 'error' | 'done'; progress?: number; error?: string }
export interface FileUploadProps { label?: string; hint?: string; accept?: string; multiple?: boolean; files?: UploadFile[]; onFiles?: (files: File[]) => void; onRemove?: (f: UploadFile) => void; disabled?: boolean; error?: string; offline?: boolean }
export interface ProgressBarProps { value?: number; max?: number; label: string; tone?: 'brand' | 'success' | 'warning' | 'danger'; size?: 'sm' | 'md'; showValue?: boolean; marker?: number }
export interface BadgeProps { tone?: Tone; count?: number; children?: Node }
export interface StatusPillProps { status?: StatusKey; tone?: string; icon?: string; children?: Node; size?: 'sm' | 'md' | 'lg' }
export interface TabsProps { tabs: { id: string; label: Node; icon?: string; count?: number; disabled?: boolean; content?: Node }[]; value?: string; defaultValue?: string; onChange?: (id: string) => void; variant?: 'line' | 'pill'; label: string }
export interface BreadcrumbsProps { items: { label: Node; href?: string }[] }
export interface PaginationProps { page: number; pageCount: number; total: number; pageSize?: number; onPageChange?: (p: number) => void; pageSizes?: number[]; onPageSizeChange?: (n: number) => void; itemLabel?: string }
export interface CardProps extends React.HTMLAttributes<HTMLElement> { title?: Node; eyebrow?: Node; subtitle?: Node; actions?: Node; footer?: Node; padding?: 'none'; interactive?: boolean; selected?: boolean; as?: any; headingLevel?: 2 | 3 | 4 }
export interface EmptyStateProps { kind?: 'first-use' | 'no-results' | 'error' | 'offline' | 'no-access' | 'done'; icon?: string; title: Node; description?: Node; action?: Node; secondaryAction?: Node; compact?: boolean }
export interface SkeletonProps { width?: number | string; height?: number; radius?: number; lines?: number }
export interface TooltipProps { content: Node; children: React.ReactElement; side?: 'top' | 'bottom' | 'right'; delay?: number; open?: boolean }
export interface PopoverProps { trigger: React.ReactElement; title?: string; children: Node | ((close: () => void) => Node); open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void; align?: 'start' | 'end'; width?: number }
export interface ModalProps { open?: boolean; onClose?: () => void; title: Node; description?: Node; children?: Node; footer?: Node; size?: 'sm' | 'md' | 'lg'; tone?: 'danger'; inline?: boolean; dismissible?: boolean }
export interface DrawerProps { open?: boolean; onClose?: () => void; title: Node; subtitle?: Node; children?: Node; footer?: Node; side?: 'left' | 'right'; width?: number; inline?: boolean }
export interface ToastProps { tone?: 'neutral' | 'success' | 'danger' | 'warning' | 'info' | 'offline'; title: Node; description?: Node; action?: { label: string; onClick?: () => void }; onDismiss?: () => void }
export interface BannerProps { tone?: 'info' | 'success' | 'warning' | 'danger' | 'offline' | 'brand'; title?: Node; children?: Node; action?: Node; onDismiss?: () => void }
export interface CommandItem { id: string; label: string; icon?: string; hint?: string; keywords?: string; shortcut?: string[]; disabled?: boolean; reason?: string }
export interface CommandPaletteProps { open?: boolean; onClose?: () => void; groups: { label: string; items: CommandItem[] }[]; onSelect?: (i: CommandItem) => void; placeholder?: string; inline?: boolean }
export interface Column<R = any> { key: string; header: string; type?: 'text' | 'number' | 'money' | 'pct' | 'qty' | 'status' | 'date'; unit?: string; width?: number; minWidth?: number; align?: 'left' | 'right' | 'center'; pin?: 'left'; sortable?: boolean; editable?: boolean | ((row: R) => boolean); render?: (row: R) => Node; sortValue?: (row: R) => number | string }
export interface DataTableProps<R = any> { rows: R[]; columns: Column<R>[]; getRowId?: (r: R) => string; caption: string; selectable?: boolean; selected?: string[]; onSelectedChange?: (ids: string[]) => void; sort?: { key: string; dir: 'asc' | 'desc' } | null; onSortChange?: (s: { key: string; dir: 'asc' | 'desc' } | null) => void;
  bulkActions?: { label: string; icon?: string; onClick?: (ids: string[]) => void; allowed?: boolean; reason?: string; tone?: 'danger' }[]; views?: string[]; activeView?: string; onViewChange?: (v: string) => void; onExport?: (format: 'csv' | 'xlsx' | 'pdf') => void; onEdit?: (id: string, key: string, value: any) => void;
  loading?: boolean; height?: number; virtualize?: boolean | 'auto'; rowHeight?: number; emptyState?: Node; totals?: Record<string, number>; toolbar?: Node; density?: Density; rowActions?: (r: R) => Node }
export interface KpiTileProps { label: string; value: Node; delta?: number; deltaFormat?: (d: number) => string; deltaLabel?: string; goodWhen?: 'up' | 'down'; target?: number; targetLabel?: string; spark?: number[]; sparkCompare?: number[]; loading?: boolean; info?: Node; onClick?: () => void; size?: 'sm' | 'md' | 'lg'; footnote?: Node; state?: 'stale' }
export interface FilterBarProps { search?: string; onSearch?: (q: string) => void; searchPlaceholder?: string; children?: Node; activeCount?: number; onClear?: () => void; resultLabel?: string; actions?: Node }
export interface FilterChipProps { label: string; options: { value: string; label: Node; count?: number }[]; value?: string[]; onChange: (v: string[]) => void; single?: boolean }
export interface ScopeLevel { level: 'HQ' | 'Region' | 'Area' | 'Franchisee' | 'Branch'; id?: string; label: string }
export interface ScopeSwitcherProps { path: ScopeLevel[]; options?: Partial<Record<ScopeLevel['level'], { id: string; label: string; meta?: string }[]>>; onChange?: (index: number, option: { id: string; label: string }) => void; lockedUntil?: number; compact?: boolean }
export interface TimelineStep { label: Node; status: 'done' | 'current' | 'pending' | 'rejected' | 'returned' | 'skipped'; actor?: string; role?: string; time?: string; sla?: string; slaBreached?: boolean; note?: Node }
export interface ApprovalTimelineProps { steps: TimelineStep[]; label?: string; orientation?: 'vertical' | 'horizontal' }
export interface AuditEntry { actor: string; role?: string; action: string; entity: string; diff?: { field: string; from: string; to: string }[]; reason?: string; time: string; source?: 'web' | 'tablet' | 'mobile' | 'sync' | 'system'; syncedLate?: boolean }
export interface AuditLogProps { entries: AuditEntry[]; label?: string; dense?: boolean }
export interface SyncIndicatorProps { state?: 'online' | 'syncing' | 'offline' | 'conflict' | 'error'; pending?: number; lastSynced?: string; onRetry?: () => void; onResolve?: () => void; compact?: boolean }
export interface Series { id: string; name: string; data: (number | null)[]; slot?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; role?: 'comparison' | 'target' }
export interface LineChartProps { title: string; subtitle?: string; labels: string[]; series: Series[]; yFormat?: (v: number) => string; height?: number; target?: number; note?: Node; area?: boolean; zeroBased?: boolean }
export interface BarChartProps { title: string; subtitle?: string; data: { label: string; meta?: string; value: number; target?: number; compare?: number }[]; valueFormat?: (v: number) => string; showTarget?: boolean; showCompare?: boolean; highlight?: string; note?: Node; sort?: boolean; slot?: number; maxRows?: number }
export interface SalesVsBakeChartProps { title?: string; subtitle?: string; hours: number[]; sales: number[]; salesLY?: number[]; shelf?: number[]; batches: { hourIndex: number; qty: number; label: string; planned?: boolean; offset?: number }[]; product?: string; unit?: string; now?: number }
export interface HeatmapProps { title: string; subtitle?: string; rows: string[]; cols: string[]; values: number[][]; valueFormat?: (v: number) => string; domain?: [number, number]; note?: Node }
export interface SparklineProps { data: number[]; compare?: number[]; width?: number; height?: number; label: string; slot?: number }
export interface Oven { id: string; name: string; meta?: string }
export interface Batch { id: string; oven: string; product: string; qty: number; actual?: number; unit?: string; proofStart: Date; bakeStart: Date; bakeEnd: Date; status?: 'planned' | 'proofing' | 'baking' | 'ready' | 'sold-out' | 'day-old' }
export interface BakeBoardProps { ovens: Oven[]; batches: Batch[]; startHour?: number; endHour?: number; now?: Date; selected?: string; onSelect?: (id: string) => void; label?: string; density?: Density }
export interface FreshnessTimerProps { product: string; bakedAt: Date; windowMins?: number; now?: Date; variant?: 'ring' | 'bar'; size?: 'md' | 'lg'; soldOut?: boolean; showName?: boolean }
export interface WastageLoggerProps { products: { id: string; name: string; onShelf: number; unit?: string; unitCost: number; state?: StatusKey }[]; reasons?: { value: string; label: string; icon: string }[]; offline?: boolean; onSubmit?: (r: { product: string; qty: number; reason: string; value: number; at: Date }) => void; defaultProduct?: string }
export interface BranchMapProps { branches: { id: string; name: string; region: string; type?: string; status: 'open' | 'pre-opening' | 'suspended'; lat: number; lng: number; [k: string]: any }[]; selected?: string; onSelect?: (id: string) => void; height?: number; metric?: { key: string; label: string; format: (v: number) => string }; label?: string }
export interface NavItem { id: string; label: string; icon: string; badge?: number; locked?: boolean }
export interface AppShellProps { variant?: 'desktop' | 'tablet' | 'mobile'; /** brand: oven chrome, cut-out logo, floating tab bar (Bread Club and franchise apps) */ tone?: 'default' | 'brand'; brand?: string; logoSrc?: string; /** icon (default, butter square) or badge */ logoVariant?: 'icon' | 'badge'; nav: ({ label: string; items: NavItem[] } | NavItem)[]; active?: string; onNavigate?: (id: string) => void; header?: Node; user?: { name: string; role: string }; sync?: SyncIndicatorProps; children?: Node; onCommand?: () => void; notifications?: number; title?: string; subtitle?: string }
export interface PageHeaderProps { eyebrow?: Node; title: Node; description?: Node; actions?: Node; meta?: Node; breadcrumbs?: Node }


/* ---------- Brand expression and motion ---------- */
export interface DisplayProps extends React.HTMLAttributes<HTMLElement> { as?: 'h1' | 'h2' | 'h3' | 'p'; level?: 'xl' | 'l' | 'm' | 's' | 'title'; tone?: 'ink' | 'flour' | 'white'; lines?: Node[]; animate?: boolean; children?: Node }
export interface RevealProps extends React.HTMLAttributes<HTMLElement> { as?: any; effect?: 'rise' | 'fade' | 'scale' | 'clip'; delay?: number; stagger?: number; children?: Node }
export interface CountUpProps { value: number; format?: (v: number) => string; duration?: number }
export interface SteamProps { size?: number; style?: React.CSSProperties }
export interface FoodPhotoProps { src: string; alt?: string; ratio?: string; feather?: 'radial' | 'bottom' | 'left' | 'right' | 'none'; drift?: boolean; position?: string }
export interface ChipGroupProps { label: string; options: { value: string; label: Node }[]; value: string; onChange?: (v: string) => void }
export interface ProductTileProps { name: Node; price: Node; unit?: Node; description?: Node; image: string; alt?: string; href?: string; cta?: Node; feature?: boolean; ratio?: string }
export interface PromoCardProps { label?: Node; title: Node; price?: Node; image?: string; alt?: string; cta?: Node; href?: string; tone?: 'ube' | 'oven' | 'butter' }
export interface PlanCardProps { name: Node; tag?: Node; summary?: Node; perks?: Node; price: Node; per?: Node; selected?: boolean; featured?: boolean; onSelect?: () => void }
export interface PaymentOptionProps { /** the provider's own logo (or several, for card schemes), shown unaltered */ logo?: string | string[]; /** dark: on black, for Maya */ logoTone?: 'light' | 'dark'; /** markup-friendly: one logo src, and a second for card schemes */ logoSrc?: string; secondLogoSrc?: string; mark?: Node; icon?: string; title: Node; detail?: Node; selected?: boolean; onSelect?: () => void }
export interface HeroStatProps { label: Node; value: number; format?: (v: number) => string; comparisons?: { label: Node; value: Node; tone?: 'good' | 'bad' }[]; tone?: 'oven' | 'butter' }
/** The brand mascot. badge: half-body on transparency (headers, footers). icon: half-body on a butter square (app bars, small sizes). mascot: the full figure (heroes). Never crop to a head shot. */
export interface LogoProps { variant?: 'badge' | 'icon' | 'mascot'; src: string; /** named size or px height. xs 28, sm 36, md 48, appbar 52, lg 64, header 132, footer 160, hero 720 */ size?: 'xs' | 'sm' | 'md' | 'appbar' | 'lg' | 'header' | 'footer' | 'hero' | number; alt?: string; /** wraps it in a link */ href?: string; className?: string }
/** The brand cover, art-directed per screen, with the full mascot logo. */
export interface BrandBannerProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> { images: { desktop: string; tablet: string; mobile: string; /** the bread cut out of the phone photo, laid over the mascot */ mobileFront?: string }; mascotSrc: string; mascotAlt?: string; headline?: string; /** shown on tablet; screen readers only on desktop and phone */ sub?: string; /** auto: by screen width (<600 phone, <1024 tablet) */ layout?: 'auto' | 'desktop' | 'tablet' | 'mobile'; motion?: boolean; as?: any }
export interface SiteHeaderProps { logoSrc?: string; logoAlt?: string; homeHref?: string; links?: { label: string; href: string }[]; actions?: Node; /** markup-friendly sign-in link */ signIn?: { label?: string; href?: string }; /** markup-friendly call to action, a brand pill button */ cta?: { label: string; href?: string; variant?: string }; tone?: 'overlay' | 'solid' }
export interface HeroProps { image: string; alt?: string; lines: Node[]; lede?: Node; actions?: Node; header?: Node; align?: 'start' | 'end'; steam?: { x: string; y: string; size?: number }; /** the full mascot standing on the hero's bottom edge */ mascot?: string | { src: string; size?: number; alt?: string }; minHeight?: number }
export interface SiteFooterProps { logoSrc?: string; logoAlt?: string; /** links the logo home */ homeHref?: string; tagline?: Node; columns?: { title: string; links: { label: string; href: string }[] }[]; legal?: Node }
export interface OrderTrackerProps { steps: { label: Node; meta?: Node; status: 'done' | 'current' | 'todo' }[]; label?: string }
export interface PackagePickerProps { options: { value: string; amount: Node; name: Node; sub?: Node }[]; value: string; onChange?: (v: string) => void; label?: string; children?: Node }
export declare const format: { peso(v: number, o?: { compact?: boolean; decimals?: number }): string; pct(v: number, dp?: number): string; pts(v: number, dp?: number): string; delta(v: number, dp?: number): string; qty(v: number, unit?: string): string; num(v: number, dp?: number): string; date(d: Date | string | number, o?: Intl.DateTimeFormatOptions): string; time(d: Date | string | number): string; duration(mins: number): string };
export declare const STATUS: Record<StatusKey, [tone: string, icon: string, label: string]>;
export declare const iconNames: string[];
export declare const sample: Record<string, any>;
type FC<P> = (props: P) => React.ReactElement | null;
declare global { interface Window { Pidols: {
  Icon: FC<IconProps>; Button: FC<ButtonProps>; IconButton: FC<IconButtonProps>; Menu: FC<MenuProps>; Can: FC<CanProps>; TextField: FC<TextFieldProps>; Select: FC<SelectProps>; Combobox: FC<ComboboxProps>;
  DateRangePicker: FC<DateRangePickerProps>; Checkbox: FC<CheckboxProps>; RadioGroup: FC<RadioGroupProps>; Switch: FC<SwitchProps>; SegmentedControl: FC<SegmentedControlProps>; QuantityStepper: FC<QuantityStepperProps>; FileUpload: FC<FileUploadProps>;
  Badge: FC<BadgeProps>; StatusPill: FC<StatusPillProps>; Banner: FC<BannerProps>; Toast: FC<ToastProps>; Toaster: FC<{ children?: Node; position?: 'bottom-right' | 'top-center'; inline?: boolean }>; ProgressBar: FC<ProgressBarProps>; Skeleton: FC<SkeletonProps>; SyncIndicator: FC<SyncIndicatorProps>;
  Tooltip: FC<TooltipProps>; Popover: FC<PopoverProps>; Modal: FC<ModalProps>; Drawer: FC<DrawerProps>; CommandPalette: FC<CommandPaletteProps>; AppShell: FC<AppShellProps>; PageHeader: FC<PageHeaderProps>; ScopeSwitcher: FC<ScopeSwitcherProps>;
  Tabs: FC<TabsProps>; Breadcrumbs: FC<BreadcrumbsProps>; Pagination: FC<PaginationProps>; Card: FC<CardProps>; EmptyState: FC<EmptyStateProps>; DataTable: FC<DataTableProps>; FilterBar: FC<FilterBarProps>; FilterChip: FC<FilterChipProps>; KpiTile: FC<KpiTileProps>;
  Sparkline: FC<SparklineProps>; LineChart: FC<LineChartProps>; BarChart: FC<BarChartProps>; SalesVsBakeChart: FC<SalesVsBakeChartProps>; Heatmap: FC<HeatmapProps>; ApprovalTimeline: FC<ApprovalTimelineProps>; AuditLog: FC<AuditLogProps>;
  BakeBoard: FC<BakeBoardProps>; FreshnessTimer: FC<FreshnessTimerProps>; WastageLogger: FC<WastageLoggerProps>; BranchMap: FC<BranchMapProps>; Avatar: FC<{ name: string; size?: number; tone?: 'brand' | 'neutral' }>; Kbd: FC<{ children: Node }>;
  Logo: FC<LogoProps>; BrandBanner: FC<BrandBannerProps>; Display: FC<DisplayProps>; Reveal: FC<RevealProps>; CountUp: FC<CountUpProps>; Steam: FC<SteamProps>; FoodPhoto: FC<FoodPhotoProps>; ChipGroup: FC<ChipGroupProps>; ProductTile: FC<ProductTileProps>; PromoCard: FC<PromoCardProps>; PlanCard: FC<PlanCardProps>; PaymentOption: FC<PaymentOptionProps>; HeroStat: FC<HeroStatProps>;
  SiteHeader: FC<SiteHeaderProps>; Hero: FC<HeroProps>; SiteFooter: FC<SiteFooterProps>; OrderTracker: FC<OrderTrackerProps>; PackagePicker: FC<PackagePickerProps>; useInView: (ref: React.RefObject<Element>, o?: { rootMargin?: string; once?: boolean }) => boolean;
  format: typeof format; STATUS: typeof STATUS; iconNames: string[]; sample: typeof sample;
} } }
