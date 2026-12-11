'use client';
import * as React from 'react';
import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AuthProvider } from '@/auth/AuthContext';
import { NetworkStatus } from '@/components/NetworkStatus';
import { RouteFocus } from '@/components/RouteFocus';
import { ToastProvider } from '@/components/Toasts';
import { UpdatePrompt } from '@/components/UpdatePrompt';

/**
 * Same-origin <a href="/…"> links in the views go through the Next.js router (no full reload),
 * while keeping real links for keyboard users, middle-click and "open in new tab".
 */
function LinkInterceptor() {
  const router = useRouter();
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || !a.href || a.target || a.hasAttribute('download') || a.dataset.native !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return; // in-page anchor
      e.preventDefault();
      router.push(url.pathname + url.search + url.hash);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [router]);
  return null;
}

/**
 * The Pidol's HQ design system ships as a prebuilt browser bundle that reads a global React and
 * registers window.Pidols. We load it once on the client, then render the app.
 */
export function Providers({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(() => typeof window !== 'undefined' && !!window.Pidols);
  useEffect(() => {
    if (ready) return;
    window.React = React;
    import('@/vendor/pidols-ds.js').then(() => setReady(true));
  }, [ready]);
  if (!ready) {
    return (
      <div className="boot" role="status" aria-live="polite">
        <img src="/img/logo/mascot-badge-320.webp" alt="" width={120} height={150} style={{ height: 150, width: 'auto' }} />
        <p>Loading Pidol’s…</p>
      </div>
    );
  }
  return (
    <AuthProvider>
      <ToastProvider>
        {children}
        <RouteFocus />
        <NetworkStatus />
        <UpdatePrompt />
        <LinkInterceptor />
      </ToastProvider>
    </AuthProvider>
  );
}
