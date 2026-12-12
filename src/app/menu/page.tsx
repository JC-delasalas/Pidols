import type { Metadata } from 'next';
import { OG_IMAGE } from '@/lib/seo';
import View from '@/views/site/Menu';

export const metadata: Metadata = {
  title: 'Menu',
  description: "The full Pidol's menu with today's prices: pandesal, ensaymada, mamon, pianono, Happy Boxes, cookie jars and coffee.",
  alternates: { canonical: '/menu' },
  openGraph: { siteName: "Pidol's Bakeshop", type: 'website', locale: 'en_PH', images: [OG_IMAGE], title: "Pidol's menu and prices", description: "The full Pidol's menu with today's prices: pandesal, ensaymada, mamon, pianono, Happy Boxes, cookie jars and coffee.", url: '/menu' },
};

export default function Page() {
  return <View />;
}
