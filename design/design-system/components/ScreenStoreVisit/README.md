# ScreenStoreVisit

Area Manager Store Visit / QA Audit (iOS/Android, touch, one hand): run the audit on the shop floor and leave with corrective actions.

## Built from

- `AppShell` mobile: title + branch, compact `SyncIndicator`, 5-item tab bar
- Section progress `ProgressBar` and live score `Card` with `StatusPill`
- Section `Tabs` (pill)
- Question cards with toned `SegmentedControl` Pass / Fail / N/A
- A failed item expands: finding, photo, owner `Select`, due date
- Freshness spot-check from the branch tablet's data
- Sticky Save draft / Next section

## Rules this screen demonstrates

- Answers save as you go; works with no signal
- Every Fail needs a finding, a photo and an owner
- Score updates live; pass mark is visible

Sample data comes from `Pidols.sample` (illustrative figures; replace with live data).
