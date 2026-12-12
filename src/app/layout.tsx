import type { Metadata, Viewport } from 'next';
import { Suspense, type ReactNode } from 'react';
import { Providers } from './providers';
import '@/styles/ds.css';
import '@/styles/tokens.css';
import '@/styles/app.css';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://pidols-alpha.vercel.app';
const DESC = "Fresh pandesal and Filipino breads from Pidol's Bakeshop. Order ahead with the Premium Bread Club, find a branch, or open a Pidol's franchise.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  openGraph: { type: 'website', siteName: "Pidol's Bakeshop", locale: 'en_PH', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: "Pidol's pandesal in a paper bag, with the Pidol's mascot" }] },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
  title: { default: "Pidol's Bakeshop", template: "%s · Pidol's Bakeshop" },
  description: DESC,
  applicationName: "Pidol's Bakeshop",
  appleWebApp: { capable: true, title: "Pidol's Bakeshop", statusBarStyle: 'default' },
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
