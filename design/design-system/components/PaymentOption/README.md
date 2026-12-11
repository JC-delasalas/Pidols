# PaymentOption

One payment method in checkout.

**Use it for:** Checkout, top-ups, paying a royalty statement in the app.  

## Anatomy

1. Mark tile (88 × 44): the provider's own logo, unaltered, on white (`logo`); Maya's on black (`logoTone="dark"`), as Maya shows it; Visa and Mastercard side by side for cards (`logo={[visa, mastercard]}`). Cash keeps the ₱ letter mark on `surface-oven`.
2. Method name and detail (masked account)
3. Radio dot that pops in when chosen

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | Selected: `ink` border and a dot that pops in. Under `prefers-reduced-motion: reduce` it shows its end state at once. |
| disabled | Method unavailable: say why in the detail line. |
| loading | n/a |
| error | Show the provider's error under the group. |
| read-only | n/a |
| skeleton | Row blocks. |
| offline | Cash only; wallets show "Needs a connection". |

## Brand marks

- Never recolour, crop, stretch or redraw a provider's logo, and keep the clear space the tile gives it.
- The files in Assets › Payment logos are the current public marks. When Pidol's signs with a payment gateway (PayMongo, Xendit and similar), swap in the files from that merchant kit; the blob names in `sample.payLogos` are the only place to change.
- The method name stays as text next to the logo, so screen readers and people who don't know the logo still read it.

## Keyboard and screen readers

- **Keyboard:** Tab to each option; Enter or Space chooses.
- **ARIA:** `role=radio` with `aria-checked`, inside a labelled `role=radiogroup`.

## Do and don't

- ✅ Use a neutral letter or icon mark
- ✅ Mask account details: 0917 ••• 4567
- ❌ Draw a provider's logo or brand colours
- ❌ Collect card numbers in the app: hand off to the provider's page

## What you provide

`logo` (one src or an array), or `logoSrc` and `secondLogoSrc` from canvas markup, `logoTone`, `mark` or `icon`, `title`, `detail`, `selected`, `onSelect`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.PaymentOption mark="G" title="GCash" detail="Linked to 0917 ••• 4567" selected={m === 'gcash'} onSelect={() => setM('gcash')} />
```
