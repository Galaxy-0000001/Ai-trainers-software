import { http } from './http';

export const ratesApi = {
  /** { usdInr: 84.12, fetchedAt, source: 'live' | 'cached' | 'fallback' } */
  get: () => http.get('/exchange-rate'),
};
