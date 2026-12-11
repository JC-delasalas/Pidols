import type { Metadata } from 'next';
import View from '@/views/hq/HqRoyalties';

export const metadata: Metadata = { title: 'Royalties and fees' };

export default function Page() {
  return <View />;
}
