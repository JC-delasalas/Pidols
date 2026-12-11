# Brand expression and motion

How the website and apps get their look and feel, and how to keep it consistent.

## The look in one paragraph

Warm bread photographed on the colour it sits on; big, soft, heavy Fraunces headlines; four grounds that change with each idea (oven, butter, ube, flour); pill actions; one red. It should feel like walking into a neighbourhood bakeshop at dawn, not like a tech product.

## Grounds and their parts

| Ground | Use for | Parts |
| --- | --- | --- |
| `surface-oven` | Website hero and story, rewards and sales cards, app tab bar, tablet top bar, console sidebar | `Hero`, `HeroStat`, `SiteFooter`, `AppShell tone="brand"` |
| `surface-butter` | Bread menu, plans, pre-order summaries, today's numbers | `ProductTile`, `ChipGroup`, `PlanCard` (featured), `HeroStat tone="butter"` |
| `surface-ube` | Bread Club and its exclusives | `PromoCard tone="ube"` |
| `bg` | Lists, forms, store finder, FAQs, account | `PaymentOption`, `OrderTracker`, plan list |
| `action-primary` | Only the one action, the franchise band, the chosen package | `Button variant="brand"`, `PackagePicker` |

## Photography brief

- Breads: three-quarter overhead, on butter paper (#F0B04F), on crumpled kraft parchment, single soft key light from the upper left.
- Club items: on ube paper (#5E33A2), same light.
- Heroes and store: full-bleed, dark wood or dawn light, steam where the bread is hot, empty dark space on one side for copy.
- No people, no text, no props that aren't food or packaging. Placeholders in `assets/Photography/` are AI-generated until the shoot.

## Motion system

| Moment | Component or class | Duration · easing | Rule |
| --- | --- | --- | --- |
| Hero headline rises | `Display animate`, `Hero` | `duration-reveal` 900ms · `ease-rise` | Once per page |
| Photo settles | `Hero`, `FoodPhoto drift` | 14s push-in from 108% | Heroes only |
| Steam rises | `Steam` | `duration-ambient` 6.5s loop | Only over hot bread |
| Content arrives | `Reveal`, `ph-in-view`, `ph-stagger` | 900ms, 70–90ms between items | Headings and first rows, not body text |
| Choice morphs | `SegmentedControl`, `ChipGroup`, `PackagePicker` | `duration-morph` 420ms · `ease-morph` | Every single-choice control |
| Numbers count | `CountUp`, `HeroStat` | `duration-count` 1.4s | At most two per view |
| Data draws | `ph-motion` wrapper on charts, bars, progress | 1.1–1.6s | Once on load |
| Hover | `ph-lift`, `ph-sheen`, link underline grow | `duration-slow` · `ease-rise` | Pointer only, never required |
| Screen to screen | View transitions (`@view-transition`), named shared elements, e.g. the tab bar (`ph-tabbar`) | `duration-morph` | Shared elements keep their place; the rest cross-fades |

Reduced motion: built into `bundle.css`. Every animation shows its end state, transitions are instant and steam is hidden.
