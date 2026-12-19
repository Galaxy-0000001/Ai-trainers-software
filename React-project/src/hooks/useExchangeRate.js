/**
 * Today's USD -> INR rate from the server (which caches it for an hour).
 * Shared by every form on the page, so it is only fetched once.
 *   const rate = useExchangeRate(); // null while loading
 */
import { useEffect, useState } from 'react';
import { ratesApi } from '../api/ratesApi';

let request = null;

export function useExchangeRate() {
  const [rate, setRate] = useState(null);

  useEffect(() => {
    let active = true;
    request ??= ratesApi.get().catch((error) => {
      request = null; // try again next time
      throw error;
    });
    request.then((data) => active && setRate(data)).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return rate;
}

/** Converts `amount` typed in `currency` into the other currency. */
export function convert(amount, currency, usdInr) {
  const value = Number(amount);
  if (!usdInr || amount === '' || amount === null || !Number.isFinite(value)) return null;
  return currency === 'USD' ? value * usdInr : value / usdInr;
}
