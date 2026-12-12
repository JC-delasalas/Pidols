'use client';
import { Button, EmptyState } from '@/design-system';
import { useTitle } from '@/hooks/useTitle';
export default function NotFound() {
  const TITLE = 'Page not found';
  useTitle(TITLE);
  return (
    <main id="main" tabIndex={-1} className="plain-page">
      <h1 className="sr-only">{TITLE}</h1>
      <EmptyState kind="no-results" icon="croissant" title="We couldn’t find that page" description="It may have moved, or the link has a typo." action={<Button href="/">Back to Pidol’s</Button>} />
    </main>
  );
}
