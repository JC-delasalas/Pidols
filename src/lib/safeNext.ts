// Only allow redirects back into this site. Browsers treat "/\host" like "//host",
// so resolve against our own origin and compare origins instead of string checks.
export function safeNext(next: string | null | undefined): string | null {
  if (!next || typeof window === 'undefined') return null;
  if (!next.startsWith('/') || /[\\\u0000-\u001f]/.test(next)) return null;
  try {
    const u = new URL(next, window.location.origin);
    if (u.origin !== window.location.origin) return null;
    const path = u.pathname + u.search + u.hash;
    return path === '/signin' || path.startsWith('/signin?') ? null : path;
  } catch { return null; }
}
