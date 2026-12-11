import type { Metadata } from 'next';
import View from '@/views/auth/VelxsyraCallback';

export const metadata: Metadata = { title: 'Signing you in' };

export default function Page() {
  return <View />;
}
