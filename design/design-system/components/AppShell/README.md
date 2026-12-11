# AppShell

The frame of every surface: desktop sidebar, branch-tablet top bar, or mobile tab bar.

## Logo

AppShell composes the `Logo` atom. Pass the half-body mascot icon (`pidols-mascot-icon.png`) as `logoSrc`; `logoVariant="badge"` takes the cut-out badge instead. Never a head-shot crop.

## Variants

| Variant | Use |
| --- | --- |
| `desktop` | HQ and franchisee portal: sidebar (`shell-sidebar`) with role-filtered groups, header with `ScopeSwitcher`, `SyncIndicator`, notifications, ⌘K search. |
| `tablet` | Branch back-office: brand + branch + shift, big nav tabs (52px), sync and the signed-in baker. |
| `mobile` | Area-manager app: top bar with title and compact sync, bottom tab bar (5 items, 56px). |
| `tone="brand"` | Website-family chrome: transparent bar with the mascot icon (the Logo atom, `icon`, 52px; 58px on tablet); mobile tab bar floats on `surface-oven` (`radius-3xl`) with `oven-accent` for the active tab; tablet top bar and desktop sidebar on `surface-oven` with butter pill for the active item. Use for the Bread Club app and franchise apps. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | n/a |
| disabled | n/a |
| loading | Skeleton content area; the shell renders first. |
| error | Full-page `EmptyState kind=error` inside the content area. |
| read-only | n/a |
| skeleton | n/a |
| offline | Header shows `SyncIndicator` offline; content stays usable. |

## Keyboard and screen readers

- **Keyboard:** Skip link to main content first in Tab order; ⌘K opens search.
- **ARIA:** `<aside>` + `<nav aria-label="Primary">`, `aria-current="page"` on the active item, `<main>` for content.

## Do and don't

- ✅ Show only the nav items a role can use; lock (don't hide) items a role may request
- ❌ More than 7 items in a nav group

## What you provide

`variant`, `nav` (desktop: groups; tablet/mobile: flat items), `active`, `onNavigate`, `header`, `user`, `sync`, `logoSrc`, `title`, `subtitle`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.AppShell logoSrc={logo} nav={nav} active="home" user={me} sync={{ state: 'online', lastSynced: '6:41 AM' }} header={<P.ScopeSwitcher …/>}>…</P.AppShell>
<P.AppShell variant="mobile" tone="brand" logoSrc={mascotIcon} title="Premium Bread Club" nav={nav} active="home">…</P.AppShell>
```
