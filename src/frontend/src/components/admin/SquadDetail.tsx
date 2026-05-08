import { Squad } from '../../hooks/useSquads';
import AgentAvatar from '../AgentAvatar';

interface Props { squad: Squad | null; }

function formatDate(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function agentStatusBadge(status: string) {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    done:    { bg: 'rgba(34,197,94,0.12)', color: 'var(--success)', label: 'concluído' },
    running: { bg: 'rgba(99,102,241,0.15)', color: 'var(--brand)', label: 'rodando' },
    blocked: { bg: 'rgba(239,68,68,0.12)', color: 'var(--danger)', label: 'bloqueado' },
    idle:    { bg: 'rgba(100,116,139,0.12)', color: 'var(--text-muted)', label: 'aguardando' },
  };
  const s = map[status] ?? map.idle;
  return (
    <span style={{ background: s.bg, color: s.color, padding: '2px 8px', borderRadius: 99, fontSize: 10, fontWeight: 600 }}>
      {s.label}
    </span>
  );
}

export default function SquadDetail({ squad }: Props) {
  if (!squad) return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
      <p style={{ fontSize: 32 }}>👈</p>
      <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Selecione um squad para ver os detalhes</p>
    </div>
  );

  const progress = squad.state ? Math.round((squad.state.step.current / squad.state.step.total) * 100) : null;
  const isCompleted = squad.state?.status === 'completed';

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div style={{ paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{squad.name}</h2>
          {squad.version && (
            <span style={{ fontSize: 10, color: 'var(--text-disabled)', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 7px' }}>
              v{squad.version}
            </span>
          )}
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>{squad.description}</p>
        {squad.tags.length > 0 && (
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 10 }}>
            {squad.tags.map((tag) => (
              <span key={tag} style={{ fontSize: 10, background: 'var(--brand-dim)', color: 'var(--brand-text)', border: '1px solid var(--brand-dim-border)', borderRadius: 4, padding: '2px 7px' }}>{tag}</span>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
        {[
          { label: 'Agentes', value: squad.agents.length, color: 'var(--brand)' },
          { label: 'Execuções', value: squad.executionCount, color: 'var(--text-primary)' },
          { label: 'Último run', value: formatDate(squad.lastRunAt), color: 'var(--text-secondary)', small: true },
        ].map(({ label, value, color, small }) => (
          <div key={label} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '10px 12px' }}>
            <p style={{ fontSize: 9, color: 'var(--text-disabled)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</p>
            <p style={{ fontSize: small ? 12 : 20, fontWeight: 700, color, margin: 0 }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Pipeline progress */}
      {squad.state && (
        <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>Pipeline</p>
            <span style={{ fontSize: 11, fontWeight: 600, color: isCompleted ? 'var(--success)' : 'var(--brand)' }}>
              {squad.state.step.current}/{squad.state.step.total} — {squad.state.step.label}
            </span>
          </div>
          <div style={{ height: 6, background: 'var(--bg-page)', borderRadius: 99, overflow: 'hidden', marginBottom: 8 }}>
            <div style={{ height: '100%', width: `${progress}%`, background: isCompleted ? 'var(--success)' : 'var(--brand)', borderRadius: 99, transition: 'width 0.4s' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-disabled)' }}>
            <span>Iniciado: {formatDate(squad.state.startedAt)}</span>
            <span>Atualizado: {formatDate(squad.state.updatedAt)}</span>
          </div>
        </div>
      )}

      {/* Agentes */}
      <div>
        <p style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)', marginBottom: 10 }}>Agentes</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {squad.agents.map((agent) => (
            <div
              key={agent.id}
              style={{
                background: 'var(--bg-elevated)',
                border: `1px solid ${agent.status === 'running' ? 'var(--border-active)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-md)',
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <AgentAvatar seed={agent.name} name={agent.name} active={agent.status === 'running'} size={32} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{agent.name}</p>
                  {agentStatusBadge(agent.status)}
                </div>
                <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: 0, fontFamily: 'monospace' }}>{agent.id}</p>
                {agent.message && (
                  <p style={{ fontSize: 10, color: 'var(--text-secondary)', margin: '4px 0 0', fontStyle: 'italic' }}>{agent.message}</p>
                )}
              </div>
              {agent.stepIndex > 0 && (
                <span style={{ fontSize: 10, color: 'var(--text-disabled)', flexShrink: 0 }}>step {agent.stepIndex}</span>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
