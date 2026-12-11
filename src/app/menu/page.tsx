import type { Metadata } from 'next';
import View from '@/views/site/Menu';

export const metadata: Metadata = {
  title: 'Menu',
  description: "The full Pidol's menu with today's prices: pandesal, ensaymada, mamon, pianono, Happy Boxes, cookie jars and coffee.",
  alternates: { canonical: '/menu' },
  openGraph: { title: "Pidol's menu and prices", description: "The full Pidol's menu with today's prices: pandesal, ensaymada, mamon, pianono, Happy Boxes, cookie jars and coffee.", url: '/menu', images: ['/og.jpg'] },
};

export default function Page() {
  return <View />;
}
