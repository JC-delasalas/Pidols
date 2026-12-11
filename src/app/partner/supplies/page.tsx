import type { Metadata } from 'next';
import View from '@/views/partner/PartnerSupplies';

export const metadata: Metadata = { title: 'Order supplies' };

export default function Page() {
  return <View />;
}
