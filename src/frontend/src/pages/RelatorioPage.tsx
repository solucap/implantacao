import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import PipelineBar from '../components/PipelineBar';
import AgentAvatar from '../components/AgentAvatar';
import StatusBadge from '../components/StatusBadge';
import { PIPELINE_STEPS } from '../constants/pipeline';

type Section = 'overview' | 'agents' | 'analysis' | 'risks' | 'actions' | 'docs';

const CLIENTES = [
  { id: 'c1', nome: 'Recapadora Modelo Ltda.', goLive: '30/06/2026', progresso: 43, faseAtual: 2, riscos: 2, onTrack: true },
  { id: 'c2', nome: 'Borracharia Central S/A', goLive: '30/08/2026', progresso: 14, faseAtual: 0, riscos: 1, onTrack: true },
  { id: 'c3', nome: 'Pneus Norte Distribuidora', goLive: '01/06/2026', progresso: 100, faseAtual: 6, riscos: 0, onTrack: false },
  { id: 'c4', nome: 'AutoPneus Sudeste ME', goLive: '—', progresso: 0, faseAtual: -1, riscos: 0, onTrack: false },
];

const SECTIONS: { key: Section; icon: string; label: string }[] = [
  { key: 'overview', icon: '📊', label: 'Visão Geral' },
  { key: 'agents', icon: '🤖', label: 'Time de Agentes' },
  { key: 'analysis', icon: '🔍', label: 'Análise por Agente' },
  { key: 'risks', icon: '⚠', label: 'Riscos' },
  { key: 'actions', icon: '📋', label: 'Próximas Ações' },
  { key: 'docs', icon: '📄', label: 'Documentos' },
];


const AGENTS = [
  { seed: 'Rodrigo', name: 'Rodrigo', role: 'Diagnóstico', output: 'Risco alto identificado — financeiro', active: false },
  { seed: 'Marcos', name: 'Marcos', role: 'Técnico', output: 'Configuração de módulo 60% completa', active: false },
  { seed: 'Fernanda', name: 'Fernanda', role: 'Financeiro', output: 'Plano de contas pendente de validação', active: true },
];

const ANALYSIS_AGENTS = [
  {
    name: 'Rodrigo',
    role: 'Diagnóstico',
    output: '## Diagnóstico Financeiro\n\nFoi identificado risco alto na área financeira do cliente. O fluxo de caixa apresenta déficit recorrente nos últimos 3 meses.',
    context: { fase: 'diagnóstico', score: 0.82, tokens: 1240 },
    regras: 'regra-risco-financeiro, regra-fluxo-caixa',
  },
  {
    name: 'Marcos',
    role: 'Técnico',
    output: '## Configuração Técnica\n\nMódulo de estoque configurado. Integração NF-e pendente de credenciais do cliente.',
    context: { fase: 'config', score: 0.60, modulo: 'estoque' },
    regras: 'regra-config-modulo, regra-integracao-fiscal',
  },
  {
    name: 'Fernanda',
    role: 'Financeiro',
    output: '## Plano de Contas\n\nPlano de contas importado parcialmente. 12 centros de custo pendentes de validação pelo cliente.',
    context: { fase: 'validação', itens_pendentes: 12 },
    regras: 'regra-plano-contas, regra-centro-custo',
  },
];

const RISKS = [
  { title: 'Integração fiscal não configurada', severity: 'warning', agent: 'Fernanda', mitigation: 'Agendar sessão de configuração NF-e', descricao: 'A emissão de NF-e ainda não foi habilitada no ambiente do cliente, o que pode gerar multas após o go-live.' },
  { title: 'Treinamento financeiro não iniciado', severity: 'danger', agent: 'Rodrigo', mitigation: 'Definir data com equipe do cliente', descricao: 'Nenhum usuário do setor financeiro participou de treinamento formal. Risco de operação incorreta no pós-implantação.' },
];

const NEXT_ACTIONS = [
  { text: 'Realizar treinamento financeiro', owner: 'cliente' },
  { text: 'Organizar plano de contas', owner: 'cliente' },
  { text: 'Agendar sessão de configuração NF-e', owner: 'solucap' },
  { text: 'Implantar rotina de fechamento mensal', owner: 'cliente' },
];

const DOCS = [
  { name: 'Diagnóstico inicial', type: 'PDF', date: '05/05/2026', url: '/files/diagnostico-inicial.pdf' },
  { name: 'Relatório de implantação v1', type: 'HTML', date: '05/05/2026', url: '/files/relatorio-v1.html' },
  { name: 'Plano de ação', type: 'PDF', date: '04/05/2026', url: '/files/plano-de-acao.pdf' },
];

function OverviewSection({ cliente }: { cliente: typeof CLIENTES[0] }) {
  const completedSteps = Array.from({ length: cliente.faseAtual }, (_, i) => i);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {[
          { label: 'Progresso', value: `${cliente.progresso}%`, color: 'var(--brand)' },
          { label: 'Fases concluídas', value: `${cliente.faseAtual < 0 ? 0 : cliente.faseAtual}/7`, color: 'var(--success)' },
          { label: 'Riscos', value: String(cliente.riscos), color: cliente.riscos > 0 ? 'var(--warning)' : 'var(--text-muted)' },
        ].map((s) => (
          <div key={s.label} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '12px 14px' }}>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</p>
            <p style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
        <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Pipeline</p>
        <PipelineBar steps={PIPELINE_STEPS} currentStep={cliente.faseAtual} completedSteps={completedSteps} />
      </div>
      <div style={{ background: 'var(--bg-elevated)', border: `1px solid var(--${cliente.onTrack ? 'success' : 'border'}-border)`, borderRadius: 'var(--radius-md)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Go-live previsto</p>
          <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{cliente.goLive}</p>
        </div>
        {cliente.progresso > 0 && <StatusBadge status={cliente.onTrack ? 'on-track' : 'completed'} businessLanguage />}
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
            <p style={{ fontSize: 10, marginTop: 4, color: a.active ? 'var(--success)' : 'var(--text-muted)', fontWeight: 600 }}>
              {a.active ? 'Ativo' : 'Aguardando'}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function AnalysisSection() {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {ANALYSIS_AGENTS.map((a, i) => {
        const isOpen = expanded === i;
        return (
          <div
            key={a.name}
            style={{
              background: 'var(--bg-elevated)',
              border: `1px solid ${isOpen ? 'var(--border-active)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
            }}
          >
            <button
              onClick={() => setExpanded(isOpen ? null : i)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-primary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 14 }}>🤖</span>
                <div style={{ textAlign: 'left' }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{a.name}</p>
                  <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>{a.role}</p>
                </div>
              </div>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{isOpen ? '▲' : '▼'}</span>
            </button>
            {isOpen && (
              <div style={{ borderTop: '1px solid var(--border)', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Output</p>
                  <pre style={{ fontSize: 11, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0 }}>{a.output}</pre>
                </div>
                <div>
                  <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Contexto JSON</p>
                  <pre style={{ fontSize: 10, color: 'var(--text-secondary)', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, padding: '8px 10px', whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'monospace' }}>
                    {JSON.stringify(a.context, null, 2)}
                  </pre>
                </div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Regras aplicadas: </span>{a.regras}
                </p>
              </div>
            )}
          </div>
        );
      })}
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
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 6 }}>{r.descricao}</p>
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
          <a
            href={d.url || '#'}
            download
            target="_blank"
            rel="noreferrer"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--brand)',
              fontSize: 10,
              padding: '3px 8px',
              cursor: 'pointer',
              textDecoration: 'none',
            }}
          >
            ⬇ Baixar
          </a>
        </div>
      ))}
    </div>
  );
}

export default function RelatorioPage() {
  const { id } = useParams<{ id?: string }>();
  const [activeSection, setActiveSection] = useState<Section>('overview');
  const [selectedClienteId, setSelectedClienteId] = useState(CLIENTES[0].id);
  const cliente = CLIENTES.find((c) => c.id === selectedClienteId)!;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_reportData, setReportData] = useState<unknown>(null);

  useEffect(() => {
    if (!id) return;
    window.fetch(`/api/executions/${id}/report`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setReportData(data))
      .catch(() => {
        // fall back to mock data — no-op, mock constants are used directly
      });
  }, [id]);

  const sectionContent: Record<Section, JSX.Element> = {
    overview: <OverviewSection cliente={cliente} />,
    agents: <AgentsSection />,
    analysis: <AnalysisSection />,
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
        <select
          value={selectedClienteId}
          onChange={(e) => setSelectedClienteId(e.target.value)}
          style={{
            width: '100%',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-primary)',
            fontSize: 11,
            padding: '6px 8px',
            cursor: 'pointer',
            marginBottom: 8,
            outline: 'none',
          }}
        >
          {CLIENTES.map((c) => (
            <option key={c.id} value={c.id} style={{ background: 'var(--bg-card)' }}>
              {c.nome}
            </option>
          ))}
        </select>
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
            🔗 Compartilhar Link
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
