import type { Metadata } from 'next';
import View from '@/views/hq/HqPipeline';

export const metadata: Metadata = { title: 'Franchise pipeline' };

export default function Page() {
  return <View />;
}
