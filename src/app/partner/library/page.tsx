import type { Metadata } from 'next';
import View from '@/views/partner/PartnerLibrary';

export const metadata: Metadata = { title: 'SOPs and brand' };

export default function Page() {
  return <View />;
}
