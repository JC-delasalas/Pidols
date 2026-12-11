# ScreenHQDashboard

HQ Network Dashboard (desktop, HQ Executive): the morning read of the whole network, built only from system components.

## Built from

- `AppShell` desktop with `ScopeSwitcher` at HQ level
- `PageHeader` with theme and density `SegmentedControl`s (specimen toggles), `DateRangePicker` (Month to date) and Export
- `Banner` warning that names the branches needing attention
- Five primary `KpiTile`s (net sales, ADS per branch, SSSG, wastage, QA) and four secondary (sell-through, stock-out hours, food cost, labor)
- `LineChart` net sales vs last year and target · `BranchMap` sized by sales
- `BarChart` ADS with target and LY ticks · `Heatmap` wastage by region × weekday
- `DataTable` of branches needing attention with bulk actions · approvals `ApprovalTimeline`

## Rules this screen demonstrates

- Every number compares with the same days last year
- Bad-direction metrics (`goodWhen="down"`) turn red when they rise
- Scope persists in the header and in every export

Sample data comes from `Pidols.sample` (illustrative figures; replace with live data).
