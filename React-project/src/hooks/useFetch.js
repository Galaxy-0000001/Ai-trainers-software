/**
 * Loads data and tracks loading / error state.
 *   const { data, loading, error, reload } = useFetch(() => api.get(id), [id]);
 */
import { useCallback, useEffect, useState } from 'react';

const cache = new Map();

export function clearFetchCache(cacheKey) {
  if (cacheKey) cache.delete(cacheKey);
  else cache.clear();
}

export function useFetch(fetcher, deps, options = {}) {
  const { cacheKey, ttl = 30000 } = options;
  const cached = cacheKey ? cache.get(cacheKey) : null;
  const [state, setState] = useState({
    data: cached?.data ?? null,
    loading: !cached,
    error: null,
  });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(fetcher, deps);

  const reload = useCallback(async (force = true) => {
    if (cacheKey && !force) {
      const entry = cache.get(cacheKey);
      if (entry && Date.now() - entry.savedAt < ttl) {
        setState({ data: entry.data, loading: false, error: null });
        return entry.data;
      }
    }

    setState((previous) => ({ ...previous, loading: true, error: null }));
    try {
      const data = await load();
      if (cacheKey) cache.set(cacheKey, { data, savedAt: Date.now() });
      setState({ data, loading: false, error: null });
      return data;
    } catch (error) {
      setState((previous) => ({ data: previous.data, loading: false, error }));
    }
  }, [load, cacheKey, ttl]);

  useEffect(() => {
    reload(false);
  }, [reload]);

  return { ...state, reload };
}
