import type { Metadata } from 'next';
import { ClubOrders as View } from '@/views/club/ClubTrack';

export const metadata: Metadata = { title: 'My orders' };

export default function Page() {
  return <View />;
}
