'use client';
import { useEffect, useState } from 'react';

/** Tells people when they're offline, and that the app keeps working from its offline copy. */
export function NetworkStatus() {
  const [online, setOnline] = useState(true);
  useEffect(() => { setOnline(navigator.onLine); }, []);
  const [back, setBack] = useState(false);
  useEffect(() => {
    const on = () => { setOnline(true); setBack(true); setTimeout(() => setBack(false), 4000); };
    const off = () => setOnline(false);
    addEventListener('online', on); addEventListener('offline', off);
    return () => { removeEventListener('online', on); removeEventListener('offline', off); };
  }, []);
  return (
    <div className="net" role="status" aria-live="polite">
      {!online && <p className="net__msg net__msg--off">You're offline. Pidol's still works: changes are saved on this device.</p>}
      {online && back && <p className="net__msg">Back online.</p>}
    </div>
  );
}
