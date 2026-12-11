# Accessibility and i18n

The target is **WCAG 2.2 AA** on every surface, plus AAA text contrast in the `bright` theme. Each component guideline lists its keyboard and ARIA contract. Run this checklist for every screen before release.

## Accessibility checklist

**Perceivable**
- [ ] Text contrast ≥ 4.5:1 (≥ 3:1 at 24px+ or 19px bold) in **light and dark**; ≥ 7:1 in **bright**. Use only text tokens on their stated grounds (see Tokens › Contrast guarantees).
- [ ] Borders of inputs, focus rings, icons and chart marks ≥ 3:1 against their background (1.4.11).
- [ ] No meaning by colour alone: every status, freshness state, delta and chart series also has an icon, a word, a shape or a label.
- [ ] Charts have a text summary (`aria-label`) and a Table view. `viz-7` gold is always labelled.
- [ ] Text resizes to 200% and reflows at 320px wide (1.4.10) without losing content. Tables scroll inside their own region.
- [ ] Images that carry information have alt text; the logo in the shell is decorative next to the product name.
- [ ] Tooltips and popovers can be dismissed (Esc), hovered and stay open (1.4.13).

**Operable**
- [ ] Everything works by keyboard; Tab order follows the reading order; no keyboard traps except intentional modal traps that Esc releases.
- [ ] Focus is always visible: 2px `focus-ring` with a 2px gap, never hidden by sticky headers (2.4.11 Focus Not Obscured).
- [ ] Targets ≥ 24 × 24px (2.5.8); Pidol's floor is **44px** on touch density and for icon buttons on tablet and mobile.
- [ ] No action needs dragging (2.5.7): table column resize has ← → keys, and bake board batches are moved from their detail card.
- [ ] Skip link to main content; landmarks: `nav`, `main`, `aside`, `search`.
- [ ] Nothing flashes; motion respects `prefers-reduced-motion`.
- [ ] Session time-outs warn and extend; offline queues mean no work is lost on a dropped connection.

**Understandable**
- [ ] `<html lang="en">` or `lang="fil"`; Filipino phrases inside English text get `lang="fil"`.
- [ ] Every input has a visible label; errors name the fix and are linked with `aria-describedby`; required fields marked.
- [ ] Consistent help (3.2.6): "Help from HQ" is in the same place on every page.
- [ ] Redundant entry (3.3.7): forms reuse what the platform already knows (branch, franchisee, last order).
- [ ] Accessible authentication (3.3.8): sign-in allows password managers and paste. Branch tablets use a PIN or badge, never a cognitive puzzle.
- [ ] Destructive actions have a confirmation or an undo.

**Robust**
- [ ] Native elements first (`button`, `input`, `select`, `table`). ARIA patterns follow WAI-ARIA APG: combobox, menu button, tabs, dialog, grid (calendar), switch, spinbutton.
- [ ] Live regions: `SyncIndicator`, `Toaster`, filter result counts and the bulk-selection count are polite. Danger toasts and banners are assertive.
- [ ] Tested with VoiceOver (iOS, macOS), TalkBack (Android) and NVDA + Chrome; with Windows high contrast (`forced-colors`) and 200% zoom.

## i18n checklist

- [ ] All strings live in message catalogues (ICU MessageFormat), not in components. Keys describe meaning: `wastage.submit.label`.
- [ ] **English (en-PH)** is the default; **Filipino (fil-PH)** is a full locale reviewed by a native speaker. Taglish appears only in strings marked `tone: warm`.
- [ ] Plurals use ICU plural rules: "{count, plural, one {# pack} other {# packs}}". Never append "s".
- [ ] Filipino runs about 20–35% longer than English. Buttons and table headers allow wrapping or truncation with a tooltip, never clipping. Test with the fil-PH catalogue.
- [ ] Numbers, money, dates and times always go through `Pidols.format` (`format.setLocale('fil-PH')`), never string concatenation.
- [ ] Currency is PHP with the ₱ glyph (the latin-ext font subset carries U+20B1); exports use ISO 4217 `PHP` and raw numbers.
- [ ] Time zone is Asia/Manila for display. Storage is UTC with the device offset recorded for offline entries.
- [ ] Names: allow ñ and other diacritics, "Sto." / "Sta." abbreviations, and multi-part surnames (dela Cruz, de las Alas). Don't force capitalisation.
- [ ] Sorting uses `localeCompare` with the active locale (ñ sorts after n).
- [ ] Product names and branch names are data, not translated. Status words and UI are translated.
- [ ] Right-to-left is out of scope.
