import type { Metadata } from 'next';
import View from '@/views/partner/PartnerCourse';

export const metadata: Metadata = { title: 'Course' };

export default function Page() {
  return <View />;
}
