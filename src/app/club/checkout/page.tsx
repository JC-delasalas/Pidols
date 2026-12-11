import type { Metadata } from 'next';
import View from '@/views/club/ClubCheckout';

export const metadata: Metadata = { title: 'Checkout' };

export default function Page() {
  return <View />;
}
