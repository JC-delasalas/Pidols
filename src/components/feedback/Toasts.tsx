'use client';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { Toast, Toaster } from '@/design-system';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';
interface Item { id: number; tone: Tone; title: string; description?: string; action?: { label: string; onClick: () => void } }
const Ctx = createContext<(t: Omit<Item, 'id'>) => void>(() => undefined);
let n = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const dismiss = (id: number) => setItems((xs) => xs.filter((x) => x.id !== id));
  const push = useCallback((t: Omit<Item, 'id'>) => {
    const id = ++n;
    setItems((xs) => [...xs.slice(-2), { ...t, id }]);
    setTimeout(() => dismiss(id), 6000);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <Toaster position="bottom-center">
        {items.map((t) => <Toast key={t.id} tone={t.tone} title={t.title} description={t.description} onDismiss={() => dismiss(t.id)}
          action={t.action ? { label: t.action.label, onClick: () => { dismiss(t.id); t.action!.onClick(); } } : undefined} />)}
      </Toaster>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);
