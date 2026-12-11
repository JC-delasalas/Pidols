// @meta group="Organisms" height=570 subtitle="⌘K / Ctrl K: jump to any branch, record or action. Role-aware"
function App() {
  const groups = [
    { label: 'Branches', items: [{ id: 'b1', label: 'Sto. Tomas – Poblacion', hint: 'STB-01 · Batangas', icon: 'store' }, { id: 'b2', label: 'Davao – Matina', hint: 'DVO-20 · VisMin', icon: 'store' }] },
    { label: 'Records', items: [{ id: 'r1', label: 'PO-2026-00412', hint: 'Commissary · Submitted', icon: 'truck' }, { id: 'r2', label: 'Royalty invoice RI-2611-0031', hint: 'Due 15 Dec', icon: 'receipt' }] },
    { label: 'Actions', items: [{ id: 'a1', label: 'Log wastage', icon: 'trash-2', shortcut: ['W'] }, { id: 'a2', label: 'New bake plan', icon: 'plus', shortcut: ['N', 'B'] }, { id: 'a3', label: 'Approve royalty waiver', icon: 'circle-check', disabled: true, reason: 'Franchise Manager only' }, { id: 'a4', label: 'Switch to dark theme', icon: 'moon' }] },
  ];
  return <div style={{ height: 520 }}><P.CommandPalette inline groups={groups} /></div>;
}
