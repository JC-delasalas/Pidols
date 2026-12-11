# AuditLog

The immutable record: who, what, before → after, why, when and from which device.

## Anatomy

1. Avatar
2. Sentence: actor, role, action, entity (mono)
3. Diff list: field, old (struck, `danger-fg`), new (`success-fg`)
4. Reason in quotes
5. Time and source (web, tablet, mobile, sync, system); "synced late" flag

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | n/a |
| disabled | n/a |
| loading | Skeleton rows. |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | Entries made offline carry the device time and "synced late". |

## Keyboard and screen readers

- **ARIA:** Ordered list; diffs use `<del>`/`<ins>`.

## Do and don't

- ✅ Log every money, quantity and status change
- ❌ Allow edits or deletes of log entries

## What you provide

`entries` ({actor, role, action, entity, diff, reason, time, source, syncedLate}), `dense`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.AuditLog entries={[{ actor: 'Ana Reyes', role: 'Branch Supervisor', action: 'changed actual yield on', entity: 'B-0412', diff: [{ field: 'Actual yield', from: '20', to: '19' }], time: '6:34 AM', source: 'tablet' }]} />
```
