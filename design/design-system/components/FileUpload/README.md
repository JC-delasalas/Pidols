# FileUpload

Drop zone plus a file list with per-file progress, offline queue and errors.

## Anatomy

1. Dashed drop zone with `cloud-upload` icon
2. "Choose files" link-button and hint (types, size)
3. File rows: icon, name, size, progress / status, remove or retry

## States

| State | Treatment |
| --- | --- |
| hover | Drop zone border `focus-ring`, fill `info-bg` while dragging. |
| focus | Ring on "Choose files". |
| active | Per-file `ProgressBar`. |
| disabled | Zone dimmed, button disabled. |
| loading | Row shows progress. |
| error | Row in `danger-bg` with the reason and a retry button. |
| read-only | List only, no zone. |
| skeleton | Zone block. |
| offline | Files queue on the device: row says "Queued, uploads when online". |

## Keyboard and screen readers

- **Keyboard:** Tab to "Choose files", Enter opens the picker. Row actions are buttons.
- **ARIA:** Hidden native input; list `aria-label="Attached files"`; progress bars labelled with the file name.

## Do and don't

- ✅ State limits up front: "PDF, JPG or PNG up to 10 MB"
- ❌ Reject silently

## What you provide

`files` ({name,size,status,progress,error}), `onFiles(FileList[])`, `onRemove(file)`, `accept`, `offline`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.FileUpload label="Site approval documents" files={files} onFiles={add} onRemove={remove} offline={!online} />
```
