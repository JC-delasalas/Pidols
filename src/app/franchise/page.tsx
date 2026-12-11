import type { Metadata } from 'next';
import View from '@/views/site/Franchise';

export const metadata: Metadata = { title: "Own a Pidol's franchise" };

export default function Page() {
  return <View />;
}
