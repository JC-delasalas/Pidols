import type { Metadata } from 'next';
import View from '@/views/app/OpenApp';

export const metadata: Metadata = { title: 'Opening your app', robots: { index: false } };

export default function Page() {
  return <View />;
}
