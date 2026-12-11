import type { Metadata } from 'next';
import View from '@/views/hq/HqTeam';
import { RequireAuth } from '@/auth/RequireAuth';

export const metadata: Metadata = { title: 'Team and access' };

export default function Page() {
  return <RequireAuth perm="hq:admin"><View /></RequireAuth>;
}
