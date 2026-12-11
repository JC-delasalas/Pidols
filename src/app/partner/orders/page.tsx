import type { Metadata } from 'next';
import View from '@/views/partner/PartnerOrders';

export const metadata: Metadata = { title: 'Club pre-orders' };

export default function Page() {
  return <View />;
}
