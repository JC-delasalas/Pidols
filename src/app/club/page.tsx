import type { Metadata } from 'next';
import View from '@/views/club/ClubHome';

export const metadata: Metadata = { title: 'Bread Club' };

export default function Page() {
  return <View />;
}
