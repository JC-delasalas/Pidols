import type { Metadata } from 'next';
import { ClubTrack as View } from '@/views/club/ClubTrack';

export const metadata: Metadata = { title: 'Track order' };

export default function Page() {
  return <View />;
}
