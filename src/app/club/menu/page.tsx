import type { Metadata } from 'next';
import View from '@/views/club/ClubMenu';

export const metadata: Metadata = { title: 'Menu' };

export default function Page() {
  return <View />;
}
