import type { Metadata } from 'next';
import View from '@/views/hq/HqOverview';

export const metadata: Metadata = { title: 'Network overview' };

export default function Page() {
  return <View />;
}
