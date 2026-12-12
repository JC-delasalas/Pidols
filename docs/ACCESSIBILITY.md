# Accessibility and design quality

The target is **WCAG 2.2 AA** on every screen, at every size from 320 px phones to 1920 px desktops.

## What every screen must do

- **Contrast** 4.5:1 for text (3:1 for large text and UI parts). Small text on ube uses `ube-accent`, not butter.
- **Touch targets** at least 44 × 44 px on touch screens (the design-system minimum; WCAG's floor is 24 px).
- **Keyboard**: every control reachable with Tab, visible focus ring, Esc closes dialogs and menus, focus returns to the
  control that opened them, and focus never drops to the top of the page after an action (Add, Remove, Show all).
- **Real elements**: buttons for actions, links for navigation, headings in order, lists as lists, tables with captions.
- **Names**: every control has an accessible name that contains its visible text.
- **Colour never carries meaning alone**: pair it with text or an icon (for example "Your vote", "Overdue").
- **Motion**: honour `prefers-reduced-motion`; one hero moment per page.
- **Reflow**: nothing scrolls sideways at 320 px; wide tables scroll inside a labelled, focusable region.
- **Forms**: labels, hints, errors linked with `aria-describedby`, character limits with a counter near the limit.
- **Live updates**: toasts and status lines use polite live regions.

## Progressive disclosure

Long lists show the first few items and a "Show all N" button (`ShowMore`), with the last item peeking. Things people
need at a glance stay open: the bag, checkout summary, plans, today's shelf, the bake schedule, urgent items.

## How we check

- Automated: axe-core (WCAG 2.0/2.1/2.2 A and AA rules) on each changed screen, with dialogs and lists open and closed.
- Layout sweep: every route at 320, 375, 390, 414, 768, 834, 1024, 1280, 1440 and 1920 px, plus phone landscape,
  checking for sideways scroll, clipped text, overlapping controls and small targets.
- Manual: keyboard only, and a screen reader pass (NVDA on Windows, VoiceOver on iOS) for new flows.

## Known limits

- Fixed bars at the bottom of the phone apps (tab bar and bag bar) can partly cover a row while scrolling; focused
  controls scroll clear of them (`scroll-padding-bottom`).
- Lists that collapse only on phones show in full for a moment before collapsing (they are complete in the server HTML).
