from readmes2 import C, D, S, FOCUS, NA

C('DataTable', "The workhorse grid: sort, pin and resize columns, select with bulk actions, inline edit, saved views, export, totals and virtualisation.",
  anatomy=["Toolbar: saved views menu, custom tools, Columns popover, Export menu", "Bulk bar replaces the toolbar while rows are selected (count + actions + Clear)", "Sticky header (`table-header-bg`) with sort buttons, pin icon and resize handles", "Pinned left columns with an edge shadow", "Rows (`row-h-*` by density), tabular numbers right-aligned", "Editable cells: dotted underline + pencil on hover", "Sticky totals footer", "Virtualisation note (rows in DOM)"],
  variants=[("selectable", "Checkbox column with select-all / indeterminate."), ("read-only", "`selectable={false}`, no editable columns."), ("plain", "Compact embedded tables (chart table views).")],
  sizes=[("compact", "32px rows: HQ analysis."), ("comfortable", "44px: default."), ("touch", "56px: tablet.")],
  states=S(hover="Row overlay `table-row-hover`.", focus="Cell buttons and header buttons show the ring; the scroll region itself is focusable for keyboard scrolling.", active="Selected rows `table-row-selected` + `aria-selected`.", disabled="Locked bulk actions show a lock and tooltip.", loading="Six skeleton rows; header and toolbar stay; `aria-busy`.", error="Row-level: `danger-bg` row (sync conflict). Table-level: `EmptyState kind=error` in the body.", read_only="Non-editable columns render plain text.", skeleton="As loading.", offline="Edits queue; pending rows get a `warning-solid` left marker; conflicts turn the row `danger-bg` with a Review action."),
  keys="Tab through header sort buttons, resize handles (← → resize by 16px), row checkboxes and editable cells. Enter or F2 edits a cell, Enter saves, Esc cancels. Space toggles a checkbox.",
  aria="Native `<table>` with `<caption>`, `scope=col`, `aria-sort` on sortable headers, `aria-rowcount`/`aria-rowindex` when virtualised, `aria-selected` on selected rows. Bulk bar is a labelled region and announces the count.",
  do=["Right-align numbers; tabular figures; units in the header (\"Net sales ₱\")", "Pin the identifying column", "Totals in the footer, not a fake last row"], dont=["More than ~10 visible columns by default (use the Columns popover)", "Colour a whole row to mean status (use a `StatusPill` cell)"],
  code="<P.DataTable caption=\"Branch performance\" rows={rows} columns={[\n  { key: 'name', header: 'Branch', pin: 'left', sortable: true },\n  { key: 'status', header: 'Status', type: 'status' },\n  { key: 'sales', header: 'Net sales', type: 'money', sortable: true },\n  { key: 'target', header: 'Dec target', type: 'money', editable: true },\n]} bulkActions={[{ label: 'Schedule QA audit', onClick: ids => … }]} views={views} onExport={fmt => …} onEdit={(id, key, v) => …} totals={{ sales: total }} />",
  provides="`rows`, `columns` ({key, header, type: text|number|money|pct|qty|status|date, width, pin, sortable, editable, render, sortValue}), `getRowId`, `selected`/`onSelectedChange`, `sort`/`onSortChange`, `bulkActions` ({label, icon, onClick, allowed, reason, tone}), `views`/`activeView`/`onViewChange`, `onExport(format)`, `onEdit(id, key, value)`, `totals`, `loading`, `height`, `virtualize` (auto above 200 rows), `density`, `rowActions`, `emptyState`.")

C('FilterBar', "One row above the data: search, dimension chips, date range, clear-all and the result count.",
  anatomy=["Search field", "Filter chips: \"Region: South Luzon\" (active chips `brand-soft`)", "Date range", "\"Clear n filters\"", "Result count (live region)", "Optional actions (Export)"],
  states=S(hover="Chip `surface-sunken`.", focus=FOCUS, active="Active chips `brand-soft` + `brand` border.", loading="Result count shows \"Updating…\".", offline="Filters apply to cached data; count says \"(cached)\"."),
  keys="Chips are popover buttons; checkboxes inside.", aria="`role=\"search\"`; result count is `aria-live=\"polite\"`.",
  do=["Put filters in the URL so views can be shared and saved"], dont=["Second filter rows or filter sidebars on the same page"],
  code="<P.FilterBar search={q} onSearch={setQ} activeCount={n} onClear={clear} resultLabel=\"6 of 22 branches\">\n  <P.FilterChip label=\"Region\" options={regions} value={reg} onChange={setReg} />\n</P.FilterBar>",
  provides="`search`/`onSearch`, `children` (FilterChip, DateRangePicker), `activeCount`, `onClear`, `resultLabel`, `actions`. `FilterChip`: `label`, `options` ({value,label,count}), `value`, `onChange`, `single`.")

C('KpiTile', "A headline number with its change versus last year, a sparkline and progress to target.",
  anatomy=["Overline label + info tooltip (definition)", "Value (`num-xl`, tabular)", "Sparkline (current solid, last year dashed grey)", "Delta: arrow icon + signed value + comparison label; green when good, red when bad *by meaning*", "Progress to target with a 100% marker", "Footnote"],
  sizes=[("sm", "22px value: secondary metrics."), ("md", "28px: default."), ("lg", "40px: one hero metric.")],
  states=S(hover="Clickable tiles raise to `shadow-2`.", focus="Clickable tiles show the ring.", loading="Skeleton value and delta.", error="Value \"—\" and footnote \"Couldn't load\" with retry link.", offline="`state=\"stale\"`: sunken fill and a \"cached\" chip with the time."),
  aria="Delta adds hidden \"(favourable)/(unfavourable)\" so meaning never rests on colour. Sparkline has a text label.",
  do=["`goodWhen=\"down\"` for Wastage %, Food cost %, Labor %, Stock-out hours", "Use `format.pts` for changes in a percentage"], dont=["Show a % change of a %: 4.1% → 4.7% is \"+0.6 pts\", not \"+14.6%\""],
  code='<P.KpiTile label="Wastage" value="4.1%" delta={-0.006} deltaFormat={P.format.pts} goodWhen="down" spark={wk} />',
  provides="`label`, `value` (pre-formatted), `delta` (number), `deltaFormat`, `deltaLabel`, `goodWhen`, `spark`, `sparkCompare`, `target` (ratio), `targetLabel`, `info`, `footnote`, `loading`, `state`, `onClick`, `size`.")

C('LineChart', "Change over time against last year and a target, on one y-axis.",
  anatomy=["`ChartFrame`: title, subtitle, legend, Table toggle", "Horizontal gridlines (`viz-grid`)", "Last year: `viz-comparison`, dashed, drawn behind", "Current: categorical slot 1, 2px", "Target: `viz-target`, dashed", "Crosshair + tooltip on hover"],
  states=S(hover="Crosshair, dots on every series, tooltip with all values.", focus="The Table toggle is the keyboard path to every value.", loading="Frame with a skeleton plot.", error="`EmptyState compact kind=error` in the plot.", offline="Subtitle says \"Cached 6:41 AM\"."),
  aria="SVG `role=img` with a text summary; the Table view is the accessible equivalent.",
  do=["Lines may start above zero; say the unit in the subtitle", "Grey for comparison, brand slot for now"], dont=["Two y-axes", "More than 4 lines (facet instead)"],
  code="<P.LineChart title=\"Net sales by month\" labels={months} series={[{ id: 'ly', name: '2025', data: ly, role: 'comparison' }, { id: 'ty', name: '2026', data: ty, slot: 1 }]} target={19} yFormat={v => '₱' + v + 'M'} />",
  provides="`title`, `subtitle`, `labels`, `series` ({id, name, data, slot 1–8 | role: comparison|target}), `target`, `yFormat`, `height`, `area`, `zeroBased`.")

C('BarChart', "Ranks categories (usually branches) with target and last-year ticks.",
  anatomy=["Label column (name + code)", "Bar from zero (categorical slot)", "Target tick (`viz-target`) and last-year tick (`viz-comparison`) with a surface halo", "Value; below target gets `danger-fg` and an icon"],
  states=S(hover="Row `state-hover`.", focus="Rows are focusable and read their full sentence.", loading="Skeleton rows.", offline="As `LineChart`."),
  aria="A list; each row's `aria-label` carries value, target and last year.", do=["Sort descending; cap at 10–12 rows with a \"See all\" link"], dont=["Truncate the zero baseline", "Colour bars by rank"],
  code="<P.BarChart title=\"Average daily sales\" data={branches.map(b => ({ label: b.name, value: b.ads, target: b.target, compare: b.adsLY }))} showTarget showCompare valueFormat={P.format.peso} />",
  provides="`data` ({label, meta, value, target, compare}), `valueFormat`, `showTarget`, `showCompare`, `highlight`, `maxRows`, `slot`.")

C('SalesVsBakeChart', "Answers \"did we bake at the right time?\": hourly sales over hourly bake output, two aligned panels on one hour axis.",
  anatomy=["Top panel: sold per hour (slot 1), same day last year (grey dashed), on-shelf count (slot 2)", "Stock-out hours shaded `danger-bg` and labelled \"Sold out\"", "Bottom panel: batches out of the oven (slot 5); planned batches outlined", "\"Now\" line in `brand`", "Note sentence with the fix"],
  states=S(hover="Hour band highlight + tooltip with all four numbers.", loading="Skeleton panels.", offline="Uses the tablet's local sales log; says \"Local data\"."),
  aria="Summary label (peak, stock-out hours) + Table view.", do=["Read it with the bake board: move a batch earlier when a stock-out precedes a peak"], dont=["Merge into one dual-axis chart"],
  code="<P.SalesVsBakeChart hours={[5,6,…,20]} sales={sold} salesLY={soldLY} shelf={onShelf} batches={[{ hourIndex: 0, qty: 600, label: 'Batch 1' }]} now={1.7} />",
  provides="`hours`, `sales`, `salesLY`, `shelf`, `batches` ({hourIndex, qty, label, planned}), `now` (fractional hour index), `product`, `unit`.")

C('Heatmap', "Magnitude across two dimensions with one-hue sequential colour (branch × weekday, region × hour).",
  anatomy=["Column headers", "Row headers", "Cells: `viz-seq-1…7` with the value printed (ink switches on steps 5–7)", "Scale legend"],
  states=S(hover="Native title with the full sentence.", loading="Skeleton grid.", offline="As `LineChart`."), aria="`role=table` grid with row and column headers; Table toggle.",
  do=["Fix the domain across views so colours compare"], dont=["Diverging colours for one-sided measures"],
  code="<P.Heatmap title=\"Wastage by weekday\" rows={branches} cols={days} values={matrix} domain={[0.02, 0.085]} />", provides="`rows`, `cols`, `values` (row-major), `valueFormat`, `domain`.")

C('ApprovalTimeline', "Who did what, when, and who is next, for approvals and lifecycles.",
  anatomy=["Step dot: done (success), current (warning, halo), pending (outline), rejected (danger), returned (info), skipped", "Title", "Meta: actor · role · time · SLA", "Note"], variants=[("vertical", "Default."), ("horizontal", "Wizards and short lifecycles.")],
  states=S(active="`current` step has `aria-current=\"step\"`.", error="Rejected step + note with the reason.", offline="Steps done offline show \"(pending sync)\"."),
  aria="Ordered list; status is appended as hidden text.", do=["Show the SLA and call out breaches"], dont=["Hide rejected steps on resubmission: history stays"],
  code="<P.ApprovalTimeline steps={[{ label: 'Submitted', status: 'done', actor: 'Ana Reyes', time: '1:12 PM' }, { label: 'Commissary confirmation', status: 'current', sla: 'due 6:00 PM' }]} />",
  provides="`steps` ({label, status: done|current|pending|rejected|returned|skipped, actor, role, time, sla, slaBreached, note}), `orientation`.")

C('AuditLog', "The immutable record: who, what, before → after, why, when and from which device.",
  anatomy=["Avatar", "Sentence: actor, role, action, entity (mono)", "Diff list: field, old (struck, `danger-fg`), new (`success-fg`)", "Reason in quotes", "Time and source (web, tablet, mobile, sync, system); \"synced late\" flag"],
  states=S(loading="Skeleton rows.", offline="Entries made offline carry the device time and \"synced late\"."), aria="Ordered list; diffs use `<del>`/`<ins>`.",
  do=["Log every money, quantity and status change"], dont=["Allow edits or deletes of log entries"],
  code="<P.AuditLog entries={[{ actor: 'Ana Reyes', role: 'Branch Supervisor', action: 'changed actual yield on', entity: 'B-0412', diff: [{ field: 'Actual yield', from: '20', to: '19' }], time: '6:34 AM', source: 'tablet' }]} />",
  provides="`entries` ({actor, role, action, entity, diff, reason, time, source, syncedLate}), `dense`.")

C('BakeBoard', "Today's ovens as lanes over time: each batch shows proofing (hatched) then baking (solid), coloured and labelled by stage.",
  anatomy=["Hour axis", "Lane per oven: name, decks, temperature", "Batch block: hatched proofing segment, solid bake segment, product, planned/actual qty, stage word", "Planned batches dashed", "Now line with time"],
  sizes=[("default", "64px lanes."), ("touch", "80px lanes, 15px names.")],
  states=S(hover="Block `shadow-2`.", focus="Blocks are buttons; ring.", active="Selected: double ring in the stage colour; opens the batch card.", loading="Lanes with skeleton blocks.", error="Overlap warning: two batches in one deck at once get a `danger` outline.", offline="Updates queue; blocks with pending changes show the `pending` pill in the detail."),
  keys="Tab through blocks in time order; Enter selects.", aria="Group per oven (`role=list`); each block's label reads product, qty, stage and times.",
  do=["Plan from the SalesVsBakeChart: batches should land before peaks"], dont=["Rely on colour for stage: the word is in every block"],
  code="<P.BakeBoard ovens={ovens} batches={batches} now={new Date()} startHour={3} endHour={12} selected={id} onSelect={open} density=\"touch\" />",
  provides="`ovens` ({id,name,meta}), `batches` ({id, oven, product, qty, actual, unit, proofStart, bakeStart, bakeEnd, status?}), `now`, `startHour`, `endHour`, `selected`, `onSelect`, `density`.")

C('FreshnessTimer', "Makes freshness visible: time left in the product's window, then the day-old state.",
  anatomy=["Ring (or bar) showing the remaining fraction", "Stage icon: croissant (fresh), timer (aging), history (day-old)", "Product, time left, baked time and window"],
  variants=[("ring", "Cards and the shelf view."), ("bar", "Tables and lists (`showName` to print the product)."), ("lg ring", "Branch tablet.")],
  states=S(active="Fresh → Aging at the last 25% of the window → Day-old when it ends. The change animates once (`duration-deliberate`).", offline="Runs on the device clock; works offline."),
  aria="`role=img` with the full sentence (\"Ensaymada Big: Aging, 28m left. Baked 7:10 PM.\"). Updates are not announced every minute.",
  do=["Set windows per product in Products & recipes"], dont=["Show a countdown in seconds"],
  code='<P.FreshnessTimer product="Pandesal 25 pcs" bakedAt={batch.bakeEnd} windowMins={480} />', provides="`product`, `bakedAt`, `windowMins`, `now`, `variant`, `size`, `soldOut`, `showName`.")

C('WastageLogger', "Logs wastage in three taps on the branch tablet: product, quantity, reason. Works offline.",
  anatomy=["Step 1: product tiles (name, on-shelf count, freshness pill)", "Step 2: large `QuantityStepper` with the peso cost as hint", "Step 3: reason chips", "Optional note and photo", "Submit button that states the quantity and cost", "Live status line"],
  states=S(hover="Tiles and chips `surface-sunken`.", focus=FOCUS, active="Selected tile `brand-soft` with `brand` border; chip `brand-soft`.", disabled="Submit disabled until product, quantity and reason are set.", loading="Submit loading.", error="Quantity over the shelf count is blocked by the stepper's max.", offline="Saves to the device: \"Saved on this tablet… syncs when the connection is back.\""),
  keys="Tiles and chips are radio groups (`role=radio`); Tab between steps.", aria="Each step is a `fieldset` with a numbered legend; status line is `role=status`.",
  do=["Default the reason to \"Unsold day-old\" at closing"], dont=["Ask for a photo every time (only for Bad order and QA hold)"],
  code="<P.WastageLogger products={shelf} offline={!online} onSubmit={rec => queue.add(rec)} />", provides="`products` ({id,name,onShelf,unit,unitCost,state}), `reasons`, `onSubmit(record)`, `offline`, `defaultProduct`.")

C('BranchMap', "Where the branches are, at a glance, without map tiles: real coordinates on a light lat/long grid.",
  anatomy=["Canvas sized to the Philippines' proportions", "Latitude guides and region labels (NCR, North Luzon, South Luzon, VisMin)", "Pins: shape + colour by status (circle open, square pre-opening, triangle suspended)", "Optional size by a metric", "Selected pin card", "Legend"],
  states=S(hover="Pin scales 1.25×.", focus="Pins are buttons; ring.", active="Selected pin ring + card.", loading="Canvas with skeleton.", offline="Fully offline: no tiles to fetch."),
  keys="Tab moves between pins (sorted north to south); Enter selects.", aria="Group label with the count; each pin reads name, region, status and metric. Pair with a table for full detail.",
  do=["Use for network-level status; use a table for comparison"], dont=["Read distances off it: it is a schematic, not a street map. For routing use the device's maps app"],
  code="<P.BranchMap branches={branches} selected={id} onSelect={setId} metric={{ key: 'sales', label: 'Net sales', format: v => P.format.peso(v, { compact: true }) }} />",
  provides="`branches` ({id,name,region,type,status,lat,lng,…}), `selected`, `onSelect`, `metric`, `height`.")

C('Icon', "Lucide line icons (ISC licence): 2px stroke on a 24px grid, drawn in `currentColor`.",
  sizes=[("16", "`icon-sm`: compact controls, table cells."), ("20", "`icon-md`: default."), ("24", "`icon-lg`: touch, empty states.")],
  states=S(), aria="Decorative by default (`aria-hidden`); pass `label` when the icon is the only content.",
  do=["Use the bakery set for bakery meaning: croissant = fresh/product, flame = baking/oven, wheat = proofing, history = day-old"], dont=["Mix icon libraries", "Fill icons"],
  code='<P.Icon name="croissant" size={20} />', provides="`name` (see `Pidols.iconNames`), `size`, `label`, `strokeWidth`.")

C('DensityModes', "The same components at the three densities. Set `data-density` on any container; every component reads `--ph-control-h`, `--ph-row-h`, `--ph-pad-x` and `--ph-font`.",
  variants=[("compact", "28px controls, 32px rows, 13px text: HQ analysts with large tables."), ("comfortable", "36px controls, 44px rows, 14px text: default desktop."), ("touch", "48px controls, 56px rows, 16px text, 44px minimum targets: branch tablet and mobile.")],
  states=S(), aria="Touch density never drops a hit area below `touch-target-min` (44px).", do=["Default the branch tablet and mobile app to touch; let HQ users pick compact"], dont=["Mix densities inside one card"],
  code='<div data-density="compact">…</div>', provides="A container with `data-density`.")
