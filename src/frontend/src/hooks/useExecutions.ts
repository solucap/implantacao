import { useState, useCallback, useEffect } from 'react';

export interface AgentOutput {
  id: string; agentId: string; markdownOutput: string; jsonOutput: Record<string, unknown>; rawRules: string; createdAt: string;
}
export interface Execution {
  id: string; clientName: string; squad: string; status: string; startedAt: string; finishedAt: string | null; projectId: string | null; outputs: AgentOutput[];
}

export function useExecutions() {
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExecutions = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch('/admin/executions');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setExecutions(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro desconhecido');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchExecutions(); }, [fetchExecutions]);
  return { executions, loading, error };
}
