'use client';
import { useAuth } from '@/auth/AuthContext';
import { EmptyState, Button } from '@/design-system';
import { useTitle } from '@/hooks/useTitle';
import { homeFor, ROLE_LABEL, type Permission } from '@/services';

const NEED: Record<Permission, string> = {
  'club:use': 'a Bread Club customer account', 'branch:view': 'a franchisee or branch team account', 'branch:operate': 'a franchisee or branch team account',
  'branch:finance': 'a franchisee account', 'hq:view': 'an HQ account', 'hq:approve': 'an HQ manager or admin account', 'hq:admin': 'an HQ admin account',
};

export function Forbidden({ need }: { need: Permission }) {
  const TITLE = 'Not available for your role';
  useTitle(TITLE);
  const { session, signOut } = useAuth();
  return (
    <main id="main" tabIndex={-1} className="plain-page">
      <h1 className="sr-only">{TITLE}</h1>
      <EmptyState kind="no-access" title="This part of Pidol’s isn’t for your role"
        description={`You're signed in as ${session?.user.name} (${session ? ROLE_LABEL[session.user.role] : ''}). This page needs ${NEED[need]}.`}
        action={<Button href={session ? homeFor(session.user.role) : '/'}>Go to my app</Button>}
        secondaryAction={<Button variant="secondary" onClick={async () => { await signOut(); location.assign('/signin'); }}>Switch account</Button>} />
    </main>
  );
}
