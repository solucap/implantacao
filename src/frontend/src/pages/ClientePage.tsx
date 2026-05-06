import { useParams } from 'react-router-dom';
import { useHistory } from '../hooks/useHistory';
import StatusBadge from '../components/StatusBadge';
import PipelineBar from '../components/PipelineBar';
import AgentAvatar from '../components/AgentAvatar';

const PIPELINE_STEPS = ['Planej.', 'Kickoff', 'Config.', 'Treino', 'Validação', 'Teste', 'Go-live'];
const AGENTS = [
  { seed: 'Rodrigo', name: 'Rodrigo', role: 'Diagnóstico' },
  { seed: 'Marcos', name: 'Marcos', role: 'Técnico' },
  { seed: 'Fernanda', name: 'Fernanda', role: 'Financeiro' },
  { seed: 'Priscila', name: 'Priscila', role: 'Treinamento' },
  { seed: 'Bruno', name: 'Bruno', role: 'Go-live' },
];

const MOCK_RISKS = [
  { title: 'Integração fiscal pendente', severity: 'warning' as const, agent: 'Fernanda' },
  { title: 'Treinamento financeiro atrasado', severity: 'danger' as const, agent: 'Rodrigo' },
];

export default function ClientePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { history, loading, error } = useHistory(projectId);

  const latest = history[0] ?? null;
  const clientName = `Projeto ${projectId}`;
  const nextSteps = latest?.nextSteps ?? [
    'Disponibilizar planilha de clientes',
    'Confirmar agenda de treinamento',
    'Validar configuração do módulo financeiro',
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      {/* Header premium */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
          padding: '20px 32px',
          borderBottom: '1px solid rgba(99,102,241,0.3)',
        }}
      >
        <p style={{ fontSize: 10, color: 'var(--brand-text)', marginBottom: 4, letterSpacing: '0.06em' }}>
          ⚡ Implantação Manager · Solucap Sistemas
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', flex: 1 }}>{clientName}</h1>
          <StatusBadge status={latest?.status ?? 'idle'} businessLanguage />
        </div>
      </div>

      {/* Conteúdo */}
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 24px 48px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {loading && <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>Carregando...</p>}
        {error && (
          <div style={{ background: 'var(--danger-dim)', border: '1px solid var(--danger-border)', borderRadius: 'var(--radius-lg)', padding: 16, color: 'var(--danger)' }}>
            Não foi possível carregar os dados.
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Pipeline */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>
                Pipeline de Implantação
              </p>
              <PipelineBar steps={PIPELINE_STEPS} currentStep={2} completedSteps={[0, 1]} />
            </div>

            {/* Time */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                Time de Agentes
              </p>
              <div style={{ display: 'flex', gap: 16 }}>
                {AGENTS.map((a, i) => (
                  <AgentAvatar key={a.seed} seed={a.seed} name={a.name} active={i === 2} size={36} />
                ))}
              </div>
            </div>

            {/* Riscos */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                ⚠ Riscos Identificados
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {MOCK_RISKS.map((r, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'var(--bg-elevated)',
                      border: `1px solid var(--${r.severity === 'danger' ? 'danger' : 'warning'}-border)`,
                      borderRadius: 'var(--radius-md)',
                      padding: '9px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span style={{ color: r.severity === 'danger' ? 'var(--danger)' : 'var(--warning)', fontSize: 13 }}>
                      {r.severity === 'danger' ? '🔴' : '🟡'}
                    </span>
                    <span style={{ flex: 1, fontSize: 12, color: 'var(--text-primary)' }}>{r.title}</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>por {r.agent}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Próximas ações */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--brand-dim-border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                📋 Suas Próximas Ações
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {nextSteps.map((step, i) => (
                  <li key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', paddingLeft: 4 }}>
                    • {step}
                  </li>
                ))}
              </ul>
            </div>

            {/* Contato */}
            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                padding: '14px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <img
                src="https://api.dicebear.com/9.x/adventurer/svg?seed=Josimar"
                alt="Josimar"
                style={{ width: 36, height: 36, borderRadius: '50%', border: '1.5px solid var(--border)' }}
              />
              <div>
                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Josimar · Consultor Solucap</p>
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>solucap@solucap.com.br</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
