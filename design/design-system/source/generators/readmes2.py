from readmes1 import C, D, FOCUS
NA = "n/a"
def S(**k):
    base = {"hover": NA, "focus": NA, "active": NA, "disabled": NA, "loading": NA, "error": NA, "read-only": NA, "skeleton": NA, "offline": NA}
    base.update({kk.replace('_', '-'): v for kk, v in k.items()}); return base

C('Badge', "A count or a one-word neutral label beside a name.", use="Unread counts, nav counts, \"Kiosk\", \"Company-owned\".", avoid="Lifecycle states (use `StatusPill`).",
  variants=[("neutral", "`neutral-bg` / `neutral-fg`."), ("brand", "Counts that need attention."), ("accent / highlight", "Promo and new-item markers."), ("success / warning / danger / info", "Short qualifiers in tables.")],
  states=S(skeleton="20px pill block.", offline="Counts may be stale; the page-level sync indicator says so."), aria="Counts are included in the parent's accessible name (\"Branches, 22\").",
  do=["99+ for large counts"], dont=["Colour alone for meaning"], code='<P.Badge count={4} tone="brand" />  <P.Badge>Kiosk</P.Badge>', provides="`children` or `count`, `tone`.")

C('StatusPill', "Shows a record's lifecycle or freshness state: one tone, one icon and one word for every state in Pidol's HQ.",
  anatomy=["Pill (`radius-pill`), tone fill and border", "Icon (14px)", "Word"],
  variants=[("Branch", "Prospect → Signed → Pre-opening → Open → Suspended → Closed"), ("Purchase order", "Draft → Submitted → Approved / Rejected → Delivered → Reconciled"), ("Bake batch", "Planned → Proofing → Baking → Ready → Sold out / Day-old"), ("Freshness", "Fresh → Aging → Day-old; Wastage, Bad order"), ("Finance / QA", "Due, Paid, Partially paid, Overdue; Passed, Needs action, Failed"), ("Sync", "Synced, Pending sync, Conflict")],
  sizes=[("sm", "20px: tables."), ("md", "24px: default."), ("lg", "32px: tablet cards.")],
  states=S(skeleton="Pill block.", offline="A `pending` pill can sit next to the record's own status."),
  aria="Text is the label; the icon is decorative. Never rely on the tone: the word is always there. In the bright theme pills get a solid outline.",
  do=["Use the shared `STATUS` map so every screen says the same word"], dont=["Invent per-screen colours or synonyms (\"Live\" vs \"Open\")"],
  code="<P.StatusPill status=\"proofing\" />\n<P.StatusPill status=\"overdue\" size=\"sm\" />", provides="`status` (a key of `Pidols.STATUS`) or custom `tone` + `icon` + `children`; `size`.")

C('Banner', "A page- or section-level message that stays until the situation changes.", use="Offline, overdue payment, stock-out risk, policy change.", avoid="Confirming an action (use `Toast`).",
  anatomy=["Icon", "Title (bold) + body", "Optional action", "Optional dismiss"], variants=[("info", ""), ("success", ""), ("warning", ""), ("danger", "`role=alert`."), ("offline", "Warning palette with `wifi-off`."), ("brand", "Announcements.")],
  states=S(focus="Action and dismiss buttons only.", offline="Use the offline variant once per page, at the top."), aria="`role=\"status\"` (polite) or `role=\"alert\"` for danger.",
  do=["Say what happened and what to do: \"12 entries saved on this tablet and will sync automatically.\""], dont=["Stack more than two banners"],
  code='<P.Banner tone="offline" title="You\'re offline">12 wastage entries are saved on this tablet.</P.Banner>', provides="`tone`, `title`, `children`, `action`, `onDismiss`.")

C('Toast', "A short confirmation after an action, with undo where possible.", anatomy=["`toast-bg` card, `shadow-4`", "Tone icon in `inverse-*`", "Title + one line", "Action (Undo / Retry / Open)", "Dismiss"],
  variants=[("success", "Auto-hides after 5 s."), ("info", "Auto-hides after 5 s."), ("offline", "\"Saved on this tablet\"."), ("danger", "Stays until dismissed; `role=alert`.")],
  states=S(hover="Pauses the auto-hide timer.", focus="Pauses the timer; action reachable by keyboard.", offline="Offline toasts replace success toasts for queued writes."),
  keys="F6 (or the region shortcut) moves focus to the toast region; Esc dismisses the focused toast.", aria="`Toaster` is an `aria-live=\"polite\"` region; danger toasts use `role=\"alert\"`.",
  do=["\"Batch B-0412 marked Ready\" with Undo"], dont=["Put the only copy of an error in a toast that disappears"],
  code="<P.Toaster>\n  <P.Toast tone=\"success\" title=\"Batch B-0412 marked Ready\" action={{ label: 'Undo', onClick: undo }} />\n</P.Toaster>", provides="`tone`, `title`, `description`, `action`, `onDismiss`. Place one `Toaster` per app.")

C('ProgressBar', "Determinate progress, or progress to a target with a 100% marker.", variants=[("brand", "Uploads, onboarding."), ("success / warning / danger", "Progress to target: ≥100% / 90–99% / <90%.")], sizes=[("sm", "6px"), ("md", "8px")],
  states=S(skeleton="Track only."), aria="`role=\"progressbar\"` with value, min, max and a label that includes the meaning (\"108% of target\").",
  do=["Show the number beside it when it matters"], dont=["Use for indeterminate waits (use `Spinner`)"], code='<P.ProgressBar value={108} max={150} marker={100} tone="success" label="108% of target" />', provides="`value`, `max`, `marker`, `tone`, `label`, `showValue`, `size`.")

C('Skeleton', "Placeholder blocks shaped like the content that is loading.", use="First load of cards, tables, KPI tiles (> 300 ms).", avoid="Refreshes of data already on screen (keep the old data, show a spinner in the header).",
  states=S(), aria="`aria-hidden`; the container sets `aria-busy=\"true\"`.", do=["Match the real layout so nothing jumps"], dont=["Animate under `prefers-reduced-motion` (the pulse stops)"],
  code="<P.Skeleton lines={4} />\n<P.KpiTile label=\"Net sales\" loading />", provides="`width`, `height`, `radius`, `lines`.")

C('SyncIndicator', "Says where the data is: saved, syncing, offline with pending changes, in conflict or failed.",
  anatomy=["Pill with icon", "State word", "Detail: pending count or last-synced time", "Action (Retry / Review)"],
  variants=[("online", "`success` palette: \"All changes saved · Last synced 6:41 AM\""), ("syncing", "`info`, spinning icon, items left"), ("offline", "`sync-offline-*`: \"12 changes saved on this tablet\""), ("conflict", "`danger`, Review opens the conflict drawer"), ("error", "`danger`, Retry")],
  states=S(focus="Only the action button.", offline="This is the offline state."), aria="`role=\"status\"`, `aria-live=\"polite\"`: changes are announced once, not every second.",
  do=["Keep it in the header on every screen of the branch tablet"], dont=["Show a spinner without saying what is syncing"], code='<P.SyncIndicator state="offline" pending={12} />', provides="`state`, `pending`, `lastSynced`, `onRetry`, `onResolve`, `compact`.")

C('Tooltip', "A short explanation on hover or keyboard focus.", use="Metric definitions, icon-button names, why an action is locked.", avoid="Anything the user must read to finish a task.",
  anatomy=["`tooltip-bg` bubble, `radius-sm`", "Text ≤ 2 lines"], states=S(hover="Opens after 400 ms.", focus="Opens immediately.", disabled="Wrap disabled actions in `Can` so they stay focusable."),
  keys="Esc closes.", aria="`role=\"tooltip\"`, referenced from the trigger with `aria-describedby`. Stays open while hovered (WCAG 1.4.13).",
  do=["\"Sell-through = sold ÷ baked, same day\""], dont=["Interactive content inside (use `Popover`)"], code='<P.Tooltip content="Sell-through = sold ÷ baked, same day"><P.IconButton icon="info" label="About sell-through" /></P.Tooltip>', provides="`content`, one focusable child, `side`.")

C('Popover', "A non-modal panel anchored to a trigger for quick edits and pickers.", anatomy=["Trigger", "Panel: `surface-raised`, `radius-lg`, `shadow-2`", "Optional title", "Content (fields, actions)"],
  states=S(focus="First field gets focus on open.", offline="Same as the content inside."), keys="Enter/Space toggles; Esc closes and returns focus to the trigger; click outside closes.",
  aria="Trigger `aria-haspopup=\"dialog\"`, `aria-expanded`, `aria-controls`; panel `role=\"dialog\"` labelled by its title.", do=["Keep to one small task"], dont=["Nest popovers", "Put destructive confirmations in one (use `Modal`)"],
  code='<P.Popover title="Freshness window" trigger={<P.Button variant="secondary">Edit window</P.Button>}>{(close) => …}</P.Popover>', provides="`trigger`, `title`, `children` (node or `close => node`), `open`/`onOpenChange`, `align`, `width`.")

C('Modal', "A focus-trapped dialog for confirmations and short, blocking forms.", use="Destructive confirmations, submit-for-approval, short forms that must finish before continuing.", avoid="Long forms (use a page or `Drawer`).",
  anatomy=["Scrim (`scrim`)", "Panel: `surface-raised`, `radius-xl`, `shadow-3`", "Danger glyph (destructive only)", "Title (Fraunces 22) + description", "Body", "Footer on `surface-sunken`: secondary left, primary right"],
  variants=[("default", ""), ("danger", "`role=alertdialog`, danger glyph, `danger` primary button.")], sizes=[("sm", "400px"), ("md", "520px"), ("lg", "720px")],
  states=S(focus="Focus moves into the dialog and is trapped; returns to the trigger on close.", loading="Primary button loading; dialog stays open.", error="Banner inside the body; keep the user's input.", offline="Primary may say \"Save offline\"; server-only actions disabled with reason."),
  keys="Tab cycles inside; Esc closes (unless `dismissible={false}`).", aria="`role=\"dialog\"` / `alertdialog`, `aria-modal`, `aria-labelledby`, `aria-describedby`.",
  do=["Name the object and the consequence: \"Suspend Laoag – Rizal St?\"", "Type-to-confirm for irreversible actions"], dont=["\"Are you sure?\"", "Two primary buttons"],
  code='<P.Modal open={open} onClose={close} tone="danger" title="Suspend Laoag – Rizal St?" description="Orders and POS sync stop at the end of today\'s shift."\n  footer={<><P.Button variant="ghost" onClick={close}>Keep open</P.Button><P.Button variant="danger">Suspend branch</P.Button></>} />',
  provides="`open`, `onClose`, `title`, `description`, `children`, `footer`, `tone`, `size`, `dismissible`. `inline` renders without the overlay for docs.")

C('Drawer', "A side sheet for detail and edit without leaving the list.", anatomy=["Scrim", "Sheet from the right (or left), `shadow-3`", "Header: title, subtitle, close", "Scrolling body", "Sticky footer actions"], sizes=[("width", "360–560px; full width below `bp-md`.")],
  states=S(focus="Trapped inside; returns to the row on close.", loading="Skeleton body.", error="Inline banner.", offline="As `Modal`."), keys="Esc closes.", aria="`role=\"dialog\"`, `aria-modal`, labelled by the title.",
  do=["Open from a table row to edit that record"], dont=["Open a drawer from a drawer"], code='<P.Drawer open={!!batch} onClose={close} title="Batch B-0413" footer={…}>…</P.Drawer>', provides="`open`, `onClose`, `title`, `subtitle`, `children`, `footer`, `side`, `width`.")

C('CommandPalette', "⌘K / Ctrl+K: jump to any branch, record or action from anywhere; role-aware.", anatomy=["Search input (56px)", "Grouped results: Branches, Records, Actions", "Item: icon, label, hint, shortcut, lock if not allowed", "Footer with key hints"],
  states=S(hover="Active item `brand-soft`.", focus="Input keeps focus; active item via `aria-activedescendant`.", loading="\"Searching…\" row for remote results.", error="\"Search is unavailable. Recent items still work.\"", offline="Searches cached branches and recent records only; says so."),
  keys="⌘K / Ctrl+K opens, ↑/↓ move, Enter opens, Esc closes.", aria="Dialog containing a combobox + listbox (`role=option`, `aria-selected`).",
  do=["Show actions the role cannot take as locked, with a reason"], dont=["Use it as the only route to a feature"],
  code='<P.CommandPalette open={open} onClose={close} groups={groups} onSelect={go} />', provides="`open`, `onClose`, `groups` ([{label, items:[{id,label,icon,hint,shortcut,disabled,reason}]}]), `onSelect`.")

C('AppShell', "The frame of every surface: desktop sidebar, branch-tablet top bar, or mobile tab bar.",
  variants=[("desktop", "HQ and franchisee portal: sidebar (`shell-sidebar`) with role-filtered groups, header with `ScopeSwitcher`, `SyncIndicator`, notifications, ⌘K search."), ("tablet", "Branch back-office: brand + branch + shift, big nav tabs (52px), sync and the signed-in baker."), ("mobile", "Area-manager app: top bar with title and compact sync, bottom tab bar (5 items, 56px).")],
  states=S(focus=FOCUS, loading="Skeleton content area; the shell renders first.", error="Full-page `EmptyState kind=error` inside the content area.", offline="Header shows `SyncIndicator` offline; content stays usable."),
  keys="Skip link to main content first in Tab order; ⌘K opens search.", aria="`<aside>` + `<nav aria-label=\"Primary\">`, `aria-current=\"page\"` on the active item, `<main>` for content.",
  do=["Show only the nav items a role can use; lock (don't hide) items a role may request"], dont=["More than 7 items in a nav group"],
  code='<P.AppShell logoSrc={logo} nav={nav} active="home" user={me} sync={{ state: \'online\', lastSynced: \'6:41 AM\' }} header={<P.ScopeSwitcher …/>}>…</P.AppShell>',
  provides="`variant`, `nav` (desktop: groups; tablet/mobile: flat items), `active`, `onNavigate`, `header`, `user`, `sync`, `logoSrc`, `title`, `subtitle`.")

C('PageHeader', "The top of a page: eyebrow, Fraunces title, one line of context and the page's actions.",
  anatomy=["Breadcrumbs (optional)", "Eyebrow (`overline`, `ink-brand`)", "Title (`display-m`)", "Description (`ink-muted`, ≤ 72ch)", "Actions (right)", "Meta row (status, agreement, IDs)"],
  states=S(loading="Title stays; meta row skeleton."), aria="Title is the page's `<h1>`.", do=["Put the date or scope in the eyebrow"], dont=["More than three actions (move the rest to a `Menu`)"],
  code='<P.PageHeader eyebrow="Royalty statement" title="November 2026" description="3 branches · due 15 Dec 2026" actions={…} />', provides="`eyebrow`, `title`, `description`, `actions`, `meta`, `breadcrumbs`.")

C('ScopeSwitcher', "Sets the data scope: HQ › Region › Area › Franchisee › Branch. Levels above a user's role are locked.",
  anatomy=["One segment per level: level name (overline) + value + chevrons", "Separator chevrons", "Dashed \"+ Next level\" to drill down", "Lock on levels outside the role"],
  states=S(hover="`state-hover` + border.", focus=FOCUS, active="Current (deepest) segment raised on `surface`.", disabled="Locked segments are static text with a lock.", loading="Segment shows a spinner while counts load.", offline="Uses the cached hierarchy."),
  keys="Each segment is a menu button (see `Menu`).", aria="`<nav aria-label=\"Data scope\">` with an ordered list; each button names level and value.",
  do=["Persist the scope per user and show it on every page title and export"], dont=["Let the scope silently reset when navigating"],
  code="<P.ScopeSwitcher path={[{ level: 'HQ', label: \"Pidol's HQ\" }, { level: 'Region', label: 'South Luzon' }]} options={{ Region: regions, Area: areas }} onChange={(i, o) => …} lockedUntil={0} />",
  provides="`path` ([{level,id,label}]), `options` keyed by level, `onChange(index, option)`, `lockedUntil` (from the user's role).")

C('Tabs', "Switches between sections of one page or views inside a card.", variants=[("line", "Page sections; `brand` underline on the selected tab."), ("pill", "In-card views on a sunken track.")],
  states=S(hover="`state-hover`.", focus=FOCUS, active="Selected: `ink`, underline.", disabled="`ink-disabled`.", loading="Panel skeleton; tabs stay.", offline="Tabs whose data isn't cached show a `cloud-off` icon."),
  keys="Arrows move and select (automatic activation), Home/End jump; Tab moves into the panel.", aria="`role=tablist/tab/tabpanel`, `aria-selected`, `aria-controls`, `aria-labelledby`.",
  do=["Counts in a `Badge`"], dont=["Use tabs for steps (use a wizard)"], code="<P.Tabs label=\"Branch sections\" tabs={[{ id: 'overview', label: 'Overview', content: … }, { id: 'production', label: 'Production', count: 12 }]} />",
  provides="`tabs` ({id,label,icon,count,disabled,content}), `value`/`onChange`, `variant`, `label`.")

C('Breadcrumbs', "Shows where a page sits in the hierarchy.", states=S(hover="Underline.", focus=FOCUS), aria="`<nav aria-label=\"Breadcrumb\">`, ordered list, `aria-current=\"page\"` on the last item.",
  do=["Mirror the scope: Branches › South Luzon › Sto. Tomas – Poblacion"], dont=["Repeat the page title twice"], code="<P.Breadcrumbs items={[{ label: 'Branches', href: '/branches' }, { label: 'STB-01' }]} />", provides="`items` ({label, href}).")

C('Pagination', "Pages through server-paged lists.", use="Transactions, audit logs, invoices.", avoid="Tables where all rows are loaded (use virtualisation in `DataTable`).",
  anatomy=["Range text \"76–100 of 1,284 transactions\"", "Prev / pages / next", "Rows-per-page select"], states=S(hover="`state-hover`.", focus=FOCUS, active="Current page `brand-soft`.", disabled="Prev/next at the ends.", loading="Keep the pager, skeleton the rows.", offline="Only cached pages; others disabled with reason."),
  aria="`<nav aria-label=\"Pagination\">`, `aria-current=\"page\"`, page buttons labelled \"Page 4\".", do=["Keep page size per user"], dont=["Hide the total"],
  code='<P.Pagination page={4} pageCount={52} total={1284} pageSize={25} onPageChange={setPage} onPageSizeChange={setSize} />', provides="`page`, `pageCount`, `total`, `pageSize`, `onPageChange`, `onPageSizeChange`, `itemLabel`.")

C('Card', "The default container: optional eyebrow, title, actions, body and footer.", variants=[("default", "`surface`, `border`, `radius-lg`, `shadow-1`."), ("interactive", "Whole card clickable; hover raises to `shadow-2`."), ("selected", "`brand` border + ring; pair with a check or `aria-pressed`."), ("flush", "`padding=\"none\"` for tables and charts edge to edge.")],
  states=S(hover="Interactive cards only.", focus="Interactive cards: ring on the card.", loading="Skeleton body, header stays.", error="`EmptyState kind=error compact` in the body.", offline="Footer: \"Cached 6:41 AM\"."),
  aria="`<section>` with an `<h3>` title by default; set `as` and `headingLevel` to fit the page outline.", do=["One idea per card"], dont=["Cards inside cards", "Coloured left-border accents"],
  code='<P.Card eyebrow="Today · STB-01" title="Freshness on the shelf" actions={…} footer={…}>…</P.Card>', provides="`title`, `eyebrow`, `subtitle`, `actions`, `children`, `footer`, `interactive`, `selected`, `padding`, `as`, `headingLevel`.")

C('EmptyState', "What to show when there's nothing to show: first use, no results, error, offline, no access, or all done.",
  variants=[("first-use", "`croissant`, brand tint, primary action."), ("no-results", "`search`, neutral, clear-filters action."), ("error", "`triangle-alert`, danger tint, retry; `role=alert`."), ("offline", "`wifi-off`, warning tint."), ("no-access", "`lock`, says who to ask."), ("done", "`circle-check`, success tint: a small celebration.")],
  sizes=[("default", "Page-level, Fraunces title."), ("compact", "Inside cards and tables.")], states=S(), aria="Title is an `<h3>`; error variant is announced.",
  do=["Say what happened, why, and the next step", "Taglish where it's natural: \"All batches logged. Salamat!\""], dont=["Illustrations or mascots for errors"],
  code='<P.EmptyState kind="no-results" title="No branches match" description="Try another area or clear the status filter." action={<P.Button>Clear filters</P.Button>} />', provides="`kind`, `title`, `description`, `action`, `secondaryAction`, `icon`, `compact`.")
