import type { Metadata, Viewport } from 'next';
import { Suspense, type ReactNode } from 'react';
import { Providers } from './providers';
import '@/styles/ds.css';
import '@/styles/tokens.css';
import '@/styles/app.css';

export const metadata: Metadata = {
  title: { default: "Pidol's Bakeshop", template: "%s · Pidol's Bakeshop" },
  description: "Fresh pandesal and Filipino breads from Pidol's Bakeshop. Order ahead with the Premium Bread Club, find a branch, or open a Pidol's franchise.",
  applicationName: "Pidol's",
  appleWebApp: { capable: true, title: "Pidol's", statusBarStyle: 'default' },
  icons: {
    icon: [{ url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' }, { url: '/icons/favicon-48.png', sizes: '48x48', type: 'image/png' }],
    apple: '/icons/apple-touch-icon.png',
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#cd080d',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-PH">
      <body>
        <noscript><p className="noscript">Pidol’s needs JavaScript turned on to order bread and use the partner apps.</p></noscript>
        <Suspense fallback={null}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
