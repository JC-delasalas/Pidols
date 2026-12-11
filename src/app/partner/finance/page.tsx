import type { Metadata } from 'next';
import View from '@/views/partner/PartnerFinance';
import { RequireAuth } from '@/auth/RequireAuth';

export const metadata: Metadata = { title: 'Royalties and fees' };

export default function Page() {
  return <RequireAuth perm="branch:finance"><View /></RequireAuth>;
}
