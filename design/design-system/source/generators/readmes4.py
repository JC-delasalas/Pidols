from readmes3 import C, D, S, FOCUS, NA

RM = "Under `prefers-reduced-motion: reduce` it shows its end state at once."

# ---------- updates to existing components ----------
b = D['Button']
b['variants'] = b['variants'] + [
    ("brand", "`action-primary` with a soft red glow. The one call to action on a photo or brand ground (website, apps)."),
    ("butter", "`surface-butter` / `on-surface-butter`. Primary action on `surface-oven` and `surface-ube`."),
    ("ink", "`surface-oven` / `on-surface-oven`. Primary action on `surface-butter` and on red."),
    ("inverse", "Transparent with a 1.5px `on-surface-oven` outline. Secondary action on dark grounds and photos."),
]
b['sizes'] = b['sizes'] + [("shape=\"pill\"", "Fully rounded (`radius-pill`), lifts 2px on hover. Website and app actions; `lg` pill is 56px.")]
b['provides'] = "`children` (label), optional `icon`, `iconRight`, `variant`, `size`, `shape` (`pill`), `href` (renders an `<a>` that looks like a button), `loading`, `disabled`, `fullWidth`, and any `<button>` attribute."
b['code'] += '\n<P.Button variant="butter" shape="pill" size="lg" href="#breads">See today\'s breads</P.Button>'
b['do'] = b['do'] + ["On brand grounds pick the variant by ground: brand or butter on oven, ink on butter, butter on ube"]

s = D['SegmentedControl']
s['anatomy'] = ["Track", "Thumb: one shape that slides to the chosen option (`duration-morph`, `ease-morph`)", "Options: label (+icon)"]
s['variants'] = s['variants'] + [("tone=\"brand\"", "Pill track, `ink` thumb, `bg` label on the thumb. App screens (Pick up / Delivery, Monthly / Every 3 months).")]
s['states']['active'] = "The thumb slides to the chosen option. " + RM

a = D['AppShell']
a['variants'] = (a['variants'] or []) + [("tone=\"brand\"", "Website-family chrome: transparent bar with the cut-out logo; mobile tab bar floats on `surface-oven` (`radius-3xl`) with `oven-accent` for the active tab; tablet top bar and desktop sidebar on `surface-oven` with butter pill for the active item. Use for the Bread Club app and franchise apps.")]
a['code'] = (a['code'] or '') + '\n<P.AppShell variant="mobile" tone="brand" logoSrc={logoCutout} title="Premium Bread Club" nav={nav} active="home">…</P.AppShell>'

# ---------- new atoms ----------
C('Display', "The brand headline: Fraunces Black with the soft axis, set big and tight so one line carries the section.",
  use="One headline per section on the website and one title per app screen.",
  avoid="Body copy, labels, buttons, anything under 28px (use the Interface styles).",
  anatomy=["Element you choose with `as` (h1–h3 or p)", "Optional `lines`: each becomes its own block so it can rise in"],
  variants=[("level=xl", "`hero-xl` 172px (96px on phones). The page's one hero line."), ("level=l", "`hero-l` 112px. Website section headings."), ("level=m", "`hero-m` 72px. Sign-in, sub-pages, console greetings."), ("level=s", "`hero-s` 40px. App screen titles, numbers on brand cards."), ("level=title", "`title-serif` 28px. Product, plan and card titles."), ("tone", "`ink` (default), `flour` on dark grounds, `white` on ube and red.")],
  states=S(hover=NA, focus=NA, active="With `animate`, lines rise in once, 110ms apart (`duration-reveal`, `ease-rise`). " + RM, disabled=NA, loading=NA, error=NA, **{'read-only': NA}, skeleton="One `Skeleton` bar per line at the line height.", offline=NA),
  aria="Use a real heading level for headings (`as=\"h2\"`); `lines` stay one heading to screen readers.",
  do=["Write it short: 2–6 words", "Keep one Display per section so the hierarchy reads at a glance", "Pair it with one plain-language lede"],
  dont=["Highlight one word in another colour or italic", "Stack two Displays without content between them"],
  code='<P.Display as="h1" level="xl" tone="flour" lines={[\'Mainit\', \'pa.\']} animate />\n<P.Display level="l">At the counter today</P.Display>',
  provides="`as`, `level`, `tone`, `lines` or `children`, `animate`.")

C('CountUp', "A number that counts up to its value once when it scrolls into view, so the figure that matters gets a moment.",
  use="The one hero number on a card: sales today, points, members, pre-orders.",
  avoid="Table cells, numbers that update live every few seconds, anything the user just typed.",
  anatomy=["Visible animated number (hidden from screen readers)", "Visually hidden final value (read by screen readers)"],
  states=S(hover=NA, focus=NA, active="Counts up over `duration-count` with an ease-out curve. " + RM, disabled=NA, loading="Show the final value when it arrives; don't count from a placeholder.", error=NA, **{'read-only': "Same."}, skeleton="Hide until the value exists.", offline="Shows the cached value without animating."),
  aria="Screen readers get only the final, formatted value.",
  do=["Pass a `format` that matches the rest of the page (₱ with thousands, % to one decimal)"],
  dont=["Use more than two count-ups in one view: motion only works where it is rare"],
  code="<P.CountUp value={12480} format={(v) => '₱' + Math.round(v).toLocaleString('en-PH')} />",
  provides="`value`, `format`, `duration`.")

C('Reveal', "Brings content in as it scrolls into view: rise, scale, clip, or one child after another.",
  use="Section headings, the first row of a grid, step lists on the website.",
  avoid="App screens the user returns to often, forms, anything above the fold that must show at once.",
  anatomy=["Wrapper element (`as`)", "Children, revealed together or with `stagger`"],
  variants=[("effect=rise", "40px up and fade in. Default."), ("effect=scale", "From 94% and fade."), ("effect=clip", "Wipes up from the bottom: good for big headlines."), ("stagger", "Milliseconds between direct children (90ms for lists).")],
  states=S(hover=NA, focus=NA, active="Plays once per element (`duration-reveal`, `ease-rise`). " + RM, disabled=NA, loading=NA, error=NA, **{'read-only': NA}, skeleton=NA, offline=NA),
  aria="Content is in the DOM from the start; only its appearance animates, so screen readers and find-in-page are unaffected.",
  do=["Reveal a section's heading or first row, not every element", "No-script pages can use the CSS utility class `ph-in-view` (scroll-driven) instead"],
  dont=["Reveal body text line by line", "Delay anything more than 600ms"],
  code='<P.Reveal effect="clip"><P.Display level="l">At the counter today</P.Display></P.Reveal>\n<P.Reveal stagger={90}>{steps.map((s) => <Step {...s} />)}</P.Reveal>',
  provides="`as`, `effect`, `delay`, `stagger`, `children`.")

C('Steam', "Steam rising off warm bread. It means \"fresh out of the oven\", so it only appears over food that is.",
  use="Over the hero photo, an order-tracking hero while baking, the production now-card.",
  avoid="Cakes, cold items, icons, anything that isn't hot.",
  anatomy=["Three soft strokes that rise and fade on a loop (`duration-ambient`)"],
  states=S(hover=NA, focus=NA, active="Loops gently. Hidden under reduced motion.", disabled=NA, loading=NA, error=NA, **{'read-only': NA}, skeleton=NA, offline=NA),
  aria="Decorative: `aria-hidden`.",
  do=["Position it over the steam already in the photo so the two read as one"],
  dont=["Use more than one per screen"],
  code='<div style={{ position: \'relative\' }}><img … /><P.Steam size={200} style={{ left: \'44%\', top: \'10%\' }} /></div>',
  provides="`size`, `style` (position it in a relatively positioned parent).")

C('FoodPhoto', "A food photo shot on the same brand ground it sits on, with its edge feathered so the food looks placed on the page, not boxed.",
  use="Menu items, promo cards, plans, app headers.",
  avoid="People, logos, screenshots (no feather; use a plain `img`).",
  anatomy=["Image with `object-fit: cover`", "Optional feather mask", "Optional slow push-in (`drift`)"],
  variants=[("feather=radial", "Edges melt on all sides. Breads on `surface-butter`."), ("feather=bottom", "Melts into the card below it. Promo cards."), ("feather=left · right", "Melts into copy beside it."), ("feather=none", "Full-bleed photos: heroes, the store."), ("drift", "A 14s push-in from 108%, once.")],
  states=S(hover="Inside a `ProductTile` the photo scales to 103.5% and tilts −0.6°.", focus=NA, active=NA, disabled=NA, loading="Lazy-loaded; the ground colour shows until it arrives.", error="Ground colour only; never a broken-image icon.", **{'read-only': NA}, skeleton="The ground colour.", offline="Cached image or ground colour."),
  aria="Pass a real `alt` for food the customer is choosing; `alt=\"\"` when the name is right beside it.",
  do=["Shoot every bread on `surface-butter` (#F0B04F) and ube on `surface-ube` (#5E33A2), lit from the upper left", "Keep the same angle (three-quarter overhead) across the menu"],
  dont=["Mix photo styles in one grid", "Put a feathered photo on a ground of another colour"],
  code='<P.FoodPhoto src={photos.spanish} alt="Spanish bread" />',
  provides="`src`, `alt`, `ratio`, `feather`, `drift`, `position`.")

# ---------- new molecules ----------
C('ChipGroup', "Single choice among a few filters, as pills; a dark block slides to the chosen chip.",
  use="Filtering a menu or list by category on the website.",
  avoid="More than 6 options (use `Select`), multiple choice (use `FilterChip`).",
  anatomy=["Thumb that travels (`duration-morph`, `ease-morph`)", "Pill chips with a 1.5px outline"],
  states=S(hover="Nothing moves; the cursor changes.", focus=FOCUS, active="Thumb slides, label colour cross-fades to butter. " + RM, disabled=NA, loading=NA, error=NA, **{'read-only': NA}, skeleton="Pills at 44px.", offline=NA),
  keys="Tab to each chip; Enter or Space chooses.", aria="`role=radiogroup` with `role=radio` chips and `aria-checked`.",
  do=["Put it on `surface-butter`, beside or under the section heading", "Start with an \"Everything\" option"],
  dont=["Use it as navigation between pages"],
  code="<P.ChipGroup label=\"Show\" value={cat} onChange={setCat} options={[{ value: 'all', label: 'Everything' }, { value: 'breads', label: 'Breads' }]} />",
  provides="`label`, `options`, `value`, `onChange`.")

C('ProductTile', "One item on the menu: feathered photo, serif name, price and one line of description.",
  use="The bread menu on the website and in the app's order screen header.",
  avoid="Order lines with quantities (use an app order row with `QuantityStepper`).",
  anatomy=["`FoodPhoto` (radial feather)", "Rule in `currentColor`, then name (`title-serif`) and price (tabular, 800)", "Description and unit in `ink-crust`", "Optional text link"],
  variants=[("feature", "44px name and a 5:4 photo. The best-seller, spanning two rows."), ("ratio", "Override the photo ratio when a feature must fill a taller cell.")],
  states=S(hover="The photo lifts (103.5%, −0.6°).", focus="Focus goes to the link inside, not the tile.", active=NA, disabled=NA, loading="Ground colour where the photo goes; text as `Skeleton` lines.", error=NA, **{'read-only': NA}, skeleton="Photo block in the ground colour + two lines.", offline=NA),
  do=["Show prices with centavos: ₱58.50", "Keep descriptions to one sentence that names the texture or filling"],
  dont=["Add badges, stars or ratings on top of the photo"],
  code='<P.ProductTile name="Spanish Bread" price="₱58.50" unit="Pack of 4." description="Rolled in breadcrumbs around a sweet butter filling." image={photos.spanish} />',
  provides="`name`, `price`, `unit`, `description`, `image`, `alt`, `href`, `cta`, `feature`, `ratio`.")

C('PromoCard', "A promoted item on its own brand ground: the monthly Bread Club exclusive, a new bread.",
  use="One per screen at most: app home, Club section.",
  avoid="Lists of items (use `ProductTile`).",
  anatomy=["Whole card is one link", "`FoodPhoto` feathered into the card at the bottom", "Small label in the ground's accent", "Title in Fraunces Black 34px", "Price and a pill CTA"],
  variants=[("tone=ube", "`surface-ube` with `ube-accent` label. Club exclusives."), ("tone=oven", "`surface-oven` with `oven-accent`."), ("tone=butter", "`surface-butter` with an ink CTA.")],
  states=S(hover="Lifts 4px and tilts −0.4°; the photo pushes in to 105%.", focus=FOCUS, active=NA, disabled=NA, loading=NA, error=NA, **{'read-only': NA}, skeleton="Card in its ground colour.", offline="Still navigates; the target screen handles offline."),
  aria="One link; its text is the title, label and CTA together.",
  do=["Say why it's special in the label: \"Only in the Club this December\""], dont=["Put two promo cards side by side on a phone"],
  code='<P.PromoCard tone="ube" label="Only in the Club this December" title="Ube Cheese Ensaymada" price="₱—" image={photos.ube} href="#" />',
  provides="`label`, `title`, `price`, `image`, `alt`, `cta`, `href`, `tone`.")

C('PlanCard', "One subscription plan to choose; the featured plan sits on butter.",
  use="Bread Club plans, any choose-one-of-three offer.",
  anatomy=["Name in Fraunces Black 28px + tag pill", "Summary (what you get)", "Perks", "Price + period"],
  variants=[("featured", "`surface-butter` ground. The recommended or current plan.")],
  states=S(hover=NA, focus=FOCUS, active="Selected: 2px `ink` border (or `on-surface-butter` on the featured plan); press scales to 98.5%.", disabled="Not offered: remove it rather than disable.", loading=NA, error=NA, **{'read-only': "Show only the current plan."}, skeleton="Card blocks.", offline=NA),
  keys="Tab to each card; Enter or Space chooses.", aria="`role=radio` with `aria-checked`; wrap the set in `role=radiogroup` with a label.",
  do=["Lead with what you get (boxes a month), then the perks"], dont=["Hide the price"],
  code="<div role=\"radiogroup\" aria-label=\"Plans\">{plans.map((p) => <P.PlanCard key={p.id} {...p} selected={v === p.id} onSelect={() => setV(p.id)} />)}</div>",
  provides="`name`, `tag`, `summary`, `perks`, `price`, `per`, `selected`, `featured`, `onSelect`.")

C('PaymentOption', "One payment method in checkout.",
  use="Checkout, top-ups, paying a royalty statement in the app.",
  anatomy=["Mark: a letter or an icon on `surface-oven`", "Method name and detail (masked account)", "Radio dot that pops in when chosen"],
  states=S(hover=NA, focus=FOCUS, active="Selected: `ink` border and a dot that pops in. " + RM, disabled="Method unavailable: say why in the detail line.", loading=NA, error="Show the provider's error under the group.", **{'read-only': NA}, skeleton="Row blocks.", offline="Cash only; wallets show \"Needs a connection\"."),
  keys="Tab to each option; Enter or Space chooses.", aria="`role=radio` with `aria-checked`, inside a labelled `role=radiogroup`.",
  do=["Use a neutral letter or icon mark", "Mask account details: 0917 ••• 4567"], dont=["Draw a provider's logo or brand colours", "Collect card numbers in the app: hand off to the provider's page"],
  code="<P.PaymentOption mark=\"G\" title=\"GCash\" detail=\"Linked to 0917 ••• 4567\" selected={m === 'gcash'} onSelect={() => setM('gcash')} />",
  provides="`mark` or `icon`, `title`, `detail`, `selected`, `onSelect`.")

C('HeroStat', "The one number that matters on a screen, big, counting up, with up to three comparisons under a rule.",
  use="Sales so far today (branch app), points (Club app), pre-orders to pack.",
  avoid="Dashboards with many equal numbers (use `KpiTile`).",
  anatomy=["Label in the ground's accent", "Value: Fraunces Black 56px with `CountUp`", "Comparisons: label + value, good in green, bad in coral"],
  variants=[("tone=oven", "`surface-oven`. Default."), ("tone=butter", "`surface-butter`.")],
  states=S(hover=NA, focus=NA, active="Value counts up once. " + RM, disabled=NA, loading="Show the label and a `Skeleton` for the value.", error="\"Couldn't load today's sales\" with a retry link.", **{'read-only': NA}, skeleton="Card in its ground.", offline="Last synced value with the time beside the label."),
  do=["One per screen, at the top"], dont=["Use colour alone for good or bad: pair it with + or −"],
  code="<P.HeroStat label=\"Sales so far today\" value={12480} format={peso} comparisons={[{ label: 'vs last Friday', value: '+7.0%', tone: 'good' }]} />",
  provides="`label`, `value`, `format`, `comparisons`, `tone`.")

# ---------- new organisms ----------
C('SiteHeader', "The website header: cut-out logo, five links, sign in and the one red call to action.",
  anatomy=["Cut-out logo (no box), overlapping the bar on photos", "Links with an underline that grows on hover", "Actions: Sign in link + `Button variant=brand shape=pill`"],
  variants=[("tone=overlay", "On a hero photo; text in `on-surface-oven`."), ("tone=solid", "On `bg`; smaller logo, no shadow.")],
  states=S(hover="Link underline grows from the centre (`oven-accent`).", focus=FOCUS, active=NA, disabled=NA, loading=NA, error=NA, **{'read-only': NA}, skeleton=NA, offline=NA),
  aria="`<header>` with a labelled `<nav>`.", do=["Keep to five links"], dont=["Put more than one filled button in the header"],
  code="<P.SiteHeader logoSrc={logoCutout} links={links} actions={<P.Button variant=\"brand\" shape=\"pill\">Become a franchisee</P.Button>} />",
  provides="`logoSrc`, `links`, `actions`, `tone`, `homeHref`.")

C('Hero', "The website's opening: a full-bleed food photo, the headline rising in, steam over the bread, the photo slowly settling.",
  use="The top of the home page and the franchise page. One per page.",
  anatomy=["Photo (drifts in over 14s)", "Scrim that darkens the side the copy sits on", "Optional `Steam` over the food", "`SiteHeader` slot", "Copy: `Display` xl (rises in), lede, two pill actions"],
  variants=[("align=end", "Copy on the right, food on the left. Default."), ("align=start", "Copy on the left.")],
  states=S(hover=NA, focus=NA, active="One orchestrated entrance: headline lines rise (0, 110ms), lede and actions fade up at 450 and 600ms. " + RM, disabled=NA, loading="Oven ground until the photo arrives.", error=NA, **{'read-only': NA}, skeleton=NA, offline=NA),
  do=["Keep the food in the light and the copy in the dark part of the frame", "One primary (butter) and one secondary (inverse) action"],
  dont=["Add a carousel or a second animated element"],
  code="<P.Hero image={photos.hero} alt=\"…\" lines={['Mainit', 'pa.']} steam={{ x: '44%', y: '10%' }} header={<P.SiteHeader … />} lede=\"…\" actions={…} />",
  provides="`image`, `alt`, `lines`, `lede`, `actions`, `header`, `align`, `steam`, `minHeight`.")

C('SiteFooter', "The website footer on `surface-oven`: logo, a one-line promise, three link columns, the legal line.",
  anatomy=["Cut-out logo + tagline in Fraunces", "Up to three link columns", "Legal line under a hairline"],
  states=S(hover="Links go from `on-surface-oven-muted` to `on-surface-oven`.", focus=FOCUS),
  code="<P.SiteFooter logoSrc={logoCutout} tagline=\"Mainit pa. Every morning, in every branch.\" columns={cols} legal=\"© 2026 Pidol's Bakeshop.\" />",
  provides="`logoSrc`, `tagline`, `columns`, `legal`.")

C('OrderTracker', "Where a customer's order is: a line that fills to the current step, which pulses gently.",
  use="Order tracking in the Club app; any linear progress a customer waits on.",
  avoid="Approval workflows with actors and SLAs (use `ApprovalTimeline`).",
  anatomy=["Rail and fill (`ink`)", "Dot per step: done (check), current (butter, pulsing), to do (outline)", "Step name and one line of detail"],
  states=S(hover=NA, focus=NA, active="The fill grows to the current step on load; the current dot pulses. " + RM, disabled=NA, loading=NA, error="Mark the failed step and say what happens next.", **{'read-only': NA}, skeleton="Dots and lines.", offline="Last known step with the time it was updated."),
  aria="Ordered list; the current step has `aria-current=\"step\"` and each step announces its state.",
  do=["Give a time on the current step: \"Out of the oven around 6:55 AM\""], dont=["Show more than six steps"],
  code="<P.OrderTracker steps={[{ label: 'Order placed', meta: '9:14 PM', status: 'done' }, { label: 'Baking', meta: 'Out around 6:55 AM', status: 'current' }, { label: 'Picked up', status: 'todo' }]} />",
  provides="`steps` (label, meta, status: done | current | todo), `label`.")

C('PackagePicker', "Compare and choose a franchise package: big prices side by side, a red block that slides to the chosen one, its details below.",
  use="The franchise page; any choose-one-of-three where the price is the headline.",
  anatomy=["Row of options: amount (Fraunces Black), name, floor area", "Red thumb that travels (`duration-morph`)", "Detail slot that fades up when the choice changes"],
  states=S(hover="Unchosen columns tint slightly.", focus=FOCUS, active="Thumb slides; text cross-fades to `on-action-primary`; details fade up. " + RM, disabled=NA, loading=NA, error=NA, **{'read-only': NA}, skeleton=NA, offline=NA),
  keys="Tab to each package; Enter or Space chooses.", aria="`role=radiogroup` with `role=radio` options.",
  do=["Keep to three packages", "Put what's included and an apply button in the detail slot"], dont=["Hide the price behind a click"],
  code="<P.PackagePicker value={pkg} onChange={setPkg} options={[{ value: 'store', amount: '₱500K', name: 'Store', sub: '15 to 20 sqm' }, …]}>{details}</P.PackagePicker>",
  provides="`options` (value, amount, name, sub), `value`, `onChange`, `children` (details), `label`.")
