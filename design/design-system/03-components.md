# Atomic structure

The system is built the way Brad Frost describes atomic design: small parts combine into larger ones, and every page is made only of parts that exist below it. The groups on the components page follow these levels in order.

| Level | What it is | In Pidol's HQ |
| --- | --- | --- |
| **Foundations** (sub-atomic) | Decisions, not components: tokens, density, grounds, rhythm, motion | `tokens.json` (colour in 3 themes, type, spacing, radius, shadow, motion, grid), *Density modes*, *Brand grounds*, *Layout and rhythm*, *Motion* |
| **Atoms** | The smallest useful parts; one job each | `Icon`, `Button`, `IconButton`, `Badge`, `StatusPill`, `Checkbox`, `Switch`, `ProgressBar`, `Skeleton`, `Tooltip`, `Can`, `Logo`, `Display`, `CountUp`, `Reveal`, `Steam`, `FoodPhoto` |
| **Molecules** | A few atoms working as one unit | `TextField`, `Select`, `Combobox`, `RadioGroup`, `SegmentedControl`, `ChipGroup`, `QuantityStepper`, `FileUpload`, `DateRangePicker`, `Tabs`, `Breadcrumbs`, `Pagination`, `Banner`, `Toast`, `EmptyState`, `Card`, `KpiTile`, `HeroStat`, `FreshnessTimer`, `SyncIndicator`, `ProductTile`, `PromoCard`, `PlanCard`, `PaymentOption`, `Menu`, `Popover`, `PageHeader` |
| **Organisms** | Distinct sections of an interface | `AppShell` (desktop, tablet, mobile; default and brand tone), `BrandBanner`, `SiteHeader`, `Hero`, `SiteFooter`, `DataTable`, `FilterBar`, `ScopeSwitcher`, `ApprovalTimeline`, `OrderTracker`, `PackagePicker`, `AuditLog`, `Modal`, `Drawer`, `CommandPalette`, `LineChart`, `BarChart`, `SalesVsBakeChart`, `Heatmap`, `BakeBoard`, `WastageLogger`, `BranchMap` |
| **Templates** | Page skeletons: where organisms go, without real content | Marketing page, Mobile app screen, Branch tablet workspace, HQ console |
| **Pages** | Templates filled with real content, to test the system | Website home, Bread Club home, HQ Network Dashboard, Franchisee Royalty Statement, Branch Production, Area Manager Store Visit |

## Rules of composition

- A level may only use levels below it. A molecule never contains an organism; a page never styles an atom directly.
- When a page needs something new, ask which level it belongs to, build it there with a preview and a guideline, then use it. One-off styling in a page is a bug.
- Every component guideline covers anatomy, variants, sizes, all nine states (hover, focus, active, disabled, loading, error, read-only, skeleton, offline), keyboard and ARIA, do and don't, what you provide, and code.

## Shared state language

| State | Visual | Behaviour |
| --- | --- | --- |
| Hover | `state-hover` overlay, the token's `-hover` step, or a 2–4px lift on brand surfaces | Pointer only; never the only way to reveal an action |
| Focus | 2px `focus-ring` + 2px gap | Always visible on keyboard focus (`:focus-visible`) |
| Active / pressed | `state-pressed` or `action-primary-pressed`, press-down; chosen options get a travelling indicator | |
| Disabled | `ink-disabled` on `surface-sunken` | Prefer `Can` with a reason. Truly unavailable controls are removed |
| Loading | Spinner in place, `aria-busy`, same size | Never shift layout; keep the old data while refreshing |
| Error | `danger-fg` + `circle-alert` icon + the fix | `aria-invalid`, message linked with `aria-describedby` |
| Read-only | Dashed `border-strong`, `input-bg-readonly`, lock icon | Value stays selectable and copyable |
| Skeleton | `skeleton-base` blocks shaped like the content; brand surfaces show their ground colour | First load > 300 ms only |
| Offline | `sync-offline-*`, `cloud-off`, pending count | Writes queue locally; server-only actions say "Needs connection" |

## Consuming the components

```html
<link rel="stylesheet" href="project/tokens.css">
<link rel="stylesheet" href="project/components/bundle.css">
<script src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<script src="project/components/bundle.js"></script>
<!-- then: const P = window.Pidols; <P.Button …/> -->
```

Helpers: `format` (peso, pct, pts, delta, qty, num, date, time, duration), `STATUS`, `iconNames`, `useInView`, `useThumb`, `Avatar`, `Kbd`, `Spinner`, `VisuallyHidden`, and `sample` (the illustrative dataset and placeholder photos behind every preview).
