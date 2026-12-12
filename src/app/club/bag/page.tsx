import type { Metadata } from 'next';
import View from '@/views/club/ClubBag';

export const metadata: Metadata = { title: 'Your bag' };

export default function Page() {
  return <View />;
}
