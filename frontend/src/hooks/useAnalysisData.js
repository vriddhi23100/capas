import { useCallback, useEffect, useState } from 'react';

import { API_BASE as API } from '../config';

/**
 * Load analysis bundle (fast) with optional full evaluate refresh.
 * @returns {{ data: object|null, loading: boolean, error: string|null, refresh: () => void }}
 */
export function useAnalysisData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/analysis`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setData(json);
    } catch (e) {
      setError(e.message || 'Failed to load analysis data');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, refresh: load };
}
