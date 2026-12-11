import type { Metadata } from 'next';
import View from '@/views/partner/PartnerMarketing';
import { RequireAuth } from '@/auth/RequireAuth';

export const metadata: Metadata = { title: 'Marketing' };

export default function Page() {
  return <RequireAuth perm="branch:finance"><View /></RequireAuth>;
}
