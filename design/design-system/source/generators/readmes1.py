# Component guideline content. Each entry renders to components/<Comp>/README.md
FOCUS = "2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed."
D = {}
def C(name, summary, *, use=None, avoid=None, anatomy=None, variants=None, sizes=None, states=None, keys=None, aria=None, do=None, dont=None, code=None, provides=None, tw=None):
    D[name] = dict(summary=summary, use=use, avoid=avoid, anatomy=anatomy, variants=variants, sizes=sizes, states=states, keys=keys, aria=aria, do=do, dont=dont, code=code, provides=provides, tw=tw)

C('Button', "Triggers an action; the primary variant marks the one thing a view is for.",
  use="Submitting, saving, starting a batch, paying. Use `link` for navigation that reads as text.",
  avoid="Navigation between pages (use a link), toggles (use `Switch` or `SegmentedControl`).",
  anatomy=["Container (`button-*-bg`, `radius-md`)", "Optional leading icon (Lucide, 18px)", "Label: verb first, sentence case", "Optional trailing icon (chevron for menus)", "Spinner replaces the leading icon while loading"],
  variants=[("primary", "`button-primary-bg` / `button-primary-fg`. At most one per view."), ("secondary", "`button-secondary-bg` with a `button-secondary-border` outline."), ("ghost", "No fill; `button-ghost-bg-hover` on hover. Toolbars, cancel."), ("danger", "`button-danger-bg`. Only inside a confirmation, never as the first step."), ("link", "`ink-link`, underlined. Inline actions in text.")],
  sizes=[("sm", "28px (`control-h-compact`): dense tables, filter bars."), ("md", "36px (`control-h-comfortable`): default."), ("lg", "48px (`control-h-touch`): tablet and mobile; hit area never under `touch-target-min`.")],
  states={"hover": "Fill steps to `button-primary-bg-hover` (primary) or `surface-sunken` (secondary).", "focus": FOCUS, "active": "`action-primary-pressed` and a 1px press-down.", "disabled": "`surface-sunken` fill, `ink-disabled` label, `cursor: not-allowed`. Prefer `Can` with a reason over a silent disable.", "loading": "Spinner replaces the icon, label stays, `aria-busy`, width does not jump.", "error": "Buttons don't show errors; the form or a toast does.", "read-only": "Not rendered. Remove actions the user cannot take.", "skeleton": "`Skeleton` 36px × label width.", "offline": "Writes still work and queue; label may change to \"Save offline\" with the `cloud-off` icon."},
  keys="Enter and Space activate. Tab order follows reading order.",
  aria="Native `<button>`. Icon-only buttons need `label` (see `IconButton`). Loading sets `aria-busy`; locked sets `aria-disabled` so it stays focusable and the tooltip explains why.",
  do=["\"Approve batch\", \"Pay ₱210,620.48\": verb + object", "One primary per view; the rest secondary or ghost", "Put the primary action last in a button row (right)"],
  dont=["\"OK\", \"Submit\", \"Click here\"", "Two red buttons side by side", "Disable without saying why"],
  code='<P.Button icon="plus">New bake plan</P.Button>\n<P.Button variant="secondary" icon="download">Export</P.Button>\n<P.Button loading>Submitting…</P.Button>',
  provides="`children` (label), optional `icon`, `iconRight`, `variant`, `size`, `loading`, `disabled`, `fullWidth`, and any `<button>` attribute.",
  tw='shadcn `<Button>` with `className="h-control rounded bg-button-primary-bg text-button-primary-fg hover:bg-button-primary-bg-hover"`')

C('IconButton', "A square button with only an icon; always carries an accessible label.",
  use="Toolbars, row actions (`ellipsis`), close buttons, print.", avoid="Primary actions: they need words.",
  anatomy=["Square container (same height as `Button` size)", "Icon 16/20/24px", "Optional count badge (`action-primary` dot with number)"],
  variants=[("ghost", "Default. Toolbars and table rows."), ("secondary", "Outlined, when it must stand alone on a busy surface.")],
  sizes=[("sm", "28px"), ("md", "36px"), ("lg", "48px. Touch density forces a 44px minimum.")],
  states={"hover": "`button-ghost-bg-hover` fill.", "focus": FOCUS, "active": "`state-pressed` fill.", "disabled": "`ink-disabled` icon.", "loading": "Swap to `Spinner` inside the same square.", "error": "n/a", "read-only": "Hide.", "skeleton": "Square `Skeleton` with `radius-md`.", "offline": "Unchanged."},
  keys="Enter / Space.", aria="`label` becomes `aria-label`; pair with a `Tooltip` showing the same words on hover and focus. Badge count is announced in the label (\"Notifications, 4 unread\").",
  do=["Label says the action and object: \"More actions for STB-01\""], dont=["Use an icon whose meaning isn't obvious without a tooltip for a destructive action"],
  code='<P.IconButton icon="printer" label="Print production sheet" />', provides="`icon`, `label` (required), `variant`, `size`, `badge`.")

C('Menu', "A list of actions opened from a button; used for overflow and row actions.",
  use="3–8 related actions on one object (PO, branch, batch).", avoid="Choosing a value (use `Select`/`Combobox`), navigation trees.",
  anatomy=["Trigger (any `Button`/`IconButton`)", "Menu panel (`surface-raised`, `shadow-2`, `radius-lg`)", "Items: icon + label + optional hint", "Separators", "Locked items show a lock with the reason"],
  states={"hover": "`state-hover` fill and a 2px `focus-ring` inset bar.", "focus": "Same as hover (roving focus).", "active": "Item fires and the menu closes.", "disabled": "`ink-disabled`, lock icon carries the reason.", "loading": "Not used; open instantly.", "error": "n/a", "read-only": "Omit write actions.", "skeleton": "n/a", "offline": "Server-only actions (Approve) disabled with \"Needs connection\"."},
  keys="↓ or Enter/Space on the trigger opens and focuses the first item. ↑/↓ move, Home/End jump, Enter selects, Esc or Tab closes and returns focus to the trigger.",
  aria="Trigger: `aria-haspopup=\"menu\"`, `aria-expanded`, `aria-controls`. Panel `role=\"menu\"`, items `role=\"menuitem\"`, separators `role=\"separator\"`.",
  do=["Put destructive items last, after a separator, in `danger-fg`"], dont=["Nest menus", "Hide the only way to do a task inside a menu"],
  code="<P.Menu label=\"Actions for PO-2026-00412\" trigger={<P.IconButton icon=\"ellipsis\" label=\"Actions\" />}\n  items={[{ label: 'Duplicate', icon: 'copy' }, { separator: true }, { label: 'Cancel PO', icon: 'circle-x', tone: 'danger' }]} />",
  provides="`trigger` element, `items` ({label, icon, hint, onSelect, disabled, reason, tone} | {separator}), `label`, `align`.")

C('Can', "Permission-aware wrapper: shows an action, disables it with the reason, or hides it, based on the viewer's role.",
  use="Every action whose availability depends on role or scope (approve, suspend, edit price, view royalties).",
  anatomy=["The wrapped action", "Lock icon replaces its icon when not allowed", "Tooltip with the reason and who can do it"],
  variants=[("disable", "Default. The user can see the action exists and learns who to ask."), ("hide", "For actions entirely outside a role (a cashier never sees price editing)."), ("read-only", "Fields render with `readOnly` and the lock affordance (see `TextField`).")],
  states={"hover": "Tooltip opens with the reason.", "focus": "Stays focusable (`aria-disabled`, not `disabled`) so keyboard users get the reason.", "active": "Click is swallowed.", "disabled": "This is the disabled state: lock icon + muted label.", "loading": "While the role is resolving, render a `Skeleton`, never a flash of the enabled action.", "error": "If permission can't be resolved, fail closed (disabled with \"Couldn't check your access\").", "read-only": "See variant.", "skeleton": "As loading.", "offline": "Use the last cached permission set; server-checked actions show \"Needs connection\"."},
  keys="Locked actions stay in the Tab order.", aria="`aria-disabled=\"true\"` plus a tooltip referenced by `aria-describedby`.",
  do=["Name the role and a person: \"Royalty waivers need a Franchise Manager.\""], dont=["Rely on the client alone: the API enforces the same rule", "Disable with no reason"],
  code='<P.Can allowed={user.can("royalty.waive")} reason="Royalty waivers need a Franchise Manager." request="Request approval from Jun Villanueva">\n  <P.Button>Approve royalty waiver</P.Button>\n</P.Can>',
  provides="`allowed` (boolean from your permission service), `reason`, optional `request`, `mode`.")

C('TextField', "Single- or multi-line text entry with label, hint and error.",
  anatomy=["Label (13px/600, above)", "Required asterisk in `danger-fg` or \"(optional)\"", "Field: `input-bg`, `input-border`, `radius-md`", "Optional icon, prefix (₱) or suffix (pcs)", "Hint or error below; error replaces hint"],
  variants=[("text", "Default."), ("multiline", "`multiline` + `rows`: findings, notes."), ("affix", "`prefix=\"₱\"` for money, `suffix=\"pcs\"` for units.")],
  sizes=[("sm", "28px, filter bars."), ("md", "Follows density."), ("touch", "48px, 16px text: tablet and mobile.")],
  states={"hover": "Border `input-border-hover`.", "focus": "Border and 1px ring in `focus-ring`.", "active": "As focus.", "disabled": "`input-bg-readonly`, `ink-disabled`, no hover.", "loading": "Inline 14px spinner after the value (async validation).", "error": "`input-border-invalid`, `aria-invalid`, message with icon in `danger-fg` says how to fix.", "read-only": "Dashed `border-strong`, `input-bg-readonly`, lock icon. Value stays selectable.", "skeleton": "Label bar + 36px block.", "offline": "Editable; value is queued. Show the row-level pending marker, not a field error."},
  keys="Standard text editing. Enter submits single-line forms.",
  aria="`<label for>`, `aria-describedby` points at hint or error, `aria-invalid` when in error, `required` when required.",
  do=["Validate on blur, not on every keystroke", "Error text tells the fix: \"TIN needs 12 digits: 000-000-000-000\""], dont=["Placeholder as the only label", "Red text without an icon"],
  code='<P.TextField label="Monthly sales target" prefix="₱" inputMode="decimal" />\n<P.TextField label="TIN" error="TIN needs 12 digits: 000-000-000-000" />',
  provides="`label`, `value`/`onChange` (or uncontrolled), `hint`, `error`, `required`, `optional`, `prefix`, `suffix`, `icon`, `loading`, `readOnly`, `disabled`, `multiline`, `size`.")

C('Select', "Native dropdown for short, known lists.",
  use="Up to ~15 options that don't need search: branch type, payment method, oven.", avoid="Branches, products, suppliers (use `Combobox`).",
  anatomy=["Label", "Native `<select>` styled as a field", "Chevron"],
  states={"hover": "`input-border-hover`.", "focus": "`focus-ring` border + ring.", "active": "Native list.", "disabled": "As `TextField`.", "loading": "Disable and show \"Loading…\" as the placeholder option.", "error": "As `TextField`.", "read-only": "Rendered disabled with the read-only fill.", "skeleton": "36px block.", "offline": "Options come from the cached list."},
  keys="Native: arrows, type-to-select, Alt+↓ opens.", aria="Native semantics; label via `<label for>`.",
  do=["Use a placeholder option only when there's no sensible default"], dont=["Use for yes/no (use `Switch` or `RadioGroup`)"],
  code="<P.Select label=\"Branch type\" options={['Kiosk', 'Inline', 'Standalone']} defaultValue=\"Standalone\" />",
  provides="`label`, `options` (strings, {value,label}, or groups), `value`/`onChange(value)`, `placeholder`, `error`, `disabled`, `readOnly`.")

C('Combobox', "Searchable single-select for long lists such as branches, products and suppliers.",
  anatomy=["Label", "Input with search icon", "Listbox (`surface-raised`, `shadow-2`)", "Option: label + meta (code) + check when selected", "Empty message with a hint"],
  states={"hover": "Option gets `state-hover` and the active bar.", "focus": "Input ring; active option tracked with `aria-activedescendant`.", "active": "Enter commits.", "disabled": "As `TextField`.", "loading": "Spinner in the field and \"Searching…\" row while remote results load.", "error": "As `TextField`.", "read-only": "Render the selected label as read-only text field.", "skeleton": "36px block.", "offline": "Searches the cached list; remote-only results show \"Connect to search all branches\"."},
  keys="Type to filter. ↓/↑ move, Enter selects, Esc closes (second Esc clears the query).",
  aria="WAI-ARIA 1.2 combobox: input `role=\"combobox\"`, `aria-expanded`, `aria-controls`, `aria-autocomplete=\"list\"`, `aria-activedescendant`; list `role=\"listbox\"`, options `role=\"option\"` + `aria-selected`.",
  do=["Match on name, code and area: \"STB\", \"Batangas\""], dont=["Use for fewer than ~8 options"],
  code='<P.Combobox label="Branch" options={branches.map(b => ({ value: b.id, label: b.name, meta: b.id, keywords: b.area }))} />',
  provides="`options` ({value,label,meta,keywords}), `value`/`onChange`, `label`, `placeholder`, `emptyText`, `renderOption`.")

C('DateRangePicker', "Picks a reporting period: presets first, calendar second, optional last-year comparison.",
  anatomy=["Trigger field: preset name in bold + date span", "Popover: presets list | month calendar grid", "Compare toggle", "Footer: day count, Cancel, Apply"],
  states={"hover": "Day cells `state-hover`; range preview follows the pointer.", "focus": "Roving focus inside the grid; `is-today` outline.", "active": "Edges in `action-primary`, in-range days `brand-soft`.", "disabled": "Future days disabled (`ink-disabled`).", "loading": "n/a", "error": "\"End date is before start\" under the field.", "read-only": "Trigger shows the period with the lock affordance.", "skeleton": "Field block.", "offline": "Works; data for the range may be cached (the page says so)."},
  keys="Arrows move by day/week, Enter picks, Esc closes. Presets are buttons in Tab order.",
  aria="Trigger `aria-haspopup=\"dialog\"`; calendar `role=\"grid\"` with full date `aria-label` per day; selected days `aria-selected`.",
  do=["Default HQ views to Month to date; branch views to Today"], dont=["Allow future dates for actuals"],
  code="<P.DateRangePicker label=\"Reporting period\" today={new Date()} compare={cmp} onCompareChange={setCmp} />",
  provides="`value`/`onChange({from,to})`, `today`, `presets`, `compare`/`onCompareChange`.")

C('Checkbox', "Independent on/off choices, with an indeterminate state for partial selection.",
  anatomy=["18px box (24px in touch)", "Check or dash in `control-checked-fg` on `control-checked-bg`", "Label and optional description"],
  sizes=[("default", "18px."), ("touch", "24px box, 44px row.")],
  states={"hover": "Border `input-border-hover`.", "focus": FOCUS, "active": "Check animates in (`duration-fast`).", "disabled": "Sunken fill, `ink-disabled` label.", "loading": "n/a", "error": "Box border `danger-fg`; message below the group.", "read-only": "Render as a disabled checkbox plus text \"Locked\".", "skeleton": "18px square + label bar.", "offline": "Unchanged."},
  keys="Space toggles.", aria="Native `<input type=\"checkbox\">`; `indeterminate` set via the DOM; description linked with `aria-describedby`.",
  do=["Positive labels: \"Include day-old sales\""], dont=["Use for actions that apply instantly (use `Switch`)"],
  code='<P.Checkbox label="All Batangas branches" checked={all} indeterminate={some} onChange={setAll} />',
  provides="`label`, `description`, `checked`/`onChange(checked)`, `indeterminate`, `disabled`, `error`, `size`.")

C('RadioGroup', "One choice from 2–5 options that should all stay visible.",
  anatomy=["Legend", "Radio dot + label + optional description per option"], variants=[("vertical", "Default."), ("horizontal", "Short labels like Pass / Fail / N/A.")],
  states={"hover": "Dot border `input-border-hover`.", "focus": "Ring on the dot.", "active": "Dot fills `control-checked-bg`.", "disabled": "Per option or whole group.", "loading": "n/a", "error": "Message under the group in `danger-fg`.", "read-only": "Show only the chosen value as text.", "skeleton": "Rows of dot + bar.", "offline": "Unchanged."},
  keys="Tab enters the group, arrows move and select.", aria="`<fieldset>` + `<legend>`, native radios sharing a `name`.",
  do=["Pre-select the most common safe choice"], dont=["More than 5 options (use `Select`)"],
  code="<P.RadioGroup label=\"Royalty basis\" defaultValue=\"net\" options={[{ value: 'gross', label: 'Gross sales' }, { value: 'net', label: 'Net sales' }]} />",
  provides="`label`, `options`, `value`/`onChange`, `orientation`, `error`, `disabled`.")

C('Switch', "Turns a setting on or off immediately.",
  anatomy=["Track 36×20 (52×30 touch)", "Thumb with a check when on", "Label + optional description"],
  states={"hover": "n/a", "focus": FOCUS, "active": "Thumb slides (`duration-base`).", "disabled": "`opacity-disabled`.", "loading": "Spinner in the thumb while saving; `aria-busy`.", "error": "Revert to the previous position and show a toast.", "read-only": "Disabled with \"Set by HQ\" description.", "skeleton": "Pill block.", "offline": "Setting queues; description says \"Applies when synced\"."},
  keys="Space or Enter toggles.", aria="`<button role=\"switch\" aria-checked>`, labelled by its visible label.",
  do=["Labels describe the on state: \"Accept GCash\""], dont=["Use inside forms that need a Save button (use `Checkbox`)"],
  code='<P.Switch label="Accept GCash" checked={on} onChange={setOn} description="Applies to all counters at STB-01" />',
  provides="`label`, `description`, `checked`/`onChange`, `loading`, `disabled`, `size`.")

C('SegmentedControl', "Switches between 2–5 views or modes of the same thing.",
  anatomy=["Sunken track", "Options: label (+icon); selected option raised on `surface` with `shadow-1`"], variants=[("neutral", "Default."), ("tone", "Options may carry `tone: success | danger | neutral` (audit Pass / Fail / N/A) so the selected state reads at a glance.")], sizes=[("default", "Follows density."), ("touch", "44px options that fill the width.")],
  states={"hover": "Label to `ink`.", "focus": FOCUS, "active": "Selected option raised.", "disabled": "Whole control at `opacity-disabled`.", "loading": "n/a", "error": "n/a", "read-only": "Show only the selected label.", "skeleton": "Pill block.", "offline": "Unchanged."},
  keys="Tab to the group, arrows move and select (roving tabindex).", aria="`role=\"radiogroup\"` with `role=\"radio\"` options and `aria-checked`.",
  do=["Period switches (Today / Week / Month), density, chart view"], dont=["Use as primary navigation (use `Tabs`)"],
  code="<P.SegmentedControl label=\"Period\" value={p} onChange={setP} options={[{ value: 'day', label: 'Today' }, { value: 'mtd', label: 'Month' }]} />",
  provides="`label`, `options` ({value,label,icon,tone}), `value`/`onChange`, `size`.")

C('QuantityStepper', "Counts pieces, packs, trays or kilos with big ± targets, typed entry and keyboard steps.",
  use="Yields, wastage, delivery counts, PO quantities.",
  anatomy=["− button", "Numeric input (tabular, right-aligned)", "Unit", "+ button"], sizes=[("md", "Follows density."), ("lg", "64px tall, 28px digits: flour-dusted hands on the branch tablet.")],
  states={"hover": "Buttons take `state-pressed`.", "focus": "Field border + ring in `focus-ring`.", "active": "Value updates immediately.", "disabled": "Whole control dimmed.", "loading": "n/a", "error": "Border `input-border-invalid`; message explains (\"5 below plan: add a reason\").", "read-only": "Dashed border, buttons disabled (e.g. delivered qty from DR).", "skeleton": "Control-height block.", "offline": "Works; value queues."},
  keys="↑/↓ step, PageUp/PageDown step ×10, Home/End min/max, typing then Enter or blur commits.",
  aria="`role=\"spinbutton\"` with `aria-valuenow/min/max` and `aria-valuetext=\"24 packs\"`. ± buttons are out of the Tab order (mouse/touch shortcuts).",
  do=["Clamp to known limits (can't waste more than is on the shelf)"], dont=["Use for money (use `TextField` with ₱ prefix)"],
  code='<P.QuantityStepper label="Actual yield" value={qty} onChange={setQty} unit="packs" size="lg" />',
  provides="`label`, `value`/`onChange`, `min`, `max`, `step`, `unit`, `size`, `hint`, `error`, `readOnly`.")

C('FileUpload', "Drop zone plus a file list with per-file progress, offline queue and errors.",
  anatomy=["Dashed drop zone with `cloud-upload` icon", "\"Choose files\" link-button and hint (types, size)", "File rows: icon, name, size, progress / status, remove or retry"],
  states={"hover": "Drop zone border `focus-ring`, fill `info-bg` while dragging.", "focus": "Ring on \"Choose files\".", "active": "Per-file `ProgressBar`.", "disabled": "Zone dimmed, button disabled.", "loading": "Row shows progress.", "error": "Row in `danger-bg` with the reason and a retry button.", "read-only": "List only, no zone.", "skeleton": "Zone block.", "offline": "Files queue on the device: row says \"Queued, uploads when online\"."},
  keys="Tab to \"Choose files\", Enter opens the picker. Row actions are buttons.", aria="Hidden native input; list `aria-label=\"Attached files\"`; progress bars labelled with the file name.",
  do=["State limits up front: \"PDF, JPG or PNG up to 10 MB\""], dont=["Reject silently"],
  code='<P.FileUpload label="Site approval documents" files={files} onFiles={add} onRemove={remove} offline={!online} />',
  provides="`files` ({name,size,status,progress,error}), `onFiles(FileList[])`, `onRemove(file)`, `accept`, `offline`.")
