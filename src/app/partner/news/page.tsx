import type { Metadata } from 'next';
import View from '@/views/partner/PartnerNews';

export const metadata: Metadata = { title: 'News from HQ' };

export default function Page() {
  return <View />;
}
