import { Squad } from '../../hooks/useSquads';

interface Props {
  squads: Squad[];
  selectedCode: string | null;
  onSelect: (squad: Squad) => void;
  loading: boolean;
  error: string | null;
}

function statusStyle(status: string | undefined): { color: string; label: string; dot: string } {
  switch (status) {
    case 'running':   return { color: 'var(--brand)', label: 'rodando', dot: '🔵' };
    case 'completed': return { color: 'var(--success)', label: 'concluído', dot: '🟢' };
    case 'blocked':   return { color: 'var(--danger)', label: 'bloqueado', dot: '🔴' };
    case 'paused':    return { color: 'var(--warning)', label: 'pausado', dot: '🟡' };
    default:          return { color: 'var(--text-disabled)', label: 'sem execução', dot: '⚪' };
  }
}

export default function SquadList({ squads, selectedCode, onSelect, loading, error }: Props) {
  if (loading) return (
    <div style={{ width: 220, flexShrink: 0, borderRight: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
      Carregando...
    </div>
  );
  if (error) return (
    <div style={{ width: 220, flexShrink: 0, borderRight: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--danger)', fontSize: 13, padding: 16 }}>
      Erro: {error}
    </div>
  );

  return (
    <div style={{ width: 220, flexShrink: 0, borderRight: '1px solid var(--border)', overflowY: 'auto', background: 'var(--bg-card)' }}>
      <p style={{ fontSize: 9, color: 'var(--text-disabled)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '12px 14px 6px' }}>
        Squads ({squads.length})
      </p>
      {squads.length === 0 ? (
        <div style={{ padding: 16, color: 'var(--text-muted)', fontSize: 13 }}>Nenhum squad encontrado</div>
      ) : squads.map((squad) => {
        const isActive = squad.code === selectedCode;
        const { color, label, dot } = statusStyle(squad.state?.status);
        const progress = squad.state ? Math.round((squad.state.step.current / squad.state.step.total) * 100) : 0;

        return (
          <div
            key={squad.code}
            onClick={() => onSelect(squad)}
            style={{
              padding: '11px 14px',
              borderBottom: '1px solid var(--border)',
              borderLeft: isActive ? '3px solid var(--brand)' : '3px solid transparent',
              cursor: 'pointer',
              background: isActive ? 'var(--bg-elevated)' : 'transparent',
              transition: 'background 0.15s',
            }}
          >
            <div style={{ fontSize: 12, fontWeight: isActive ? 600 : 500, color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {squad.name}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: squad.state ? 6 : 0 }}>
              <span style={{ fontSize: 9 }}>{dot}</span>
              <span style={{ fontSize: 10, color }}>{label}</span>
              <span style={{ fontSize: 10, color: 'var(--text-disabled)' }}>· {squad.agents.length} agentes</span>
            </div>
            {squad.state && (
              <div style={{ height: 3, background: 'var(--bg-page)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${progress}%`, background: squad.state.status === 'completed' ? 'var(--success)' : 'var(--brand)', borderRadius: 99, transition: 'width 0.3s' }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
