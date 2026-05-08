import { useState, useCallback, useEffect } from 'react';

export interface Rule {
  ruleId: string; action: 'BLOCK' | 'REQUIRE_TRAINING' | 'PASS'; criterion: string; triggerCount: number;
}

export function useRules() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRules = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch('/admin/rules');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setRules(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro desconhecido');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchRules(); }, [fetchRules]);
  return { rules, loading, error };
}
