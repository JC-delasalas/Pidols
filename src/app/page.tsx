import type { Metadata } from 'next';
import { OG_IMAGE } from '@/lib/seo';
import View from '@/views/site/Home';

export const metadata: Metadata = {
  title: { absolute: "Pidol's Bakeshop · Ang tunay na pandesal" },
  description: "Malaki, malaman at masarap: real, full-size pandesal and Filipino breads baked through the day at every Pidol's branch.",
  alternates: { canonical: '/' },
  openGraph: { siteName: "Pidol's Bakeshop", type: 'website', locale: 'en_PH', images: [OG_IMAGE], title: { absolute: "Pidol's Bakeshop · Ang tunay na pandesal" }, description: "Malaki, malaman at masarap: real, full-size pandesal and Filipino breads baked through the day at every Pidol's branch.", url: '/' },
};

export default function Page() {
  return <View />;
}
