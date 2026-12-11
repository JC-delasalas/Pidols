import type { Api } from './api';
import { httpApi } from './http';
import { mockApi } from './mock';

/** The one Api instance the app uses. Mock by default; VITE_API_MODE=http switches to the real API. */
export const api: Api = process.env.NEXT_PUBLIC_API_MODE === 'http' ? httpApi : mockApi;

export * from './api';
export * from './types';
export * from './roles';
export * from './catalog';
