'use client';
import { useEffect, useState } from 'react';

/**
 * Registers the service worker (production builds only) and lets people know when a new
 * version is ready, or when the app is ready to use offline.
 */
export function UpdatePrompt() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [offlineReady, setOfflineReady] = useState(false);
  useEffect(() => {
    if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return;
    let reloading = false;
    // Reload only when the person chose "Reload" (not when the first install takes control).
    const onCtrl = () => { if (sessionStorage.getItem('pidols.swUpdate') && !reloading) { reloading = true; sessionStorage.removeItem('pidols.swUpdate'); location.reload(); } };
    navigator.serviceWorker.addEventListener('controllerchange', onCtrl);
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const sw = reg.installing;
        sw?.addEventListener('statechange', () => {
          if (sw.state !== 'installed') return;
          if (navigator.serviceWorker.controller) setWaiting(sw);
          else if (!localStorage.getItem('pidols.offlineReady')) { localStorage.setItem('pidols.offlineReady', '1'); setOfflineReady(true); }
        });
      });
    }).catch(() => undefined);
    return () => navigator.serviceWorker.removeEventListener('controllerchange', onCtrl);
  }, []);
  if (!waiting && !offlineReady) return null;
  return (
    <div className="sw-toast" role="status" aria-live="polite">
      <p>{waiting ? 'A new version of Pidol’s is ready.' : 'Pidol’s is ready to work offline.'}</p>
      <div>
        {waiting && <button type="button" className="sw-toast__go" onClick={() => { sessionStorage.setItem('pidols.swUpdate', '1'); waiting.postMessage('SKIP_WAITING'); }}>Reload</button>}
        <button type="button" className="sw-toast__x" onClick={() => { setWaiting(null); setOfflineReady(false); }}>Dismiss</button>
      </div>
    </div>
  );
}
