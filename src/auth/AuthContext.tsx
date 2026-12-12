'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, can as roleCan, type Permission, type Session } from '../services';

interface AuthState {
  session: Session | null;
  ready: boolean;
  can(p: Permission): boolean;
  setSession(s: Session | null): void;
  signOut(): Promise<void>;
  /** Starts "Login with Velxsyra": OAuth 2.0 authorization code flow with PKCE. */
  startVelxsyra(next?: string): Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);
const VX_KEY = 'pidols.velxsyra.pkce';

const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function pkcePair() {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  return { verifier, challenge };
}
export function takeVelxsyraPkce(): { state: string; verifier: string; next?: string } | null {
  const raw = sessionStorage.getItem(VX_KEY);
  sessionStorage.removeItem(VX_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => api.auth.currentSession().then((s) => { setSession(s); setReady(true); }), []);
  useEffect(() => { refresh(); return api.subscribe(refresh); }, [refresh]);

  const value = useMemo<AuthState>(() => ({
    session, ready,
    can: (p) => roleCan(session?.user.role, p),
    setSession,
    signOut: async () => {
      await api.auth.signOut(); setSession(null);
      // Shared devices: drop cached app pages so the next person doesn't see this one's screens offline.
      navigator.serviceWorker?.controller?.postMessage('PURGE');
    },
    startVelxsyra: async (next) => {
      const { verifier, challenge } = await pkcePair();
      const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
      sessionStorage.setItem(VX_KEY, JSON.stringify({ state, verifier, next }));
      window.location.assign(api.auth.velxsyraAuthorizeUrl(state, challenge));
    },
  }), [session, ready]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside <AuthProvider>');
  return v;
}
