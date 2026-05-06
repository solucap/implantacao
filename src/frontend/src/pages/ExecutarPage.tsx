import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useExecution, ExecutionStep } from '../hooks/useExecution';
import { useProjects } from '../hooks/useProjects';

function StepRow({ step }: { step: ExecutionStep; index: number }) {
  const icons = { pending: '○', running: '●', done: '✓', blocked: '✕' };
  const colors = {
    pending: 'var(--text-disabled)',
    running: 'var(--brand)',
    done: 'var(--success)',
    blocked: 'var(--danger)',
  };
  const color = colors[step.status];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '8px 0',
        borderBottom: '1px solid var(--border)',
        opacity: step.status === 'pending' ? 0.45 : 1,
      }}
    >
      <span style={{ fontSize: 12, color, width: 14, flexShrink: 0, marginTop: 1 }}>
        {icons[step.status]}
      </span>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
          {step.agentId.replace('agent_', '')}
        </p>
        {step.output && (
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{step.output}</p>
        )}
      </div>
      {step.durationMs && (
        <span style={{ fontSize: 10, color: 'var(--text-muted)', flexShrink: 0 }}>
          {(step.durationMs / 1000).toFixed(1)}s
        </span>
      )}
      {step.status === 'running' && (
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--brand)', flexShrink: 0, marginTop: 3 }} />
      )}
    </div>
  );
}

export default function ExecutarPage() {
  const { projects } = useProjects();
  const { run, status, loading, error } = useExecution();
  const navigate = useNavigate();

  const [clientName, setClientName] = useState('');
  const [squad, setSquad] = useState('implantacao-industrial');
  const [problem, setProblem] = useState('');

  const isRunning = status?.status === 'running' || loading;
  const isDone = status && status.status !== 'running';
  const canRun = clientName.trim() !== '' && !isRunning;

  const handleRun = () => {
    if (!canRun) return;
    void run(clientName, squad, problem);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-page)' }}>
      {/* Painel esquerdo — configuração */}
      <div
        style={{
          width: 220,
          flexShrink: 0,
          background: 'var(--bg-card)',
          borderRight: '1px solid var(--border)',
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <p style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-disabled)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
          Configurar Execução
        </p>

        {/* Cliente */}
        <div>
          <label style={{ fontSize: 10, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Cliente</label>
          <select
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontSize: 12,
              padding: '6px 8px',
              cursor: 'pointer',
            }}
          >
            <option value="">Selecionar...</option>
            {projects.map((p) => (
              <option key={p.projectId} value={p.clientName}>{p.clientName}</option>
            ))}
            <option value="Recapadora Modelo Ltda.">Recapadora Modelo Ltda.</option>
          </select>
        </div>

        {/* Squad */}
        <div>
          <label style={{ fontSize: 10, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Squad</label>
          <select
            value={squad}
            onChange={(e) => setSquad(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontSize: 12,
              padding: '6px 8px',
              cursor: 'pointer',
            }}
          >
            <option value="implantacao-industrial">Implantação Industrial</option>
            <option value="comercial-b2b">Comercial B2B</option>
          </select>
        </div>

        {/* Problema */}
        <div>
          <label style={{ fontSize: 10, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
            Contexto / Problema (opcional)
          </label>
          <textarea
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="Ex: controle financeiro deficiente, caixa negativo..."
            rows={4}
            style={{
              width: '100%',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontSize: 11,
              padding: '6px 8px',
              resize: 'vertical',
              fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Botão */}
        <div style={{ marginTop: 'auto' }}>
          <button
            onClick={handleRun}
            disabled={!canRun}
            style={{
              width: '100%',
              padding: '9px',
              background: canRun ? 'var(--brand)' : 'var(--bg-elevated)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              color: canRun ? '#fff' : 'var(--text-disabled)',
              fontWeight: 700,
              fontSize: 13,
              cursor: canRun ? 'pointer' : 'not-allowed',
            }}
          >
            {isRunning ? '⏳ Executando...' : '▶ Executar'}
          </button>
        </div>
      </div>

      {/* Painel direito — progresso */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Progresso em Tempo Real</h2>
          {isRunning && (
            <span style={{ fontSize: 10, background: 'var(--brand-dim)', color: 'var(--brand-text)', border: '1px solid var(--brand-dim-border)', borderRadius: 'var(--radius-full)', padding: '2px 8px', fontWeight: 600 }}>
              Em execução
            </span>
          )}
          {isDone && status?.status === 'approved' && (
            <span style={{ fontSize: 10, background: 'var(--success-dim)', color: 'var(--success)', border: '1px solid var(--success-border)', borderRadius: 'var(--radius-full)', padding: '2px 8px', fontWeight: 600 }}>
              ✓ Concluído
            </span>
          )}
          {isDone && status?.status === 'blocked' && (
            <span style={{ fontSize: 10, background: 'var(--danger-dim)', color: 'var(--danger)', border: '1px solid var(--danger-border)', borderRadius: 'var(--radius-full)', padding: '2px 8px', fontWeight: 600 }}>
              Bloqueado
            </span>
          )}
        </div>

        {error && (
          <div style={{ background: 'var(--danger-dim)', border: '1px solid var(--danger-border)', borderRadius: 'var(--radius-md)', padding: '10px 14px', color: 'var(--danger)', fontSize: 12 }}>
            {error}
          </div>
        )}

        {!status && !loading && !error && (
          <div style={{ color: 'var(--text-disabled)', fontSize: 13, paddingTop: 40, textAlign: 'center' }}>
            <p style={{ fontSize: 32, marginBottom: 8 }}>🚀</p>
            <p>Configure e execute um pipeline para ver o progresso aqui.</p>
          </div>
        )}

        {status?.steps && status.steps.length > 0 && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '14px 16px' }}>
            {status.steps.map((step, i) => (
              <StepRow key={step.agentId} step={step} index={i} />
            ))}
          </div>
        )}

        {isDone && (
          <div
            style={{
              background: status?.status === 'blocked' ? 'var(--danger-dim)' : 'var(--success-dim)',
              border: `1px solid ${status?.status === 'blocked' ? 'var(--danger-border)' : 'var(--success-border)'}`,
              borderRadius: 'var(--radius-lg)',
              padding: '16px 20px',
            }}
          >
            <p style={{ fontSize: 14, fontWeight: 700, color: status?.status === 'blocked' ? 'var(--danger)' : 'var(--success)', marginBottom: 10 }}>
              {status?.status === 'blocked' ? '🔴 Pipeline Bloqueado' : '✓ Pipeline Concluído'}
            </p>
            {status?.nextSteps && status.nextSteps.length > 0 && (
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12 }}>
                {status.nextSteps.map((s, i) => (
                  <li key={i} style={{ fontSize: 12, color: 'var(--text-secondary)' }}>• {s}</li>
                ))}
              </ul>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => navigate('/relatorio')}
                style={{
                  padding: '7px 14px',
                  background: 'var(--brand)',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                📊 Ver Relatório →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
