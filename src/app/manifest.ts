import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: "Pidol's Bakeshop",
    short_name: "Pidol's Bakeshop",
    description: 'Order fresh bread with the Premium Bread Club, and run Pidol’s branches and HQ.',
    start_url: '/app?source=pwa',
    scope: '/',
    display: 'standalone',
    display_override: ['window-controls-overlay', 'standalone'],
    orientation: 'any',
    lang: 'en-PH',
    dir: 'ltr',
    background_color: '#fbf5ee',
    theme_color: '#cd080d',
    categories: ['food', 'shopping', 'business'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Menu', short_name: 'Menu', url: '/club/menu', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Partner app', short_name: 'Partner', url: '/partner', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'HQ portal', short_name: 'HQ', url: '/hq', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
    screenshots: [
      { src: '/screenshots/club-mobile.png', sizes: '390x844', type: 'image/png', form_factor: 'narrow', label: "Pidol's Bakeshop app: offers, fresh batches and the menu" },
      { src: '/screenshots/home-wide.png', sizes: '1280x800', type: 'image/png', form_factor: 'wide', label: "Pidol's Bakeshop website" },
    ],
  };
}
