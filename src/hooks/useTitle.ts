'use client';
import { useEffect } from 'react';
/** WCAG 2.4.2: every view gets a unique, descriptive page title. */
export function useTitle(title: string) {
  useEffect(() => { document.title = title ? `${title} · Pidol's Bakeshop` : "Pidol's Bakeshop"; }, [title]);
}
