import { useCallback, useEffect, useRef, useState } from 'react';

export interface ExecutionStep {
  agentId: string;
  status: 'pending' | 'running' | 'done' | 'blocked';
  output?: string;
  durationMs?: number;
  blockedReason?: string;
}

export interface ExecutionStatus {
  executionId: string;
  status: 'running' | 'approved' | 'blocked' | 'failed';
  steps: ExecutionStep[];
  nextSteps?: string[];
}

export function useExecution() {
  const [executionId, setExecutionId] = useState<string | null>(null);
  const [status, setStatus] = useState<ExecutionStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const poll = useCallback(async (id: string) => {
    try {
      const res = await window.fetch(`/api/executions/${id}/status`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: ExecutionStatus = await res.json();
      setStatus(data);
      if (data.status !== 'running') stopPolling();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao verificar status');
      stopPolling();
    }
  }, [stopPolling]);

  const run = useCallback(async (clientName: string, squad: string, problem: string) => {
    stopPolling();
    setLoading(true);
    setError(null);
    setStatus(null);
    try {
      const res = await window.fetch('/implantation/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: { cliente: clientName, squad, problema: problem } }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const id = data.executionId ?? data.id ?? String(Date.now());
      setExecutionId(id);
      intervalRef.current = setInterval(() => void poll(id), 2000);
      void poll(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao executar');
    } finally {
      setLoading(false);
    }
  }, [stopPolling, poll]);

  const cancel = useCallback(() => {
    stopPolling();
    setStatus((prev) => prev ? { ...prev, status: 'failed' } : null);
  }, [stopPolling]);

  const reset = useCallback(() => {
    stopPolling();
    setExecutionId(null);
    setStatus(null);
    setError(null);
    setLoading(false);
  }, [stopPolling]);

  useEffect(() => () => stopPolling(), [stopPolling]);

  return { run, cancel, reset, executionId, status, loading, error };
}
