import type { Metadata } from 'next';
import View from '@/views/club/ClubHome';

export const metadata: Metadata = { title: 'Home' };

export default function Page() {
  return <View />;
}
