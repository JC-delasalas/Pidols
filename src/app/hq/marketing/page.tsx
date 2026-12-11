import type { Metadata } from 'next';
import View from '@/views/hq/HqMarketing';

export const metadata: Metadata = { title: 'Marketing' };

export default function Page() {
  return <View />;
}
