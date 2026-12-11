import type { Metadata } from 'next';
import View from '@/views/auth/VelxsyraAuthorize';

export const metadata: Metadata = { title: 'Sign in with Velxsyra' };

export default function Page() {
  return <View />;
}
