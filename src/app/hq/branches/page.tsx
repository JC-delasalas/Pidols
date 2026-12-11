import type { Metadata } from 'next';
import View from '@/views/hq/HqBranches';

export const metadata: Metadata = { title: 'Branches' };

export default function Page() {
  return <View />;
}
