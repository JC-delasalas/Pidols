'use client';
import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AuthProvider } from '@/auth/AuthContext';
import { NetworkStatus } from '@/components/pwa/NetworkStatus';
import { RouteFocus } from '@/components/layout/RouteFocus';
import { ToastProvider } from '@/components/feedback/Toasts';
import { UpdatePrompt } from '@/components/pwa/UpdatePrompt';
// Loaded with the app so the browser's one-time install offer is caught before any Install button mounts.
import '@/components/pwa/InstallPrompt';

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

/** App-wide providers. The design system loads synchronously (see src/ds.ts), so pages render on the server. */
export function Providers({ children }: { children: ReactNode }) {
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
