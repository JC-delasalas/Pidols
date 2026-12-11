import type { Metadata } from 'next';
import View from '@/views/partner/PartnerReports';
import { RequireAuth } from '@/auth/RequireAuth';

export const metadata: Metadata = { title: 'Unit reports' };

export default function Page() {
  return <RequireAuth perm="branch:finance"><View /></RequireAuth>;
}
