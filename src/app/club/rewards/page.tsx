import type { Metadata } from 'next';
import View from '@/views/club/ClubRewards';

export const metadata: Metadata = { title: 'Rewards' };

export default function Page() {
  return <View />;
}
