import type { Metadata } from 'next';
import View from '@/views/site/Privacy';

export const metadata: Metadata = {
  title: 'Privacy notice',
  description: "How Pidol's Bakeshop collects, uses and protects your personal data under the Data Privacy Act of 2012 (RA 10173).",
  alternates: { canonical: '/privacy' },
};

export default function Page() {
  return <View />;
}
