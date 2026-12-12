import type { Api } from './api';

/** The one Api instance the app uses. Mock by default; VITE_API_MODE=http switches to the real API. */
// NEXT_PUBLIC_API_MODE is inlined at build time, so only one of these modules ends up in the bundle:
// an http build never ships the mock's demo accounts and passwords.
/* eslint-disable @typescript-eslint/no-require-imports */
export const api: Api = process.env.NEXT_PUBLIC_API_MODE === 'http'
  ? (require('./http') as typeof import('./http')).httpApi
  : (require('./mock') as typeof import('./mock')).mockApi;

export * from './api';
export * from './types';
export * from './roles';
export * from './catalog';
