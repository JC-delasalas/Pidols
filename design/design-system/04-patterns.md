# Patterns

## App shell and navigation

| Surface | Shell | Primary nav | Always in view |
| --- | --- | --- | --- |
| HQ console | `AppShell` desktop | Sidebar groups: Overview (Network dashboard, Branches, Production, Inventory & POs, Sales) · Franchise (Franchisees, Royalties & fees, QA audits, Onboarding) · Admin (Products & recipes, Settings) | `ScopeSwitcher`, ⌘K search, `SyncIndicator`, notifications |
| Franchisee portal | `AppShell` desktop | My branches, Orders & deliveries, Royalty statements, QA audits, Franchise agreement, Help from HQ | Scope locked to the franchisee |
| Branch tablet | `AppShell` tablet | Production, Shelf, Wastage, Deliveries, Closing | Branch, shift, signed-in person, `SyncIndicator` |
| Area-manager app | `AppShell` mobile | Visits, Branches, Audits, Tasks, Me | Title + branch, compact sync |

- Use at most 7 items per nav group. Badges show counts that need the viewer's action.
- The page title, breadcrumbs and every export header repeat the current scope ("South Luzon › Batangas").
- ⌘K / Ctrl+K opens `CommandPalette` from anywhere on desktop. On tablet and mobile, search sits in the page.

## Role-based data visibility

The scope decides **which rows** a role sees and the role decides **which fields and actions**. The API enforces both. The UI reflects them with `Can`, locked `ScopeSwitcher` levels and hidden nav.

| Data | HQ Exec | Franchise Mgr | Area Mgr / FBC | Franchisee Owner | Branch Supervisor | Baker | Cashier / Crew | Commissary | QA Auditor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Network sales & KPIs | All | All | Their areas | Own branches + network averages | Own branch | — | — | — | Read |
| Other franchisees' figures | All | All | Their areas | **Never** (anonymised ranks only) | — | — | — | — | — |
| Royalty statements & fees | All | All, can adjust | Read | Own, pays | — | — | — | — | — |
| Recipes / BOM & food cost | All | Read | Read | Recipes yes, HQ cost no | Recipes | Recipes | — | Recipes | Read |
| Bake plan & batches | Read | Read | Their areas | Own | Edit | Edit own batches | — | — | Read |
| Wastage log | All | All | Their areas | Own | Edit | Log | Log | Bad orders | Read |
| POs & deliveries | All | Read | Approve in area | Own | Submit | — | — | Confirm, deliver | — |
| QA audits | All | All | Run in area | Own results | Own results | — | — | — | Run all |
| Employees & shifts | Aggregate | — | Their areas | Own staff | Own branch | Self | Self | — | — |
| Branch lifecycle (suspend, close) | Decide | Recommend | Recommend | Read | — | — | — | — | Recommend |

When an action is outside a role, **disable it with a reason** (`Can`) if the person might reasonably request it, and **hide it** if it is never theirs.

## CRUD

- **List** is a `DataTable` with a `FilterBar`, saved views and Export. **Detail** opens in a `Drawer` from the row, or on a full page for complex records (Franchisee, Branch).
- **Create** uses a page for multi-section records, a `Drawer` for short ones and a `Modal` only for 1–3 fields.
- **Edit** happens inline in tables for single numbers (targets, yields, with Enter/F2). Everything else uses the drawer form with Save / Cancel. Unsaved changes prompt on close.
- **Delete** is soft by default (Archive), with Undo in a `Toast`. Hard delete only for drafts, and through a destructive confirmation.

## Multi-step wizard: new franchisee onboarding

Steps are shown with `ApprovalTimeline orientation="horizontal"` and a `ProgressBar`. Each step saves as a draft, and people can leave and return.

| # | Step | Owner | Exit criteria | Status after |
| --- | --- | --- | --- | --- |
| 1 | Application | Applicant + Franchise Mgr | Profile, financial capacity, ID docs (`FileUpload`) | Prospect |
| 2 | Site approval | Franchise Mgr → HQ Exec | Site photos, foot-traffic data, lease draft; approve or return with notes | Prospect |
| 3 | Agreement | Legal + Applicant | Signed Franchise Agreement (term, renewal, franchise / royalty / marketing fees) | Signed |
| 4 | Training | Area Mgr / FBC | Owner and crew training checklist, baker certification | Signed |
| 5 | Pre-opening | Area Mgr | Fit-out, equipment, first commissary PO, POS set-up, pre-opening QA audit ≥ 80% | Pre-opening |
| 6 | Grand opening | Franchise Mgr | Opening date, launch promo, first-week bake plan | Open |

Rules: one primary button ("Continue to Site approval"). Back never loses data. Each step shows who approves it and the SLA. A returned step reopens with the reviewer's note on top.

## Approvals

- Every approvable record (PO, royalty waiver, site approval, price change) shows an `ApprovalTimeline` with the current step, owner and SLA. Breaches appear in `danger-fg` with the word "breached".
- The approver's actions are **Approve**, **Return with note** (requires a note) and **Reject** (requires a reason, with a destructive confirmation). Approving money needs a connection.
- Queues use a `DataTable` filtered to "Waiting on me", oldest first, with bulk approve only for low-risk types (POs under the area limit).

## Bulk operations

- Selecting rows replaces the toolbar with the bulk bar: count, actions and Clear. Select-all selects the filtered set and says so: "Select all 214 matching branches".
- Actions outside the role stay visible and locked, with a reason.
- Long jobs run in the background, show a `Toast` with progress, and post a notification with a results link (n succeeded, n failed and why).

## Search and filter

- Use one `FilterBar` per list, above the data. Filters and sort live in the URL. Saved views store them under a name.
- Search matches name, code and area. Result counts update live.
- The empty result gives an `EmptyState kind="no-results"` with "Clear filters".

## Role dashboards

| Role | Lands on | Top of the page |
| --- | --- | --- |
| HQ Executive | Network dashboard | Net sales MTD, ADS per branch, SSSG, wastage %, QA; branches needing attention; approvals waiting |
| Franchise Manager | Franchise pipeline | Onboarding by stage, overdue royalties, renewals in 90 days, audit failures |
| Area Manager / FBC | Today's visits (mobile) | Visit route, open corrective actions, area KPIs vs target |
| Franchisee Owner | My branches | Sales vs last year per branch, statement due, audit results, deliveries |
| Branch Supervisor | Production (tablet) | Bake board, shelf freshness, wastage today, deliveries due, shift checklist |
| Baker | Bake board | Next batch, proof/bake timers, log yield |
| Cashier / Crew | Shelf + wastage | Freshness on shelf, log wastage, day-old tray |
| Commissary / Supplier | Orders | POs to confirm by cut-off, deliveries today, bad-order claims |
| QA Auditor | Audit calendar | Due audits, failing branches, open findings |

## Form validation

- Validate on blur, and again on submit. Never block typing. Keep the user's input on error.
- Errors say what to do: "TIN needs 12 digits: 000-000-000-000". On submit, a summary `Banner` lists the errors and links to each field, and focus moves to the first one.
- Required fields carry `*`. Mark the rare optional field "(optional)" when most fields are required.
- Money uses a `₱` prefix with 2 decimals on statements and none on targets. Quantities use a `QuantityStepper` with a unit.

## Notifications

| Channel | Use | Example |
| --- | --- | --- |
| `Toast` | Result of the user's own action | "Batch B-0412 marked Ready · Undo" |
| `Banner` | A condition on this page that persists | "You're offline", "Royalty for November is overdue" |
| Bell inbox | Things that need someone's action later | "PO-2026-00412 waiting for your approval" |
| Push (mobile) / SMS | Time-critical, opt-in | "Stock-out at STB-01: Pandesal" |

Notifications carry the scope ("STB-01") and a deep link. Bundle repeats into one ("3 POs waiting"). Quiet hours follow the branch's opening hours.

## Offline and sync conflicts

- **Offline-first** on tablet and mobile. Reads come from the local store. Writes go to a queue with a device timestamp, and the `SyncIndicator` shows the pending count.
- Allowed offline: batches, yields, wastage, shelf counts, delivery receiving, audit answers and photos. Needs a connection: payments, approvals, price and permission changes. Those show "Needs connection" instead of failing.
- On reconnect the queue replays in order. **Conflicts** (the same field changed on two devices) turn the row `danger-bg`. The indicator changes to "Sync conflict · Review", which opens a `Drawer` with both values, who made them and when. The default resolution is the later timestamp. The other value is always kept in the `AuditLog`.
- Never lose data: a failed sync keeps the queue and offers Retry.

## Empty, loading and error

- **Loading:** a skeleton on first load (> 300 ms). On refresh, keep the data and show a spinner in the card header. Over 10 s, add "Still loading… the branch connection is slow."
- **Empty:** use the `EmptyState` kind that fits: first-use (teach and act), no-results (clear filters), done (celebrate).
- **Error:** say what failed, reassure ("Your data is safe"), and offer Retry. Card errors stay in the card, so the rest of the page keeps working.
- **Partial data:** a KPI computed on incomplete data gets a footnote ("18 of 20 branches reported").

## Destructive confirmations

- Name the object and the consequence: "Suspend Laoag – Rizal St? Orders, deliveries and POS sync stop at the end of today's shift."
- The `danger` button repeats the verb ("Suspend branch"). The safe choice ("Keep open") is the ghost button.
- Irreversible actions (close a branch, delete a franchisee) need type-to-confirm (the code, e.g. `LAO-12`) and a reason, which goes to the `AuditLog`.
- Prefer undo over confirm for reversible actions (archive, mark ready).

## Print and export

- **Royalty statement** (A4 portrait) has a letterhead with the logo and HQ details, the statement ID, period, franchisee and agreement, a fees-by-branch table with totals, the amount-due computation, payment instructions and a footer with page n of N and the generated time. On screen, nav and buttons hide in print (`@media print`), and table headers repeat on each page.
- **Daily production sheet** (A4 landscape, from the bake board) has the branch, date, shift and baker, then a table per oven of batch, product, planned qty, proof time, bake time and actual yield (blank for handwriting), the freshness window per product, and sign-off lines.
- **Exports:** CSV (raw, unformatted numbers, ISO dates), Excel (formatted, one sheet per table, scope in the first rows) and PDF (print layout). File names carry scope and period: `royalty-statement_STB-ventures_2026-11.pdf`.
