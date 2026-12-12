import type { Metadata } from 'next';
import { OG_IMAGE } from '@/lib/seo';
import View from '@/views/site/Franchise';

export const metadata: Metadata = {
  title: "Own a Pidol's franchise",
  description: "Counter, Store and Depot franchise packages from Pidol's Bakeshop. See what's included and apply to open a Pidol's in your town.",
  alternates: { canonical: '/franchise' },
  openGraph: { siteName: "Pidol's Bakeshop", type: 'website', locale: 'en_PH', images: [OG_IMAGE], title: "Own a Pidol's franchise", description: "Counter, Store and Depot franchise packages from Pidol's Bakeshop. See what's included and apply to open a Pidol's in your town.", url: '/franchise' },
};

export default function Page() {
  return <View />;
}
