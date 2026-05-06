import { useHistory } from '../hooks/useHistory';
import { usePipeline } from '../hooks/usePipeline';
import { useNavigate } from 'react-router-dom';
import { Project } from '../hooks/useProjects';
import StatusBadge from './StatusBadge';
import PipelineBar from './PipelineBar';
import AgentAvatar from './AgentAvatar';

interface ProjectDetailProps {
  project: Project;
  onRefresh: () => void;
}

const PIPELINE_STEPS = ['Planej.', 'Kickoff', 'Config.', 'Treino', 'Validação', 'Teste', 'Go-live'];
const AGENTS = ['Rodrigo', 'Marcos', 'Fernanda', 'Priscila', 'Bruno'];

export default function ProjectDetail({ project, onRefresh }: ProjectDetailProps) {
  const { history, loading: histLoading, refetch: refetchHistory } = useHistory(project.projectId);
  const { run, loading: runLoading } = usePipeline();
  const navigate = useNavigate();

  const blockedCount = history.filter((h) => h.status === 'blocked').length;
  const activeAgentIndex = 2;

  const handleNewRun = async () => {
    await run({ projectId: project.projectId, input: { cliente: project.clientName } });
    onRefresh();
    void refetchHistory();
  };

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
          borderRadius: 'var(--radius-lg)',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 10, color: 'var(--brand-text)', marginBottom: 3, letterSpacing: '0.06em' }}>
            ⚡ Implantação Manager · Solucap Sistemas
          </p>
          <h1 style={{ fontSize: 18, fontWeight: 700, color: '#fff' }}>{project.clientName}</h1>
        </div>
        <StatusBadge status={project.status} />
      </div>

      {/* Agentes */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '14px 16px',
        }}
      >
        <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
          Time de Agentes
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          {AGENTS.map((name, i) => (
            <AgentAvatar key={name} seed={name} name={name} active={i === activeAgentIndex} />
          ))}
        </div>
      </div>

      {/* Pipeline */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '14px 20px',
        }}
      >
        <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
          Pipeline
        </p>
        <PipelineBar steps={PIPELINE_STEPS} currentStep={2} completedSteps={[0, 1]} />
      </div>

      {/* Info cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '10px 12px', display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ color: 'var(--warning)' }}>⚠</span>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{blockedCount} riscos monitorados</span>
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '10px 12px', display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ color: 'var(--success)' }}>✓</span>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{history.length} execuções</span>
        </div>
      </div>

      {/* Próximas ações */}
      {project.nextSteps.length > 0 && (
        <div>
          <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
            Próximas Ações
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {project.nextSteps.map((step, i) => (
              <li
                key={i}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 12px',
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                }}
              >
                • {step}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Botões */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          onClick={handleNewRun}
          disabled={runLoading}
          style={{
            padding: '9px 16px',
            background: 'var(--brand)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            color: '#fff',
            fontWeight: 600,
            fontSize: 13,
            cursor: runLoading ? 'not-allowed' : 'pointer',
            opacity: runLoading ? 0.6 : 1,
          }}
        >
          {runLoading ? '⏳ Executando...' : '▶ Nova Execução'}
        </button>
        <button
          onClick={() => navigate('/executar')}
          style={{
            padding: '9px 16px',
            background: 'transparent',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-secondary)',
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          🚀 Executar Pipeline
        </button>
        <a
          href={`/cliente/${project.projectId}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            padding: '9px 16px',
            background: 'transparent',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-secondary)',
            fontSize: 13,
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          👤 Ver como cliente
        </a>
      </div>

      {/* Histórico */}
      <div>
        <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
          Histórico
        </p>
        {histLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>Carregando...</p>
        ) : history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>Nenhuma execução registrada.</p>
        ) : (
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {history.slice(0, 5).map((entry, i) => (
              <li
                key={entry.executionId}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <span style={{ color: 'var(--text-disabled)', fontSize: 11, width: 18, textAlign: 'right' }}>{i + 1}</span>
                <StatusBadge status={entry.status} size="xs" />
                <span style={{ color: 'var(--text-secondary)', fontSize: 11, flex: 1 }}>
                  {new Date(entry.started_at).toLocaleString('pt-BR')}
                </span>
                <span style={{ color: 'var(--text-disabled)', fontSize: 10, fontFamily: 'monospace' }}>
                  #{entry.executionId.slice(0, 8)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
