import { useState } from 'react';
import { Execution } from '../../hooks/useExecutions';

interface Props { executions: Execution[]; loading: boolean; error: string | null; }

function formatDuration(startedAt: string, finishedAt: string | null) {
  if (!finishedAt) return 'em execução';
  const ms = new Date(finishedAt).getTime() - new Date(startedAt).getTime();
  const s = Math.floor(ms / 1000); const m = Math.floor(s / 60);
  return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('pt-BR');
}

export default function ExecutionsList({ executions, loading, error }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showJson, setShowJson] = useState<string | null>(null);

  if (loading) return <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</div>;
  if (error) return <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-status-blocked)', fontSize: 13 }}>Erro: {error}</div>;

  const statusColor = (s: string) => s === 'running' ? 'var(--color-status-running)' : s === 'approved' || s === 'done' ? 'var(--color-status-approved)' : s === 'blocked' || s === 'failed' ? 'var(--color-status-blocked)' : 'var(--color-status-idle)';

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-muted)', marginBottom: 16 }}>Execuções</div>
      {executions.length === 0 ? <div style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Nenhuma execução registrada</div> : executions.map((ex) => {
        const isExpanded = expandedId === ex.id;
        const sc = statusColor(ex.status);
        return (
          <div key={ex.id} style={{ marginBottom: 8 }}>
            <div onClick={() => setExpandedId(isExpanded ? null : ex.id)} style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '12px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--color-text-muted)' }}>{ex.id.slice(0, 8)}</span>
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-primary)', flex: 1 }}>{ex.clientName}</span>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{ex.squad}</span>
              <span style={{ background: sc + '22', color: sc, padding: '2px 8px', borderRadius: 'var(--radius-full)', fontSize: 11, fontWeight: 600 }}>{ex.status}</span>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{formatDuration(ex.startedAt, ex.finishedAt)}</span>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{formatDateTime(ex.startedAt)}</span>
              <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>{isExpanded ? '▲' : '▼'}</span>
            </div>
            {isExpanded && (
              <div style={{ background: 'var(--color-surface-page)', border: '1px solid var(--color-border)', borderTop: 'none', borderRadius: '0 0 var(--radius-md) var(--radius-md)', padding: 16 }}>
                {ex.outputs.length === 0 ? <div style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Sem saídas registradas</div> : ex.outputs.map((o) => (
                  <div key={o.id} style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-brand)', marginBottom: 6 }}>{o.agentId}</div>
                    <pre style={{ background: 'var(--color-surface-card)', borderRadius: 'var(--radius-sm)', padding: 12, fontSize: 12, color: 'var(--color-text-secondary)', whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0 }}>{o.markdownOutput}</pre>
                    {o.jsonOutput && Object.keys(o.jsonOutput).length > 0 && (
                      <div style={{ marginTop: 8 }}>
                        <button onClick={() => setShowJson(showJson === o.id ? null : o.id)} style={{ background: 'transparent', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', padding: '3px 10px', borderRadius: 'var(--radius-sm)', fontSize: 11, cursor: 'pointer' }}>
                          {showJson === o.id ? 'Ocultar JSON' : 'Ver JSON'}
                        </button>
                        {showJson === o.id && <pre style={{ marginTop: 8, background: 'var(--color-surface-card)', borderRadius: 'var(--radius-sm)', padding: 12, fontSize: 11, color: 'var(--color-text-muted)', whiteSpace: 'pre-wrap' }}>{JSON.stringify(o.jsonOutput, null, 2)}</pre>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
