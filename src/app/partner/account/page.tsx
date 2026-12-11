import type { Metadata } from 'next';
import View from '@/views/partner/PartnerAccount';

export const metadata: Metadata = { title: 'More' };

export default function Page() {
  return <View />;
}
