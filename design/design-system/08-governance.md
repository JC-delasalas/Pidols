# Governance

## Naming

| Thing | Convention | Example |
| --- | --- | --- |
| Primitive colour | `{ramp}-{step}` | `red-600`, `flour-975` |
| Semantic token | `{role}[-{variant}][-{state}]`, purpose not colour | `action-primary-hover`, `ink-muted`, `fresh-bg` |
| Component token | `{component}-{part}[-{state}]` | `table-row-selected`, `button-primary-bg-hover` |
| Other families | `{family}-{name}` | `space-4`, `radius-lg`, `shadow-2`, `duration-base`, `z-modal`, `bp-md` |
| CSS class | `ph-{block}__{element}`, modifiers `ph-{block}--{modifier}`, state `is-{state}` | `ph-btn ph-btn--primary is-loading` |
| React component | PascalCase noun; props camelCase; booleans as adjectives | `<QuantityStepper readOnly />` |
| Figma | Same names as code; variables in collections *Primitives*, *Semantic* (modes: light, dark, bright), *Component*; component properties match React props | `Button / variant=primary / size=md / state=hover` |

## Versioning (SemVer)

The system ships as one package version covering `tokens.json`, the DTCG export, the CSS, the Tailwind preset and the component bundle.

| Change | Bump | Examples |
| --- | --- | --- |
| **Major** | Breaks consumers | Rename or remove a token or prop; change a component's keyboard model; change a token's meaning |
| **Minor** | Adds, backwards compatible | New token, component, variant, prop, theme or icon |
| **Patch** | Fixes, no API change | Adjust a value to pass contrast, fix a focus bug, copy edits |

Pre-releases (`2.0.0-beta.1`) go to the pilot branches first: Sto. Tomas and Davao are suggested.

## Contribution

1. **Check first:** search this system. Most needs are a variant of something that exists.
2. **Propose:** open a request with the problem, the screens it appears on, the roles affected and a sketch. Show it in at least two products or two roles. One-offs stay in the product.
3. **Review (weekly, 30 min):** a design-system designer, a front-end engineer and an accessibility reviewer. Possible outcomes: accept, change, or keep local.
4. **Build:** tokens before components. Component work isn't done without the live preview, the guideline (all nine states, keyboard/ARIA, do/don't, code), types in `index.d.ts`, a Figma component with matching properties, visual and a11y tests, and a changelog entry.
5. **Release:** version bump, changelog, announcement in the product channel with before/after.

## Deprecation

1. Mark it deprecated in code (`console.warn` once, in development only), in Figma (prefix "⚠ Deprecated /") and in the guideline, with the replacement and the removal version.
2. Keep it for at least **one minor release and 60 days**. Publish a codemod or a find-and-replace recipe for token renames.
3. Remove it in the next major. Aliases for renamed tokens survive one major (`old-name` → `{new-name}`).

## Changelog

Keep a Changelog format, newest first. Every entry names the token or component and the impact.

```
## 1.0.0 — 2026-12-11
### Added
- Tokens: 3 tiers, light / dark / bright themes, density modes, motion, z-index, breakpoints, data-viz palettes.
- 48 components incl. DataTable, KpiTile, SalesVsBakeChart, BakeBoard, FreshnessTimer, WastageLogger, BranchMap, ScopeSwitcher, CommandPalette, Can, SyncIndicator.
- Reference screens: HQ Network Dashboard, Royalty Statement, Branch Production (tablet), Store Visit (mobile).
### Open decisions
- Brand hex values, typeface and vector logo pending confirmation (see Summary).
```

## Figma and code parity

- **One source of values:** `tokens.json` → DTCG → Figma variables (Tokens Studio sync) and → CSS / Tailwind (build). Nobody types hex values into Figma or code.
- **Same names, same structure:** variable names, component names, variant properties and prop names match the code.
- **Code Connect:** each Figma component links to its React component, so Dev Mode shows the real usage snippet.
- **Parity check per release:** a script lists tokens missing on either side, and a visual-regression run compares each component card in light, dark and bright and at all three densities. A mismatch blocks the release.
- **Ownership:** design owns the Figma library and guidelines, engineering owns the bundle and exports, and accessibility signs off states and contrast.
