import type { Metadata, Viewport } from 'next';
import { OG_IMAGE } from '@/lib/seo';
import { Suspense, type ReactNode } from 'react';
import { Providers } from './providers';
import '@/styles/ds.css';
import '@/styles/tokens.css';
import '@/styles/app.css';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://pidols-alpha.vercel.app';
const DESC = "Fresh pandesal and Filipino breads from Pidol's Bakeshop. Order ahead with the Premium Bread Club, find a branch, or open a Pidol's franchise.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  openGraph: { type: 'website', siteName: "Pidol's Bakeshop", locale: 'en_PH', images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE] },
  title: { default: "Pidol's Bakeshop", template: "%s · Pidol's Bakeshop" },
  description: DESC,
  applicationName: "Pidol's Bakeshop",
  appleWebApp: { capable: true, title: "Pidol's Bakeshop", statusBarStyle: 'default' },
  icons: {
    icon: [{ url: '/favicon.ico', sizes: '16x16 32x32 48x48' }, { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' }, { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' }, { url: '/icons/favicon-48.png', sizes: '48x48', type: 'image/png' }],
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
        {/* Runs before the app loads: keeps the browser's one-time install offer for the Install buttons. */}
        <script dangerouslySetInnerHTML={{ __html: "addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__pidolsInstall=e});addEventListener('appinstalled',function(){window.__pidolsInstall=null;window.__pidolsInstalled=true})" }} />
        <noscript><p className="noscript">Pidol’s needs JavaScript turned on to order bread and use the partner apps.</p></noscript>
        <Suspense fallback={null}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
