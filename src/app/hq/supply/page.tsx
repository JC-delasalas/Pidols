import type { Metadata } from 'next';
import View from '@/views/hq/HqSupply';

export const metadata: Metadata = { title: 'Supply orders' };

export default function Page() {
  return <View />;
}
