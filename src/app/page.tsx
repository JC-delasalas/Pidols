import type { Metadata } from 'next';
import View from '@/views/site/Home';

export const metadata: Metadata = {
  title: { absolute: "Pidol's Bakeshop · Ang tunay na pandesal" },
  description: "Malaki, malaman at masarap: real, full-size pandesal and Filipino breads baked through the day at every Pidol's branch.",
  alternates: { canonical: '/' },
  openGraph: { title: { absolute: "Pidol's Bakeshop · Ang tunay na pandesal" }, description: "Malaki, malaman at masarap: real, full-size pandesal and Filipino breads baked through the day at every Pidol's branch.", url: '/', images: ['/og.jpg'] },
};

export default function Page() {
  return <View />;
}
