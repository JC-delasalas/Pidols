import type { Metadata } from 'next';
import View from '@/views/hq/HqOnboarding';

export const metadata: Metadata = { title: 'Openings' };

export default function Page() {
  return <View />;
}
