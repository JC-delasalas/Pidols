# Developer

Generated from `tokens.json`. Don't edit these files by hand: change the tokens, then regenerate.

- `pidols-hq.tokens.dtcg.json`: W3C Design Tokens (DTCG) in three groups (`primitive`, `semantic`, `component`). Aliases look like `{primitive.color.red.600}`, and theme modes live in `$extensions["com.pidols.modes"]` (`light`, `dark`, `bright`). Use it with Style Dictionary, Tokens Studio, or to import into Figma variables.
- `pidols-hq.tokens.css`: CSS custom properties for every token and theme (`[data-theme="dark"]`, `[data-theme="bright"]`), plus `@font-face`, type classes, density blocks (`[data-density]`), reduced motion, and the shadcn/ui bridge (`--background`, `--primary`, `--ring`…).
- `tailwind-preset.js`: a Tailwind v3 preset whose utilities all point at the CSS variables (`bg-surface`, `text-ink-muted`, `shadow-2`, `text-num-m`, `h-control`). For v4, import the CSS and map it with `@theme inline`.
