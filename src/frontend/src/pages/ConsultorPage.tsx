import { useState } from 'react';
import { useProjects } from '../hooks/useProjects';
import StatusBadge from '../components/StatusBadge';
import ProjectDetail from '../components/ProjectDetail';

export default function ConsultorPage() {
  const { projects, loading, error, refetch } = useProjects();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedProject = projects.find((p) => p.projectId === selectedId) ?? null;

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-page)' }}>
      {/* Lista de projetos */}
      <div
        style={{
          width: 280,
          flexShrink: 0,
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '16px 16px 12px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Projetos
          </span>
          <button
            style={{
              background: 'var(--brand-dim)',
              border: '1px solid var(--brand-dim-border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--brand-text)',
              fontSize: 11,
              fontWeight: 600,
              padding: '3px 8px',
              cursor: 'pointer',
            }}
          >
            + Novo
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
          {loading && (
            <p style={{ color: 'var(--text-muted)', fontSize: 12, padding: 12, textAlign: 'center' }}>
              Carregando...
            </p>
          )}
          {error && (
            <p style={{ color: 'var(--danger)', fontSize: 12, padding: 12 }}>Erro: {error}</p>
          )}
          {projects.map((p) => (
            <button
              key={p.projectId}
              onClick={() => setSelectedId(p.projectId)}
              style={{
                width: '100%',
                textAlign: 'left',
                background: selectedId === p.projectId ? 'var(--brand-dim)' : 'transparent',
                border: selectedId === p.projectId ? '1px solid var(--brand-dim-border)' : '1px solid transparent',
                borderRadius: 'var(--radius-md)',
                padding: '10px 12px',
                cursor: 'pointer',
                marginBottom: 2,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  🏢 {p.clientName}
                </span>
                <StatusBadge status={p.status} size="xs" />
              </div>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                {p.lastRunAt ? new Date(p.lastRunAt).toLocaleDateString('pt-BR') : '—'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Detalhe do projeto */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {selectedProject ? (
          <ProjectDetail project={selectedProject} onRefresh={refetch} />
        ) : (
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: 12,
              color: 'var(--text-disabled)',
            }}
          >
            <span style={{ fontSize: 40 }}>📋</span>
            <p style={{ fontSize: 13 }}>Selecione um projeto para ver os detalhes</p>
          </div>
        )}
      </div>
    </div>
  );
}
