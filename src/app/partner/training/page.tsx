import type { Metadata } from 'next';
import View from '@/views/partner/PartnerTraining';

export const metadata: Metadata = { title: 'Training' };

export default function Page() {
  return <View />;
}
