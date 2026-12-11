import type { Metadata } from 'next';
import View from '@/views/hq/HqCompliance';

export const metadata: Metadata = { title: 'Compliance' };

export default function Page() {
  return <View />;
}
