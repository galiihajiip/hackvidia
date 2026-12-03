import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api';

export type Async<T> = { data: T; loading: boolean; error: Error | null; reload: () => Promise<void>; setData: (fn: (d: T) => T) => void };

/**
 * Minimal data hook: GET `path` (null = skip), keeps previous data while reloading,
 * optional polling interval for "live" screens like chat.
 */
export function useApi<T>(path: string | null, initial: T, opts: { pollMs?: number } = {}): Async<T> {
  const [data, setDataState] = useState<T>(initial);
  const [loading, setLoading] = useState(!!path);
  const [error, setError] = useState<Error | null>(null);
  const seq = useRef(0);

  const reload = useCallback(async () => {
    if (!path) return;
    const mine = ++seq.current;
    try {
      const d = await api<T>(path);
      if (mine === seq.current) {
        setDataState(d);
        setError(null);
      }
    } catch (e) {
      if (mine === seq.current) setError(e as Error);
    } finally {
      if (mine === seq.current) setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    if (!path) {
      setLoading(false);
      return;
    }
    setLoading(true);
    reload();
    if (!opts.pollMs) return;
    const t = setInterval(reload, opts.pollMs);
    return () => clearInterval(t);
  }, [path, reload, opts.pollMs]);

  const setData = useCallback((fn: (d: T) => T) => setDataState(fn), []);
  return { data, loading, error, reload, setData };
}
