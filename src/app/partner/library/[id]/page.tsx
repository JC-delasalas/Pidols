import type { Metadata } from 'next';
import View from '@/views/partner/PartnerLibraryDoc';

export const metadata: Metadata = { title: 'Document' };

export default function Page() {
  return <View />;
}
