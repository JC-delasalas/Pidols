'use client';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from '@/lib/router';
import { Forbidden } from '@/views/system/Forbidden';
import type { Permission } from '../services';
import { useAuth } from './AuthContext';

/** Route guard: signed out → sign-in page (then back here); signed in without the permission → 403. */
export function RequireAuth({ perm, children }: { perm: Permission; children: ReactNode }) {
  const { session, ready, can } = useAuth();
  const loc = useLocation();
  if (!ready) return <div className="boot" role="status" aria-live="polite">Loading…</div>;
  if (!session) return <Navigate to={`/signin?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  if (!can(perm)) return <Forbidden need={perm} />;
  return <>{children}</>;
}
