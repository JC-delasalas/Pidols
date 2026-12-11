'use client';
// Installed-app start page (manifest start_url): send people to the app for their role, or to sign in.
import { useEffect } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { useNavigate } from '@/lib/router';
import { homeFor } from '@/services/roles';

export default function OpenApp() {
  const { session, ready } = useAuth();
  const nav = useNavigate();
  useEffect(() => {
    if (!ready) return;
    nav(session ? homeFor(session.user.role) : '/signin', { replace: true });
  }, [ready, session, nav]);
  return (
    <main id="main" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#fbf5ee', color: '#24120c', font: '600 16px system-ui' }}>
      <p role="status">Opening Pidol’s…</p>
    </main>
  );
}
