'use client';
// Install the app, on any device, without waiting for the browser's own pop-up.
// Chrome, Edge and Android fire `beforeinstallprompt` once, often before any button is on screen, so the
// event is caught here at module load (this file is imported by the app's providers) and kept for later.
// iPhone, iPad and Mac Safari never fire it, so those get the steps to add it themselves.
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Modal } from '@/design-system';

interface BIPEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

let deferred: BIPEvent | null = null;
let installedNow = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((l) => l());
if (typeof window !== 'undefined') {
  // The offer may have come before this code loaded; the inline script in the root layout kept it.
  const w = window as Window & { __pidolsInstall?: BIPEvent | null; __pidolsInstalled?: boolean };
  if (w.__pidolsInstall) deferred = w.__pidolsInstall;
  if (w.__pidolsInstalled) installedNow = true;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as BIPEvent; emit(); });
  addEventListener('appinstalled', () => { installedNow = true; deferred = null; emit(); });
}

/** How this device installs the app. */
export type InstallMode = 'prompt' | 'ios' | 'mac-safari' | 'android-menu' | 'none';

function detect(): { mode: InstallMode; installed: boolean } {
  if (typeof window === 'undefined') return { mode: 'none', installed: false };
  const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone || installedNow) return { mode: 'none', installed: true };
  if (deferred) return { mode: 'prompt', installed: false };
  const ua = navigator.userAgent;
  const iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); // iPadOS reports as a Mac
  if (iOS) return { mode: 'ios', installed: false };
  const safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS/.test(ua);
  if (/Macintosh/.test(ua) && safari) return { mode: 'mac-safari', installed: false };
  if (/Android/.test(ua) && /Firefox|SamsungBrowser/.test(ua)) return { mode: 'android-menu', installed: false };
  return { mode: 'none', installed: false }; // Chromium that hasn't offered it (yet), or a browser that can't install
}

let snap = { mode: 'none' as InstallMode, installed: false };
const read = () => { const n = detect(); if (n.mode !== snap.mode || n.installed !== snap.installed) snap = n; return snap; };
const SERVER = { mode: 'none' as InstallMode, installed: false };

export function useInstall() {
  const s = useSyncExternalStore((l) => { subs.add(l); return () => subs.delete(l); }, read, () => SERVER);
  return {
    mode: s.mode,
    installed: s.installed,
    canInstall: s.mode !== 'none',
    /** Opens the browser's install dialog. Returns true if the person installed it. */
    install: async () => {
      if (!deferred) return false;
      const e = deferred; deferred = null; emit();
      await e.prompt();
      const { outcome } = await e.userChoice;
      return outcome === 'accepted';
    },
  };
}

const ICON = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, focusable: false };
const SHARE = <svg {...ICON}><path d="M12 3v12" /><path d="m8 7 4-4 4 4" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>;
const PLUS = <svg {...ICON}><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M12 8v8" /><path d="M8 12h8" /></svg>;
const num = (n: number) => <span className="inst-step__n">{n}</span>;

/** The steps for devices whose browser can't show an install dialog. */
export function InstallSteps({ mode, open, onClose, appName = "Pidol's Bakeshop" }: { mode: InstallMode; open: boolean; onClose: () => void; appName?: string }) {
  if (!open) return null;
  const steps: [ReactNode, ReactNode][] =
    mode === 'ios' ? [
      [SHARE, <>Tap <b>Share</b> in Safari’s toolbar (at the bottom on iPhone, at the top on iPad).</>],
      [PLUS, <>Scroll down and tap <b>Add to Home Screen</b>.</>],
      [num(3), <>Tap <b>Add</b>. {appName} appears on your home screen like any other app.</>],
    ] : mode === 'mac-safari' ? [
      [num(1), <>In the menu bar, choose <b>File</b>, then <b>Add to Dock</b>.</>],
      [num(2), <>Click <b>Add</b>. {appName} opens from your Dock in its own window.</>],
    ] : [
      [num(1), <>Open the browser menu (<b>⋮</b> or <b>≡</b>).</>],
      [num(2), <>Tap <b>Install</b> or <b>Add to Home screen</b>, then confirm.</>],
    ];
  return (
    <Modal open title={`Install ${appName}`} description="It opens full screen and keeps you signed in." onClose={onClose} size="sm">
      <ol className="inst-steps">
        {steps.map(([icon, text], i) => <li key={i} className="inst-step"><span className="inst-step__ico">{icon}</span><span>{text}</span></li>)}
      </ol>
    </Modal>
  );
}

/** A plain "Install the app" button: the browser's dialog where there is one, otherwise the steps. */
export function InstallButton({ className = 'install-btn', label = "Install Pidol's Bakeshop" }: { className?: string; label?: string }) {
  const { mode, canInstall, install } = useInstall();
  const [help, setHelp] = useState(false);
  if (!canInstall) return null;
  return (
    <>
      <button type="button" className={className} aria-haspopup={mode === 'prompt' ? undefined : 'dialog'} onClick={() => (mode === 'prompt' ? install() : setHelp(true))}>{label}</button>
      <InstallSteps mode={mode} open={help} onClose={() => setHelp(false)} />
    </>
  );
}

/** Sign-in card: the app icon, what installing gives you, and one Install button. */
export function InstallCard({ title, text }: { title: string; text: string }) {
  const { mode, canInstall, install } = useInstall();
  const [help, setHelp] = useState(false);
  const [done, setDone] = useState(false);
  // Nothing on the server or the first client render, so the card never flashes on devices that can't install.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || (!canInstall && !done)) return null;
  return (
    <section className="inst-card" aria-labelledby="inst-h">
      <img src="/icons/icon-192.png" alt="" width={48} height={48} className="inst-card__icon" />
      <div className="inst-card__text">
        <h2 id="inst-h" className="inst-card__title">{done ? 'Installed. Salamat!' : title}</h2>
        <p className="inst-card__sub" role="status">{done ? 'Open Pidol’s Bakeshop from your home screen or app list.' : text}</p>
      </div>
      {!done && (
        <button type="button" className="inst-card__btn" aria-haspopup={mode === 'prompt' ? undefined : 'dialog'}
          onClick={async () => { if (mode === 'prompt') setDone(await install()); else setHelp(true); }}>
          <svg {...ICON} width={18} height={18} strokeWidth={2.2}><path d="M12 4v11" /><path d="m7 10 5 5 5-5" /><path d="M5 20h14" /></svg>
          Install
        </button>
      )}
      <InstallSteps mode={mode} open={help} onClose={() => setHelp(false)} />
    </section>
  );
}
