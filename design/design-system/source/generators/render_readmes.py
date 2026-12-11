import os, sys
sys.path.insert(0, '/home/claude/ds/gen')
from readmes4 import D
OUT = '/home/claude/ds/out/project/components'
ORDER = ["hover", "focus", "active", "disabled", "loading", "error", "read-only", "skeleton", "offline"]
def render(name, d):
    L = [f"# {name}", "", d['summary'], ""]
    if d['use'] or d['avoid']:
        if d['use']: L.append(f"**Use it for:** {d['use']}  ")
        if d['avoid']: L.append(f"**Not for:** {d['avoid']}")
        L.append("")
    if d['anatomy']:
        L += ["## Anatomy", ""] + [f"{i+1}. {a}" for i, a in enumerate(d['anatomy'])] + [""]
    if d['variants']:
        L += ["## Variants", "", "| Variant | Use |", "| --- | --- |"] + [f"| `{v}` | {u.replace('|', '\\|')} |" for v, u in d['variants']] + [""]
    if d['sizes']:
        L += ["## Sizes", "", "| Size | Use |", "| --- | --- |"] + [f"| `{v}` | {u} |" for v, u in d['sizes']] + [""]
    if d['states']:
        st = d['states']; rows = [(k, st.get(k, 'n/a')) for k in ORDER]
        L += ["## States", "", "| State | Treatment |", "| --- | --- |"] + [f"| {k} | {v.replace('|', '\\|')} |" for k, v in rows] + [""]
    if d['keys'] or d['aria']:
        L += ["## Keyboard and screen readers", ""]
        if d['keys']: L.append(f"- **Keyboard:** {d['keys']}")
        if d['aria']: L.append(f"- **ARIA:** {d['aria']}")
        L.append("")
    if d['do'] or d['dont']:
        L += ["## Do and don't", ""] + [f"- ✅ {x}" for x in (d['do'] or [])] + [f"- ❌ {x}" for x in (d['dont'] or [])] + [""]
    if d['provides']:
        L += ["## What you provide", "", d['provides'], ""]
    if d['code']:
        L += ["## Code", "", "```jsx", "// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css", "const P = window.Pidols;", d['code'], "```", ""]
    if d.get('tw'):
        L += [f"With shadcn/ui + the Pidol's Tailwind preset: {d['tw']}.", ""]
    return "\n".join(L)
SCREENS = {
 'ScreenHQDashboard': ("HQ Network Dashboard (desktop, HQ Executive): the morning read of the whole network, built only from system components.",
   ["`AppShell` desktop with `ScopeSwitcher` at HQ level", "`PageHeader` with theme and density `SegmentedControl`s (specimen toggles), `DateRangePicker` (Month to date) and Export", "`Banner` warning that names the branches needing attention", "Five primary `KpiTile`s (net sales, ADS per branch, SSSG, wastage, QA) and four secondary (sell-through, stock-out hours, food cost, labor)", "`LineChart` net sales vs last year and target · `BranchMap` sized by sales", "`BarChart` ADS with target and LY ticks · `Heatmap` wastage by region × weekday", "`DataTable` of branches needing attention with bulk actions · approvals `ApprovalTimeline`"],
   ["Every number compares with the same days last year", "Bad-direction metrics (`goodWhen=\"down\"`) turn red when they rise", "Scope persists in the header and in every export"]),
 'ScreenRoyaltyStatement': ("Franchisee Royalty Statement (desktop + print, Franchisee Owner): what is owed, how it was computed, and how to pay.",
   ["`AppShell` desktop (franchisee portal nav) scoped to the franchisee", "`PageHeader` with statement ID, due date, `StatusPill` due, Print / Excel / Pay", "`Banner` explaining the waiver credit", "`KpiTile`s: net sales basis, royalty, marketing fund, amount due", "`DataTable` fees by branch with totals footer (gross → SC/PWD discounts → returns → net → 5% royalty → 2% marketing fund)", "Amount-due summary with VAT and credits, `RadioGroup` payment method, primary Pay", "`ApprovalTimeline` statement history · `AuditLog` of changes", "Print: letterhead appears, nav and buttons hide (`@media print`, A4)"],
   ["Show the formula, not just the total", "Money always with centavos on statements (`format.peso(v, { decimals: 2 })`)", "Rates and fees are [CONFIRM] against the Franchise Agreement"]),
 'ScreenBranchProduction': ("Branch Daily Production & Wastage (tablet landscape, touch density, offline): the baker's morning in one screen.",
   ["`AppShell` tablet: branch, shift, big nav tabs, `SyncIndicator` offline, signed-in baker", "`Banner` offline with pending count", "`KpiTile`s: batches done, yield vs plan, pandesal sold, wastage today", "`BakeBoard` (touch) with the now line; tapping a batch opens its card", "Batch card: `StatusPill` lg, planned vs actual `QuantityStepper` lg, Start baking / Extend proof", "On the shelf: `FreshnessTimer` bars sorted oldest first", "`WastageLogger`: product → quantity → reason"],
   ["Everything works offline; the header always says where the data is", "48px controls, 16px text, bright-theme ready for shop lighting", "Production sheet prints from the card action"]),
 'ScreenStoreVisit': ("Area Manager Store Visit / QA Audit (iOS/Android, touch, one hand): run the audit on the shop floor and leave with corrective actions.",
   ["`AppShell` mobile: title + branch, compact `SyncIndicator`, 5-item tab bar", "Section progress `ProgressBar` and live score `Card` with `StatusPill`", "Section `Tabs` (pill)", "Question cards with toned `SegmentedControl` Pass / Fail / N/A", "A failed item expands: finding, photo, owner `Select`, due date", "Freshness spot-check from the branch tablet's data", "Sticky Save draft / Next section"],
   ["Answers save as you go; works with no signal", "Every Fail needs a finding, a photo and an owner", "Score updates live; pass mark is visible"]),
}
def render_screen(n, s):
    summ, comp, rules = s
    return "\n".join([f"# {n}", "", summ, "", "## Built from", ""] + [f"- {c}" for c in comp] + ["", "## Rules this screen demonstrates", ""] + [f"- {r}" for r in rules] + ["", "Sample data comes from `Pidols.sample` (illustrative figures; replace with live data).", ""])
if __name__ == '__main__':
    n = 0
    for name, d in D.items():
        os.makedirs(f'{OUT}/{name}', exist_ok=True); open(f'{OUT}/{name}/README.md', 'w').write(render(name, d)); n += 1
    for name, s in SCREENS.items():
        open(f'{OUT}/{name}/README.md', 'w').write(render_screen(name, s)); n += 1
    have = {x for x in os.listdir(OUT) if os.path.isdir(f'{OUT}/{x}')}
    print(n, 'readmes; folders without README:', sorted(x for x in have if not os.path.exists(f'{OUT}/{x}/README.md')))
