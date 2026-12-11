'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from '../services';

/** Loads data from the API and reloads whenever any write happens anywhere in the app. */
export function useApi<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | undefined>();
  const [error, setError] = useState<ApiError | Error | undefined>();
  const [loading, setLoading] = useState(true);
  const fn = useRef(load); fn.current = load;
  const run = useCallback(() => {
    let live = true;
    fn.current().then((d) => { if (live) { setData(d); setError(undefined); setLoading(false); } })
      .catch((e) => { if (live) { setError(e); setLoading(false); } });
    return () => { live = false; };
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setLoading(true); return run(); }, deps);
  useEffect(() => api.subscribe(() => { run(); }), [run]);
  return { data, error, loading, reload: run, setData };
}
