import { useState } from 'react';
import { Project } from '../hooks/useProjects';
import StatusBadge from './StatusBadge';

interface ProjectListProps {
  projects: Project[];
  selectedId: string | null;
  onSelect: (projectId: string) => void;
}

function relativeTime(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return `há ${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `há ${hrs}h`;
  return `há ${Math.floor(hrs / 24)}d`;
}

export default function ProjectList({ projects, selectedId, onSelect }: ProjectListProps) {
  const [search, setSearch] = useState('');

  const filtered = projects.filter((p) =>
    p.clientName.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <aside
      style={{
        width: 280,
        flexShrink: 0,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid var(--color-border)',
        background: 'var(--color-surface-page)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: 'var(--spacing-6) var(--spacing-4) var(--spacing-4)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
          Solucap — Consultor
        </p>
        <input
          type="text"
          placeholder="Buscar cliente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            background: 'var(--color-surface-card)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-text-primary)',
            fontSize: 13,
            outline: 'none',
          }}
        />
      </div>

      {/* List */}
      <ul style={{ listStyle: 'none', overflowY: 'auto', flex: 1 }}>
        {filtered.length === 0 && (
          <li style={{ padding: 'var(--spacing-6)', color: 'var(--color-text-muted)', textAlign: 'center', fontSize: 13 }}>
            Nenhum projeto encontrado
          </li>
        )}
        {filtered.map((p) => {
          const isActive = p.projectId === selectedId;
          return (
            <li key={p.projectId}>
              <button
                onClick={() => onSelect(p.projectId)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  background: isActive ? 'var(--color-surface-hover)' : 'none',
                  border: 'none',
                  borderLeft: isActive ? '3px solid var(--color-brand)' : '3px solid transparent',
                  padding: '12px 16px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  transition: 'background 0.1s',
                }}
              >
                <span style={{ color: 'var(--color-text-primary)', fontWeight: 600, fontSize: 13 }}>
                  {p.clientName}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <StatusBadge status={p.status} />
                  <span style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>
                    {relativeTime(p.lastRunAt)}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
