import type { Metadata } from 'next';
import View from '@/views/partner/PartnerCompliance';

export const metadata: Metadata = { title: 'Permits and audits' };

export default function Page() {
  return <View />;
}
