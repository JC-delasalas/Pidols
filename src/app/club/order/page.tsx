import { redirect } from 'next/navigation';

// The old Order screen is now the Menu tab.
export default function Page() {
  redirect('/club/menu');
}
