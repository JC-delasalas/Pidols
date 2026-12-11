'use client';
// Small helpers over next/navigation so views read like plain React.
import { useEffect } from 'react';
import { useParams as useNextParams, usePathname, useRouter, useSearchParams as useNextSearch } from 'next/navigation';

type NavOpts = { replace?: boolean };
export function useNavigate() {
  const r = useRouter();
  return (to: string | number, o: NavOpts = {}) => {
    if (typeof to === 'number') return r.back();
    if (o.replace) r.replace(to); else r.push(to);
  };
}
export function useSearchParams(): [URLSearchParams] {
  const s = useNextSearch();
  return [new URLSearchParams(s ? s.toString() : '')];
}
export function useParams<T extends Record<string, string>>() {
  return useNextParams() as unknown as T;
}
export function useLocation() {
  const pathname = usePathname() || '/';
  const s = useNextSearch();
  const search = s && s.toString() ? `?${s}` : '';
  const hash = typeof window !== 'undefined' ? window.location.hash : '';
  return { pathname, search, hash };
}
export function Navigate({ to, replace }: { to: string; replace?: boolean }) {
  const r = useRouter();
  useEffect(() => { if (replace) r.replace(to); else r.push(to); }, [to, replace, r]);
  return null;
}
