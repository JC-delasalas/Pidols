# Design principles

These are the rules every Pidol's screen is checked against, from the website hero to a branch tablet. Each one names the tokens and components that carry it, so a principle is something you can apply, not just admire.

## Visual and layout fundamentals

### 1. Hierarchy: the thing that matters most is seen first
- One `Display` per section and one hero card per app screen (`PromoCard` or `HeroStat`). Everything else is smaller, lighter or lower.
- Size steps are big on purpose: `hero-xl` 172 → `hero-l` 112 → `title-serif` 28 → `body-l` 16. A reader should never compare two headings to see which is more important.
- Placement carries rank: the primary action is the last button in a row and the only filled one.
- ✅ "Sales so far today ₱12,480" as a 56px `HeroStat` at the top of the branch app. ❌ Four equal KPI tiles where the baker needs one number.

### 2. Contrast: what stands out is chosen
- Every text pair meets 4.5:1 in every theme (3:1 at 24px and up, for borders, focus rings and icons). The `gen_tokens` audit fails the build otherwise.
- Contrast of scale (172px headline over 21px lede), of weight (Fraunces 900 over Jakarta 400) and of ground (oven next to butter) do the work. Colour is the last resort.
- Small labels on ube use `ube-accent`; plain butter on ube is 4.46:1.

### 3. Alignment and grids: nothing floats
- 12 columns at desktop (gutter 24, margin 48, max 1320), 8 on tablet portrait, 4 on phones (margin 22). Section content sits on the grid: the menu is 7 + 5 columns, story 5 + 7.
- Text aligns left, numbers align right and use tabular figures (`ph-num`). Product name and price share one baseline across a rule.
- See *Layout and rhythm* under Foundations.

### 4. Proximity: closeness says "these belong together"
- Three distances only: `space-2` (8) inside a group, `space-6` (24) between groups, `space-24`/`space-32` (96–128) between sections.
- A name sits 8px from its price; tiles sit 24px apart; a new idea starts 128px later on a new ground.

### 5. White space: room to breathe
- Marketing sections get `space-32` padding on desktop. App cards keep 18px side margins and 18–20px between cards.
- Leave the dark half of a hero photo empty except for the headline. If a section feels crowded, remove an element before reducing space.

### 6. Balance, repetition and unity
- Balance is usually asymmetric: food on one side, copy on the other; a 7-column feature against two stacked 5-column items.
- Repeat the few shapes the system has: pills for actions and chips, `radius-2xl` for app cards, `radius-3xl` for promo and hero panels, a 1.5px ink rule above every product name.
- Four grounds, one type pair, one icon set, one motion vocabulary. A new screen should be buildable from parts that already exist; if it isn't, the part goes into the system first (see Governance).

## Product and usability principles

### 7. Function first
- Every element answers a user goal: choose bread, reserve it, pay, know when it's ready; bake the right amount; see what needs a decision.
- Motion has a job too: the indicator moves to show what you chose, numbers count to draw the eye to the one that matters, steam says "fresh". Decoration with no job is removed.

### 8. Clarity and restraint
- One hero moment per page, one primary action per view, one ground per section.
- Plain words in sentence case, actions named by what happens ("Reserve for 7:00 AM", "Pay ₱281.50 with GCash").
- In the spirit of Dieter Rams: as little design as possible, and every detail finished.

### 9. Consistency and accessibility
- The same action looks and behaves the same everywhere: a chosen option always gets a travelling indicator; selection is always a radio group underneath.
- Real buttons, links and inputs; focus is always visible; touch targets are 44px or more; colour never carries meaning alone.
- Motion respects `prefers-reduced-motion`: every animation shows its end state at once and steam is hidden.
