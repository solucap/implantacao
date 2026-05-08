import { useState, useCallback, useEffect } from 'react';

export interface SquadAgent {
  id: string; name: string; icon: string; status: string; stepIndex: number; message: string;
}
export interface Squad {
  code: string; name: string; description: string; icon: string; version: string;
  category: string; tags: string[]; agents: SquadAgent[]; executionCount: number;
  lastRunAt: string | null;
  state: { status: string; step: { current: number; total: number; label: string }; startedAt: string; updatedAt: string; } | null;
}

export function useSquads() {
  const [squads, setSquads] = useState<Squad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSquads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/admin/squads');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSquads(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSquads(); }, [fetchSquads]);
  return { squads, loading, error, refetch: fetchSquads };
}
