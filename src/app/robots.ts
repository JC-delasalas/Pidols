import type { MetadataRoute } from 'next';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://pidols-alpha.vercel.app';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/club/', '/partner/', '/hq/', '/auth/', '/signin'] }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
