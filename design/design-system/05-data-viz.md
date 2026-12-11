# Data visualisation

## Choose the chart by the question

| Question | Form | Component |
| --- | --- | --- |
| "How are we doing right now?" | A number with comparison, sparkline and target | `KpiTile` |
| "How did it change over time?" | Line, with last year as a grey dashed line and target as a dashed black line | `LineChart` |
| "Which branches lead or lag?" | Horizontal bars sorted descending, with target and last-year ticks | `BarChart` |
| "Did we bake at the right time?" | Hourly sales over hourly bake output, two aligned panels, one hour axis, stock-out hours shaded | `SalesVsBakeChart` |
| "Where is waste concentrated?" | Branch × weekday (or hour) grid, one-hue sequential | `Heatmap` |
| "Where are the branches?" | Status pins on real coordinates | `BranchMap` |
| "How far to target?" | Progress bar with a 100% marker | `ProgressBar` / `KpiTile target` |
| "Exact numbers to check or copy" | A table | `DataTable` (every chart also has a Table view) |

Don't use pie or donut charts, 3D, dual y-axes, gauges, or stacked bars with more than 4 segments. Two measures of different scale get two aligned charts.

## Colour by job

- **Identity (categorical):** `viz-1` orange · `viz-2` asul · `viz-3` pandan · `viz-4` ube · `viz-5` crust brown · `viz-6` teal · `viz-7` gold · `viz-8` rose. Assign them in that order and never cycle. A 9th series folds into "Other". The order passes colour-vision-deficiency checks in light and dark (worst adjacent ΔE 13.3). The colour follows the entity, so a branch keeps its colour when filters change.
- **Magnitude (sequential):** `viz-seq-1…7`, one orange hue, light to dark (reversed in dark mode so "more" is always more prominent). Value labels switch to `ink-inverse` on steps 5–7.
- **Polarity vs target (diverging):** `viz-div-neg-3…-1` orange below target, `viz-div-mid` grey on target, `viz-div-pos-1…3` asul above. Never red and green, and never a hue at the midpoint.
- **Comparison:** last year and prior period are always `viz-comparison` grey and drawn behind. Targets are always `viz-target`, dashed.
- **Status colours are reserved.** `success` / `warning` / `danger` and the freshness tokens never paint a series, and they always come with an icon and a word.

## Number formats (`Pidols.format`, en-PH)

| Kind | Rule | Examples |
| --- | --- | --- |
| Money, compact (tiles, axes) | ≥ ₱10,000 compacts to K / M / B with 3 significant digits | ₱1.24M · ₱29.6K · ₱8,430 |
| Money, exact (tables, statements) | Thousands separators. Centavos on statements, invoices and payments; whole pesos elsewhere | ₱18,430.50 · ₱1,184,200 |
| Negative money | True minus before the peso sign | −₱6,194.72 |
| Percent | 1 decimal | 32.4% · 4.1% |
| Change in a percent | Percentage points, signed | +0.6 pts · −1.3 pts |
| Change in an amount | Signed percent | +8.3% · −2.4% |
| Quantity | Thousands separators + unit | 1,250 pcs · 36 packs · 40 kg |
| Duration | Hours and minutes | 2h 15m · 28m |
| Missing | Em dash, never 0 | — |

All numbers in tables, tiles and statements use tabular figures (`ph-num`) and are right-aligned.

## Comparisons

- **vs target:** a progress bar with a 100% marker (`KpiTile target`), a target tick on bars, or a dashed target line on lines. Below target gets `danger-fg` with an icon, never colour alone.
- **vs last year:** same days last year (MTD vs same days LY, Thursday vs same Thursday). Label the comparison every time ("vs last year", "vs same Thursday 2025").
- **Direction of good:** set `goodWhen="down"` for wastage %, food cost %, labor %, stock-out hours and bad orders. The arrow shows direction and the colour shows good or bad. Screen readers hear "(favourable)" or "(unfavourable)".
- **Same-store sales growth** compares only branches open in both periods. Say so in the tile's info tooltip.

## Hourly sales curve vs bake schedule

The question is whether bread comes out of the oven before customers want it. `SalesVsBakeChart` shows:

1. **Top panel:** pieces sold per hour (`viz-1`), the same weekday last year (grey dashed) and the on-shelf count (`viz-2`). Hours where the shelf hits zero are shaded `danger-bg` and labelled "Sold out".
2. **Bottom panel:** batches coming out of the oven, by hour (`viz-5`). Planned batches are outlined.
3. **Shared hour axis and a "Now" line.** There is no second y-axis.
4. **A note that states the fix:** "2 stock-out hours (7a, 4p): move a batch earlier or add one."

Read it next to the `BakeBoard`. A stock-out before a sales peak means the batch landed too late.

## Mark and label rules

- Lines are 2px, markers 8px on hover, bars have 4px rounded data ends anchored to the baseline, and fills are separated by a 2px surface gap.
- Gridlines are horizontal only, in `viz-grid`. The axis baseline is `viz-axis`. Axis labels are 11px `ink-subtle`.
- Use a legend for 2 or more series. Direct-label up to 4. Label `viz-7` gold every time in light mode.
- Every chart has a crosshair or per-mark tooltip on hover, a Table view and a text summary for screen readers.
