# Motion

How Pidol's moves: one orchestrated moment per page, motion that answers what a person did, and nothing that moves for its own sake.

## The five kinds of motion

| Kind | Where | Tokens |
| --- | --- | --- |
| Rise | The hero headline, once per page | `duration-reveal` 900ms · `ease-rise` |
| Reveal | Section headings and first rows as they scroll in (`Reveal`, or CSS `ph-in-view`) | `duration-reveal` · stagger 90ms |
| Morph | Indicators that travel to a choice: `SegmentedControl`, `ChipGroup`, `PackagePicker`; shared elements between screens (view transitions) | `duration-morph` 420ms · `ease-morph` |
| Count / draw | The one hero number (`CountUp`); chart lines drawing and bars growing (`ph-motion` wrapper) | `duration-count` 1400ms |
| Ambient | `Steam` over fresh bread; the hero photo's slow push-in | `duration-ambient` 6500ms, loops |

## Rules

- One hero moment per page. Everything else is a response to scrolling or a tap.
- Nothing waits for motion: content is in the page from the start; motion only changes how it appears.
- Never animate body text, form fields or tables row by row.
- Under `prefers-reduced-motion: reduce` every animation shows its end state at once and steam is hidden. This is built into `bundle.css`.

## CSS utilities (no script needed)

`ph-in-view` (rise as it enters the viewport), `ph-in-view--scale`, `ph-in-view--clip`, `ph-parallax`, `ph-enter`, `ph-stagger` (children fade up 70ms apart), `ph-lift` (hover lift), `ph-sheen` (light sweep on hover), `ph-bounce` (a small pop when something is chosen), `ph-motion` (charts draw, bars and progress grow). Cross-screen morphs use view transitions: name the shared element (`view-transition-name`) on both screens.
