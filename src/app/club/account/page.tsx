import type { Metadata } from 'next';
import View from '@/views/club/ClubAccount';

export const metadata: Metadata = { title: 'Me' };

export default function Page() {
  return <View />;
}
