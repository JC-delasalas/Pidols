import type { Metadata } from 'next';
import View from '@/views/partner/PartnerOpening';

export const metadata: Metadata = { title: 'Opening checklist' };

export default function Page() {
  return <View />;
}
