import type { Metadata } from 'next';
import View from '@/views/club/ClubPlans';

export const metadata: Metadata = { title: 'Bread plan' };

export default function Page() {
  return <View />;
}
