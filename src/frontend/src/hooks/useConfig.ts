import { useState, useCallback, useEffect } from 'react';

export interface EnvVar { key: string; value: string; }
export interface McpTool { name: string; description: string; }
export interface Mcp { id: string; name: string; description: string; category: string; icon: string; tools: McpTool[]; }
export interface AdminConfig { env: EnvVar[]; mcps: Mcp[]; }

export function useConfig() {
  const [config, setConfig] = useState<AdminConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConfig = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch('/admin/config');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setConfig(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro desconhecido');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchConfig(); }, [fetchConfig]);
  return { config, loading, error };
}
