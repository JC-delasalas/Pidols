import type { Metadata } from 'next';
import View from '@/views/partner/PartnerToday';

export const metadata: Metadata = { title: 'Today' };

export default function Page() {
  return <View />;
}
