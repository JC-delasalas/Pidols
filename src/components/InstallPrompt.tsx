'use client';
import { useEffect, useState } from 'react';

interface BIPEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }

// The browser fires beforeinstallprompt once, often before React mounts a page.
// Catch it as soon as this module loads so a button on any page can still use it.
let saved: BIPEvent | null = null;
let isInstalled = false;
const subs = new Set<() => void>();
const notify = () => subs.forEach((f) => f());
if (typeof window !== 'undefined') {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); saved = e as BIPEvent; notify(); });
  addEventListener('appinstalled', () => { isInstalled = true; saved = null; notify(); });
}

function standalone() {
  return matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}
/** iPhone and iPad never fire beforeinstallprompt: people add the app from Safari's Share menu. */
function isIOS() {
  const ua = navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/** Offers "Install the app" where the browser supports it (Chrome, Edge, Android). */
export function useInstall() {
  const [, force] = useState(0);
  const [env, setEnv] = useState({ installed: false, ios: false });
  useEffect(() => {
    setEnv({ installed: standalone(), ios: isIOS() });
    const f = () => force((n) => n + 1);
    subs.add(f);
    return () => { subs.delete(f); };
  }, []);
  const installed = env.installed || isInstalled;
  return {
    canInstall: !!saved && !installed,
    installed,
    ios: env.ios && !installed,
    install: async () => { const e = saved; if (!e) return; await e.prompt(); await e.userChoice; saved = null; notify(); },
  };
}

export function InstallButton({ className = 'install-btn' }: { className?: string }) {
  const { canInstall, install } = useInstall();
  if (!canInstall) return null;
  return <button type="button" className={className} onClick={install}>Install the app</button>;
}

/** A small card with an Install button, for pages people open before they have the app (sign in). */
export function InstallCard({ title = 'Get the app on your phone', text = 'Opens in one tap from your home screen, like any other app.' }: { title?: string; text?: string }) {
  const { canInstall, ios, install } = useInstall();
  const [steps, setSteps] = useState(false);
  if (!canInstall && !ios) return null;
  return (
    <section className="install-card" aria-labelledby="install-card-t">
      <img src="/icons/icon-192.png" alt="" width={44} height={44} />
      <div className="install-card__body">
        <h2 id="install-card-t">{title}</h2>
        <p>{text}</p>
        {ios && steps && (
          <ol className="install-card__steps">
            <li>Open this page in Safari.</li>
            <li>Tap the Share button <span aria-hidden="true">(the square with an arrow)</span>.</li>
            <li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li>
          </ol>
        )}
      </div>
      {canInstall
        ? <button type="button" className="install-btn" onClick={install}>Install</button>
        : <button type="button" className="install-btn" aria-expanded={steps} onClick={() => setSteps(!steps)}>{steps ? 'Hide steps' : 'How to install'}</button>}
    </section>
  );
}
