# ScreenRoyaltyStatement

Franchisee Royalty Statement (desktop + print, Franchisee Owner): what is owed, how it was computed, and how to pay.

## Built from

- `AppShell` desktop (franchisee portal nav) scoped to the franchisee
- `PageHeader` with statement ID, due date, `StatusPill` due, Print / Excel / Pay
- `Banner` explaining the waiver credit
- `KpiTile`s: net sales basis, royalty, marketing fund, amount due
- `DataTable` fees by branch with totals footer (gross → SC/PWD discounts → returns → net → 5% royalty → 2% marketing fund)
- Amount-due summary with VAT and credits, `RadioGroup` payment method, primary Pay
- `ApprovalTimeline` statement history · `AuditLog` of changes
- Print: letterhead appears, nav and buttons hide (`@media print`, A4)

## Rules this screen demonstrates

- Show the formula, not just the total
- Money always with centavos on statements (`format.peso(v, { decimals: 2 })`)
- Rates and fees are [CONFIRM] against the Franchise Agreement

Sample data comes from `Pidols.sample` (illustrative figures; replace with live data).
