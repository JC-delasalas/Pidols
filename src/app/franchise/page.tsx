import type { Metadata } from 'next';
import View from '@/views/site/Franchise';

export const metadata: Metadata = {
  title: "Own a Pidol's franchise",
  description: "Counter, Store and Depot franchise packages from Pidol's Bakeshop. See what's included and apply to open a Pidol's in your town.",
  alternates: { canonical: '/franchise' },
  openGraph: { title: "Own a Pidol's franchise", description: "Counter, Store and Depot franchise packages from Pidol's Bakeshop. See what's included and apply to open a Pidol's in your town.", url: '/franchise', images: ['/og.jpg'] },
};

export default function Page() {
  return <View />;
}
