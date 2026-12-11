import type { Metadata } from 'next';
import View from '@/views/partner/PartnerStock';

export const metadata: Metadata = { title: 'Shelf and wastage' };

export default function Page() {
  return <View />;
}
