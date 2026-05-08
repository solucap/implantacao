import { useState } from 'react';

interface RunPayload {
  projectId: string;
  input: { cliente: string };
}

interface RunResult {
  status: string;
  executionId: string;
  actions: string[];
  nextSteps: string[];
}

export function usePipeline() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (payload: RunPayload): Promise<RunResult | null> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/implantation/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: RunResult = await res.json();
      return data;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { run, loading, error };
}
