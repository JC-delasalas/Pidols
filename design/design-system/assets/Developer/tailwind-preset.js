/**
 * Pidol's HQ — Tailwind CSS preset (v3 `presets: [...]`; for v4 import pidols-hq.tokens.css and map with @theme).
 * Generated from tokens.json. Every utility resolves to a CSS variable, so light / dark / bright
 * themes and density modes switch with data-theme / data-density, never with class variants.
 * Usage: bg-surface text-ink border-border-strong rounded shadow-2 text-num-m h-control
 */
module.exports = {
  "darkMode": [
    "selector",
    "[data-theme=\"dark\"]"
  ],
  "theme": {
    "colors": {
      "transparent": "transparent",
      "current": "currentColor",
      "red-50": "var(--red-50)",
      "red-100": "var(--red-100)",
      "red-200": "var(--red-200)",
      "red-300": "var(--red-300)",
      "red-400": "var(--red-400)",
      "red-500": "var(--red-500)",
      "red-600": "var(--red-600)",
      "red-700": "var(--red-700)",
      "red-800": "var(--red-800)",
      "red-900": "var(--red-900)",
      "red-950": "var(--red-950)",
      "orange-50": "var(--orange-50)",
      "orange-100": "var(--orange-100)",
      "orange-200": "var(--orange-200)",
      "orange-300": "var(--orange-300)",
      "orange-400": "var(--orange-400)",
      "orange-500": "var(--orange-500)",
      "orange-600": "var(--orange-600)",
      "orange-700": "var(--orange-700)",
      "orange-800": "var(--orange-800)",
      "orange-900": "var(--orange-900)",
      "orange-950": "var(--orange-950)",
      "gold-50": "var(--gold-50)",
      "gold-100": "var(--gold-100)",
      "gold-200": "var(--gold-200)",
      "gold-300": "var(--gold-300)",
      "gold-400": "var(--gold-400)",
      "gold-500": "var(--gold-500)",
      "gold-600": "var(--gold-600)",
      "gold-700": "var(--gold-700)",
      "gold-800": "var(--gold-800)",
      "gold-900": "var(--gold-900)",
      "gold-950": "var(--gold-950)",
      "cocoa-50": "var(--cocoa-50)",
      "cocoa-100": "var(--cocoa-100)",
      "cocoa-200": "var(--cocoa-200)",
      "cocoa-300": "var(--cocoa-300)",
      "cocoa-400": "var(--cocoa-400)",
      "cocoa-500": "var(--cocoa-500)",
      "cocoa-600": "var(--cocoa-600)",
      "cocoa-700": "var(--cocoa-700)",
      "cocoa-800": "var(--cocoa-800)",
      "cocoa-900": "var(--cocoa-900)",
      "cocoa-950": "var(--cocoa-950)",
      "flour-0": "var(--flour-0)",
      "flour-25": "var(--flour-25)",
      "flour-50": "var(--flour-50)",
      "flour-100": "var(--flour-100)",
      "flour-200": "var(--flour-200)",
      "flour-300": "var(--flour-300)",
      "flour-400": "var(--flour-400)",
      "flour-500": "var(--flour-500)",
      "flour-600": "var(--flour-600)",
      "flour-700": "var(--flour-700)",
      "flour-800": "var(--flour-800)",
      "flour-900": "var(--flour-900)",
      "flour-925": "var(--flour-925)",
      "flour-950": "var(--flour-950)",
      "flour-975": "var(--flour-975)",
      "pandan-50": "var(--pandan-50)",
      "pandan-100": "var(--pandan-100)",
      "pandan-200": "var(--pandan-200)",
      "pandan-300": "var(--pandan-300)",
      "pandan-400": "var(--pandan-400)",
      "pandan-500": "var(--pandan-500)",
      "pandan-600": "var(--pandan-600)",
      "pandan-700": "var(--pandan-700)",
      "pandan-800": "var(--pandan-800)",
      "pandan-900": "var(--pandan-900)",
      "pandan-950": "var(--pandan-950)",
      "ube-50": "var(--ube-50)",
      "ube-100": "var(--ube-100)",
      "ube-200": "var(--ube-200)",
      "ube-300": "var(--ube-300)",
      "ube-400": "var(--ube-400)",
      "ube-500": "var(--ube-500)",
      "ube-600": "var(--ube-600)",
      "ube-700": "var(--ube-700)",
      "ube-800": "var(--ube-800)",
      "ube-900": "var(--ube-900)",
      "ube-950": "var(--ube-950)",
      "asul-50": "var(--asul-50)",
      "asul-100": "var(--asul-100)",
      "asul-200": "var(--asul-200)",
      "asul-300": "var(--asul-300)",
      "asul-400": "var(--asul-400)",
      "asul-500": "var(--asul-500)",
      "asul-600": "var(--asul-600)",
      "asul-700": "var(--asul-700)",
      "asul-800": "var(--asul-800)",
      "asul-900": "var(--asul-900)",
      "asul-950": "var(--asul-950)",
      "bg": "var(--bg)",
      "surface": "var(--surface)",
      "surface-sunken": "var(--surface-sunken)",
      "surface-raised": "var(--surface-raised)",
      "surface-inverse": "var(--surface-inverse)",
      "surface-brand": "var(--surface-brand)",
      "on-surface-brand": "var(--on-surface-brand)",
      "ink": "var(--ink)",
      "ink-muted": "var(--ink-muted)",
      "ink-subtle": "var(--ink-subtle)",
      "ink-disabled": "var(--ink-disabled)",
      "ink-inverse": "var(--ink-inverse)",
      "ink-link": "var(--ink-link)",
      "ink-brand": "var(--ink-brand)",
      "border": "var(--border)",
      "border-strong": "var(--border-strong)",
      "border-subtle": "var(--border-subtle)",
      "brand": "var(--brand)",
      "action-primary": "var(--action-primary)",
      "action-primary-hover": "var(--action-primary-hover)",
      "action-primary-pressed": "var(--action-primary-pressed)",
      "on-action-primary": "var(--on-action-primary)",
      "brand-soft": "var(--brand-soft)",
      "on-brand-soft": "var(--on-brand-soft)",
      "accent": "var(--accent)",
      "on-accent": "var(--on-accent)",
      "highlight": "var(--highlight)",
      "on-highlight": "var(--on-highlight)",
      "focus-ring": "var(--focus-ring)",
      "state-hover": "var(--state-hover)",
      "state-pressed": "var(--state-pressed)",
      "scrim": "var(--scrim)",
      "success-fg": "var(--success-fg)",
      "success-bg": "var(--success-bg)",
      "success-border": "var(--success-border)",
      "success-solid": "var(--success-solid)",
      "on-success-solid": "var(--on-success-solid)",
      "warning-fg": "var(--warning-fg)",
      "warning-bg": "var(--warning-bg)",
      "warning-border": "var(--warning-border)",
      "warning-solid": "var(--warning-solid)",
      "on-warning-solid": "var(--on-warning-solid)",
      "danger-fg": "var(--danger-fg)",
      "danger-bg": "var(--danger-bg)",
      "danger-border": "var(--danger-border)",
      "danger-solid": "var(--danger-solid)",
      "on-danger-solid": "var(--on-danger-solid)",
      "info-fg": "var(--info-fg)",
      "info-bg": "var(--info-bg)",
      "info-border": "var(--info-border)",
      "neutral-fg": "var(--neutral-fg)",
      "neutral-bg": "var(--neutral-bg)",
      "inverse-success": "var(--inverse-success)",
      "inverse-danger": "var(--inverse-danger)",
      "inverse-warning": "var(--inverse-warning)",
      "inverse-info": "var(--inverse-info)",
      "fresh-fg": "var(--fresh-fg)",
      "fresh-bg": "var(--fresh-bg)",
      "aging-fg": "var(--aging-fg)",
      "aging-bg": "var(--aging-bg)",
      "dayold-fg": "var(--dayold-fg)",
      "dayold-bg": "var(--dayold-bg)",
      "waste-fg": "var(--waste-fg)",
      "waste-bg": "var(--waste-bg)",
      "soldout-fg": "var(--soldout-fg)",
      "soldout-bg": "var(--soldout-bg)",
      "proofing-fg": "var(--proofing-fg)",
      "proofing-bg": "var(--proofing-bg)",
      "baking-fg": "var(--baking-fg)",
      "baking-bg": "var(--baking-bg)",
      "surface-oven": "var(--surface-oven)",
      "on-surface-oven": "var(--on-surface-oven)",
      "on-surface-oven-muted": "var(--on-surface-oven-muted)",
      "oven-accent": "var(--oven-accent)",
      "surface-butter": "var(--surface-butter)",
      "on-surface-butter": "var(--on-surface-butter)",
      "ink-crust": "var(--ink-crust)",
      "surface-ube": "var(--surface-ube)",
      "on-surface-ube": "var(--on-surface-ube)",
      "on-surface-ube-muted": "var(--on-surface-ube-muted)",
      "ube-accent": "var(--ube-accent)",
      "viz-1": "var(--viz-1)",
      "viz-2": "var(--viz-2)",
      "viz-3": "var(--viz-3)",
      "viz-4": "var(--viz-4)",
      "viz-5": "var(--viz-5)",
      "viz-6": "var(--viz-6)",
      "viz-7": "var(--viz-7)",
      "viz-8": "var(--viz-8)",
      "viz-seq-1": "var(--viz-seq-1)",
      "viz-seq-2": "var(--viz-seq-2)",
      "viz-seq-3": "var(--viz-seq-3)",
      "viz-seq-4": "var(--viz-seq-4)",
      "viz-seq-5": "var(--viz-seq-5)",
      "viz-seq-6": "var(--viz-seq-6)",
      "viz-seq-7": "var(--viz-seq-7)",
      "viz-div-neg-3": "var(--viz-div-neg-3)",
      "viz-div-neg-2": "var(--viz-div-neg-2)",
      "viz-div-neg-1": "var(--viz-div-neg-1)",
      "viz-div-mid": "var(--viz-div-mid)",
      "viz-div-pos-1": "var(--viz-div-pos-1)",
      "viz-div-pos-2": "var(--viz-div-pos-2)",
      "viz-div-pos-3": "var(--viz-div-pos-3)",
      "viz-target": "var(--viz-target)",
      "viz-comparison": "var(--viz-comparison)",
      "viz-grid": "var(--viz-grid)",
      "viz-axis": "var(--viz-axis)",
      "button-primary-bg": "var(--button-primary-bg)",
      "button-primary-bg-hover": "var(--button-primary-bg-hover)",
      "button-primary-fg": "var(--button-primary-fg)",
      "button-secondary-bg": "var(--button-secondary-bg)",
      "button-secondary-border": "var(--button-secondary-border)",
      "button-secondary-fg": "var(--button-secondary-fg)",
      "button-ghost-bg-hover": "var(--button-ghost-bg-hover)",
      "button-danger-bg": "var(--button-danger-bg)",
      "button-danger-fg": "var(--button-danger-fg)",
      "input-bg": "var(--input-bg)",
      "input-bg-readonly": "var(--input-bg-readonly)",
      "input-border": "var(--input-border)",
      "input-border-hover": "var(--input-border-hover)",
      "input-border-invalid": "var(--input-border-invalid)",
      "input-fg": "var(--input-fg)",
      "input-placeholder": "var(--input-placeholder)",
      "control-checked-bg": "var(--control-checked-bg)",
      "control-checked-fg": "var(--control-checked-fg)",
      "table-header-bg": "var(--table-header-bg)",
      "table-row-hover": "var(--table-row-hover)",
      "table-row-selected": "var(--table-row-selected)",
      "table-border": "var(--table-border)",
      "nav-bg": "var(--nav-bg)",
      "nav-item-active-bg": "var(--nav-item-active-bg)",
      "nav-item-active-fg": "var(--nav-item-active-fg)",
      "kpi-delta-up": "var(--kpi-delta-up)",
      "kpi-delta-down": "var(--kpi-delta-down)",
      "tooltip-bg": "var(--tooltip-bg)",
      "tooltip-fg": "var(--tooltip-fg)",
      "toast-bg": "var(--toast-bg)",
      "toast-fg": "var(--toast-fg)",
      "skeleton-base": "var(--skeleton-base)",
      "sync-offline-bg": "var(--sync-offline-bg)",
      "sync-offline-fg": "var(--sync-offline-fg)",
      "timer-track": "var(--timer-track)"
    },
    "fontFamily": {
      "display": [
        "var(--font-display)"
      ],
      "sans": [
        "var(--font-sans)"
      ],
      "mono": [
        "var(--font-mono)"
      ]
    },
    "fontSize": {
      "display-xl": [
        "48px",
        {
          "lineHeight": "52px",
          "fontWeight": "600",
          "letterSpacing": "-0.02em"
        }
      ],
      "display-l": [
        "36px",
        {
          "lineHeight": "42px",
          "fontWeight": "600",
          "letterSpacing": "-0.015em"
        }
      ],
      "display-m": [
        "28px",
        {
          "lineHeight": "34px",
          "fontWeight": "600",
          "letterSpacing": "-0.01em"
        }
      ],
      "display-s": [
        "22px",
        {
          "lineHeight": "28px",
          "fontWeight": "600",
          "letterSpacing": "-0.005em"
        }
      ],
      "hero-xl": [
        "172px",
        {
          "lineHeight": "0.92",
          "fontWeight": "900",
          "letterSpacing": "-0.035em"
        }
      ],
      "hero-l": [
        "112px",
        {
          "lineHeight": "0.94",
          "fontWeight": "900",
          "letterSpacing": "-0.035em"
        }
      ],
      "hero-m": [
        "72px",
        {
          "lineHeight": "0.96",
          "fontWeight": "900",
          "letterSpacing": "-0.03em"
        }
      ],
      "hero-s": [
        "40px",
        {
          "lineHeight": "1",
          "fontWeight": "900",
          "letterSpacing": "-0.03em"
        }
      ],
      "title-serif": [
        "28px",
        {
          "lineHeight": "1.1",
          "fontWeight": "800",
          "letterSpacing": "-0.015em"
        }
      ],
      "heading-l": [
        "20px",
        {
          "lineHeight": "28px",
          "fontWeight": "700",
          "letterSpacing": "-0.01em"
        }
      ],
      "heading-m": [
        "16px",
        {
          "lineHeight": "24px",
          "fontWeight": "700",
          "letterSpacing": "0"
        }
      ],
      "heading-s": [
        "14px",
        {
          "lineHeight": "20px",
          "fontWeight": "700",
          "letterSpacing": "0"
        }
      ],
      "body-l": [
        "16px",
        {
          "lineHeight": "24px",
          "fontWeight": "400",
          "letterSpacing": "0"
        }
      ],
      "body": [
        "14px",
        {
          "lineHeight": "20px",
          "fontWeight": "400",
          "letterSpacing": "0"
        }
      ],
      "body-strong": [
        "14px",
        {
          "lineHeight": "20px",
          "fontWeight": "600",
          "letterSpacing": "0"
        }
      ],
      "body-s": [
        "13px",
        {
          "lineHeight": "18px",
          "fontWeight": "400",
          "letterSpacing": "0"
        }
      ],
      "caption": [
        "12px",
        {
          "lineHeight": "16px",
          "fontWeight": "500",
          "letterSpacing": "0.01em"
        }
      ],
      "overline": [
        "11px",
        {
          "lineHeight": "16px",
          "fontWeight": "700",
          "letterSpacing": "0.08em"
        }
      ],
      "touch-body": [
        "18px",
        {
          "lineHeight": "28px",
          "fontWeight": "400",
          "letterSpacing": "0"
        }
      ],
      "touch-label": [
        "16px",
        {
          "lineHeight": "24px",
          "fontWeight": "600",
          "letterSpacing": "0"
        }
      ],
      "num-hero": [
        "40px",
        {
          "lineHeight": "44px",
          "fontWeight": "700",
          "letterSpacing": "-0.02em"
        }
      ],
      "num-xl": [
        "28px",
        {
          "lineHeight": "32px",
          "fontWeight": "700",
          "letterSpacing": "-0.015em"
        }
      ],
      "num-l": [
        "20px",
        {
          "lineHeight": "28px",
          "fontWeight": "600",
          "letterSpacing": "-0.01em"
        }
      ],
      "num-m": [
        "14px",
        {
          "lineHeight": "20px",
          "fontWeight": "500",
          "letterSpacing": "0"
        }
      ],
      "num-touch": [
        "24px",
        {
          "lineHeight": "32px",
          "fontWeight": "700",
          "letterSpacing": "-0.01em"
        }
      ],
      "mono": [
        "13px",
        {
          "lineHeight": "20px",
          "fontWeight": "450",
          "letterSpacing": "0"
        }
      ]
    },
    "spacing": {
      "0": "var(--space-0)",
      "px": "var(--space-px)",
      "0.5": "var(--space-0\\.5)",
      "1": "var(--space-1)",
      "1.5": "var(--space-1\\.5)",
      "2": "var(--space-2)",
      "3": "var(--space-3)",
      "4": "var(--space-4)",
      "5": "var(--space-5)",
      "6": "var(--space-6)",
      "8": "var(--space-8)",
      "10": "var(--space-10)",
      "12": "var(--space-12)",
      "16": "var(--space-16)",
      "20": "var(--space-20)",
      "24": "var(--space-24)",
      "32": "var(--space-32)"
    },
    "borderRadius": {
      "none": "var(--radius-none)",
      "xs": "var(--radius-xs)",
      "sm": "var(--radius-sm)",
      "DEFAULT": "var(--radius-md)",
      "lg": "var(--radius-lg)",
      "xl": "var(--radius-xl)",
      "2xl": "var(--radius-2xl)",
      "3xl": "var(--radius-3xl)",
      "pill": "var(--radius-pill)"
    },
    "boxShadow": {
      "1": "var(--shadow-1)",
      "2": "var(--shadow-2)",
      "3": "var(--shadow-3)",
      "4": "var(--shadow-4)"
    },
    "screens": {
      "sm": "480px",
      "md": "768px",
      "lg": "1024px",
      "xl": "1280px",
      "2xl": "1536px"
    },
    "zIndex": {
      "base": "0",
      "raised": "10",
      "sticky": "100",
      "header": "200",
      "drawer": "300",
      "overlay": "400",
      "modal": "500",
      "popover": "600",
      "toast": "700",
      "tooltip": "800",
      "command": "900"
    },
    "extend": {
      "transitionDuration": {
        "instant": "var(--duration-instant)",
        "fast": "var(--duration-fast)",
        "base": "var(--duration-base)",
        "slow": "var(--duration-slow)",
        "deliberate": "var(--duration-deliberate)",
        "morph": "var(--duration-morph)",
        "reveal": "var(--duration-reveal)",
        "count": "var(--duration-count)",
        "ambient": "var(--duration-ambient)"
      },
      "transitionTimingFunction": {
        "standard": "var(--ease-standard)",
        "enter": "var(--ease-enter)",
        "exit": "var(--ease-exit)",
        "linear": "var(--ease-linear)",
        "rise": "var(--ease-rise)",
        "morph": "var(--ease-morph)"
      },
      "height": {
        "control": "var(--ph-control-h)",
        "row": "var(--ph-row-h)"
      },
      "minHeight": {
        "touch": "var(--touch-target-min)"
      },
      "minWidth": {
        "touch": "var(--touch-target-min)"
      },
      "maxWidth": {
        "content": "var(--content-max)"
      },
      "fontVariantNumeric": {}
    }
  }
};
