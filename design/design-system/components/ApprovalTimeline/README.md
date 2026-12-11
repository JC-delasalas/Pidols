# ApprovalTimeline

Who did what, when, and who is next, for approvals and lifecycles.

## Anatomy

1. Step dot: done (success), current (warning, halo), pending (outline), rejected (danger), returned (info), skipped
2. Title
3. Meta: actor · role · time · SLA
4. Note

## Variants

| Variant | Use |
| --- | --- |
| `vertical` | Default. |
| `horizontal` | Wizards and short lifecycles. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | `current` step has `aria-current="step"`. |
| disabled | n/a |
| loading | n/a |
| error | Rejected step + note with the reason. |
| read-only | n/a |
| skeleton | n/a |
| offline | Steps done offline show "(pending sync)". |

## Keyboard and screen readers

- **ARIA:** Ordered list; status is appended as hidden text.

## Do and don't

- ✅ Show the SLA and call out breaches
- ❌ Hide rejected steps on resubmission: history stays

## What you provide

`steps` ({label, status: done|current|pending|rejected|returned|skipped, actor, role, time, sla, slaBreached, note}), `orientation`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.ApprovalTimeline steps={[{ label: 'Submitted', status: 'done', actor: 'Ana Reyes', time: '1:12 PM' }, { label: 'Commissary confirmation', status: 'current', sla: 'due 6:00 PM' }]} />
```
