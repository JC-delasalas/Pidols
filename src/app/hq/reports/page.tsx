import type { Metadata } from 'next';
import View from '@/views/hq/HqReports';

export const metadata: Metadata = { title: 'Unit reports' };

export default function Page() {
  return <View />;
}
