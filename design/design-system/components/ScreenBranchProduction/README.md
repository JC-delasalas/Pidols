# ScreenBranchProduction

Branch Daily Production & Wastage (tablet landscape, touch density, offline): the baker's morning in one screen.

## Built from

- `AppShell` tablet: branch, shift, big nav tabs, `SyncIndicator` offline, signed-in baker
- `Banner` offline with pending count
- `KpiTile`s: batches done, yield vs plan, pandesal sold, wastage today
- `BakeBoard` (touch) with the now line; tapping a batch opens its card
- Batch card: `StatusPill` lg, planned vs actual `QuantityStepper` lg, Start baking / Extend proof
- On the shelf: `FreshnessTimer` bars sorted oldest first
- `WastageLogger`: product → quantity → reason

## Rules this screen demonstrates

- Everything works offline; the header always says where the data is
- 48px controls, 16px text, bright-theme ready for shop lighting
- Production sheet prints from the card action

Sample data comes from `Pidols.sample` (illustrative figures; replace with live data).
