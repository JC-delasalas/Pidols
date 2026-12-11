'use client';
import { useEffect, useState } from 'react';

interface BIPEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }

/** Offers "Install the app" where the browser supports it (Chrome, Edge, Android). */
export function useInstall() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    if (matchMedia('(display-mode: standalone)').matches) setInstalled(true);
    const h = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    const done = () => { setInstalled(true); setEvt(null); };
    addEventListener('beforeinstallprompt', h); addEventListener('appinstalled', done);
    return () => { removeEventListener('beforeinstallprompt', h); removeEventListener('appinstalled', done); };
  }, []);
  return { canInstall: !!evt && !installed, installed, install: async () => { if (!evt) return; await evt.prompt(); await evt.userChoice; setEvt(null); } };
}

export function InstallButton({ className = 'install-btn' }: { className?: string }) {
  const { canInstall, install } = useInstall();
  if (!canInstall) return null;
  return <button type="button" className={className} onClick={install}>Install the app</button>;
}
