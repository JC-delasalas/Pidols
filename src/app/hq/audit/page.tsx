import type { Metadata } from 'next';
import View from '@/views/hq/HqAudit';

export const metadata: Metadata = { title: 'Audit log' };

export default function Page() {
  return <View />;
}
