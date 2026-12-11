import type { Metadata } from 'next';
import View from '@/views/hq/HqComms';

export const metadata: Metadata = { title: 'Announcements' };

export default function Page() {
  return <View />;
}
