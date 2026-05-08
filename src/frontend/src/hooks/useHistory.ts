import { useCallback, useEffect, useState } from 'react';

export interface HistoryEntry {
  executionId: string;
  status: string;
  started_at: string;
  nextSteps: string[];
}

export function useHistory(projectId: string | undefined) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await window.fetch(`/implantation/history/${encodeURIComponent(projectId)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: HistoryEntry[] = await res.json();
      setHistory(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { void fetch(); }, [fetch]);

  return { history, loading, error, refetch: fetch };
}
