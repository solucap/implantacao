import { useState } from 'react';
import { useParams } from 'react-router-dom';
import PipelineBar from '../components/PipelineBar';
import AgentAvatar from '../components/AgentAvatar';
import StatusBadge from '../components/StatusBadge';

type Section = 'overview' | 'agents' | 'risks' | 'actions' | 'docs';

const SECTIONS: { key: Section; icon: string; label: string }[] = [
  { key: 'overview', icon: '📊', label: 'Visão Geral' },
  { key: 'agents', icon: '🤖', label: 'Time de Agentes' },
  { key: 'risks', icon: '⚠', label: 'Riscos' },
  { key: 'actions', icon: '📋', label: 'Próximas Ações' },
  { key: 'docs', icon: '📄', label: 'Documentos' },
];

const PIPELINE_STEPS = ['Planej.', 'Kickoff', 'Config.', 'Treino', 'Validação', 'Teste', 'Go-live'];

const AGENTS = [
  { seed: 'Rodrigo', name: 'Rodrigo', role: 'Diagnóstico', output: 'Risco alto identificado — financeiro' },
  { seed: 'Marcos', name: 'Marcos', role: 'Técnico', output: 'Configuração de módulo 60% completa' },
  { seed: 'Fernanda', name: 'Fernanda', role: 'Financeiro', output: 'Plano de contas pendente de validação' },
];

const RISKS = [
  { title: 'Integração fiscal não configurada', severity: 'warning', agent: 'Fernanda', mitigation: 'Agendar sessão de configuração NF-e' },
  { title: 'Treinamento financeiro não iniciado', severity: 'danger', agent: 'Rodrigo', mitigation: 'Definir data com equipe do cliente' },
];

const NEXT_ACTIONS = [
  { text: 'Realizar treinamento financeiro', owner: 'cliente' },
  { text: 'Organizar plano de contas', owner: 'cliente' },
  { text: 'Agendar sessão de configuração NF-e', owner: 'solucap' },
  { text: 'Implantar rotina de fechamento mensal', owner: 'cliente' },
];

const DOCS = [
  { name: 'Diagnóstico inicial', type: 'PDF', date: '05/05/2026' },
  { name: 'Relatório de implantação v1', type: 'HTML', date: '05/05/2026' },
  { name: 'Plano de ação', type: 'PDF', date: '04/05/2026' },
];

function OverviewSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {[
          { label: 'Progresso', value: '43%', color: 'var(--brand)' },
          { label: 'Fases concluídas', value: '2/7', color: 'var(--success)' },
          { label: 'Riscos', value: '2', color: 'var(--warning)' },
        ].map((s) => (
          <div key={s.label} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '12px 14px' }}>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</p>
            <p style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
        <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Pipeline</p>
        <PipelineBar steps={PIPELINE_STEPS} currentStep={2} completedSteps={[0, 1]} />
      </div>
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--success-border)', borderRadius: 'var(--radius-md)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Go-live previsto</p>
          <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>30/06/2026</p>
        </div>
        <StatusBadge status="on-track" businessLanguage />
      </div>
    </div>
  );
}

function AgentsSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {AGENTS.map((a, i) => (
        <div
          key={a.seed}
          style={{
            background: 'var(--bg-elevated)',
            border: `1px solid ${i === 2 ? 'var(--brand-dim-border)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-lg)',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <AgentAvatar seed={a.seed} name={a.name} active={i === 2} size={36} />
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{a.name} · {a.role}</p>
            <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{a.output}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function RisksSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {RISKS.map((r, i) => (
        <div
          key={i}
          style={{
            background: 'var(--bg-elevated)',
            border: `1px solid var(--${r.severity}-border)`,
            borderRadius: 'var(--radius-lg)',
            padding: '14px 16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 14 }}>{r.severity === 'danger' ? '🔴' : '🟡'}</span>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{r.title}</p>
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Identificado por: {r.agent}</p>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)' }}>→ {r.mitigation}</p>
        </div>
      ))}
    </div>
  );
}

function ActionsSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {NEXT_ACTIONS.map((a, i) => (
        <div
          key={i}
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ fontSize: 13, color: 'var(--brand-light)', fontWeight: 700, width: 20, textAlign: 'right', flexShrink: 0 }}>{i + 1}</span>
          <p style={{ flex: 1, fontSize: 12, color: 'var(--text-primary)' }}>{a.text}</p>
          <span
            style={{
              fontSize: 10,
              padding: '2px 6px',
              borderRadius: 4,
              background: a.owner === 'cliente' ? 'var(--brand-dim)' : 'var(--success-dim)',
              color: a.owner === 'cliente' ? 'var(--brand-text)' : 'var(--success)',
              fontWeight: 600,
            }}
          >
            {a.owner === 'cliente' ? 'cliente' : 'solucap'}
          </span>
        </div>
      ))}
    </div>
  );
}

function DocsSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {DOCS.map((d, i) => (
        <div
          key={i}
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ fontSize: 16 }}>📄</span>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{d.name}</p>
            <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>{d.type} · {d.date}</p>
          </div>
          <button
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)',
              fontSize: 10,
              padding: '3px 8px',
              cursor: 'pointer',
            }}
          >
            ⬇ Baixar
          </button>
        </div>
      ))}
    </div>
  );
}

export default function RelatorioPage() {
  const { id } = useParams<{ id?: string }>();
  const [activeSection, setActiveSection] = useState<Section>('overview');

  const sectionContent: Record<Section, JSX.Element> = {
    overview: <OverviewSection />,
    agents: <AgentsSection />,
    risks: <RisksSection />,
    actions: <ActionsSection />,
    docs: <DocsSection />,
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-page)' }}>
      {/* Sumário */}
      <div
        style={{
          width: 180,
          flexShrink: 0,
          background: 'var(--bg-card)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          padding: '14px 8px',
          gap: 2,
        }}
      >
        <p style={{ fontSize: 9, color: 'var(--text-disabled)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 6px', marginBottom: 6 }}>
          Relatório {id ? `#${id.slice(0, 6)}` : ''}
        </p>
        {SECTIONS.map((s) => {
          const isActive = activeSection === s.key;
          return (
            <button
              key={s.key}
              onClick={() => setActiveSection(s.key)}
              style={{
                width: '100%',
                textAlign: 'left',
                background: isActive ? 'var(--brand-dim)' : 'transparent',
                border: isActive ? '1px solid var(--brand-dim-border)' : '1px solid transparent',
                borderLeft: isActive ? '3px solid var(--brand)' : '3px solid transparent',
                borderRadius: 'var(--radius-md)',
                padding: '7px 10px',
                cursor: 'pointer',
                color: isActive ? 'var(--brand-text)' : 'var(--text-muted)',
                fontSize: 12,
                fontWeight: isActive ? 600 : 400,
                display: 'flex',
                alignItems: 'center',
                gap: 7,
              }}
            >
              <span>{s.icon}</span>
              {s.label}
            </button>
          );
        })}

        {/* Ações */}
        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 5 }}>
          <button style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: 10, padding: '5px', cursor: 'pointer', textAlign: 'center' }}>
            ⬇ Baixar PDF
          </button>
          <button style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: 10, padding: '5px', cursor: 'pointer', textAlign: 'center' }}>
            🔗 Compartilhar
          </button>
        </div>
      </div>

      {/* Conteúdo */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
          {SECTIONS.find((s) => s.key === activeSection)?.icon}{' '}
          {SECTIONS.find((s) => s.key === activeSection)?.label}
        </h2>
        {sectionContent[activeSection]}
      </div>
    </div>
  );
}
