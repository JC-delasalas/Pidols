import type { Metadata } from 'next';
import View from '@/views/partner/PartnerProduction';

export const metadata: Metadata = { title: 'Bake board' };

export default function Page() {
  return <View />;
}
