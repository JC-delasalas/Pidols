import type { Metadata } from 'next';
import View from '@/views/auth/SignIn';

export const metadata: Metadata = { title: 'Sign in' };

export default function Page() {
  return <View />;
}
