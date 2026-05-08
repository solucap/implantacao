interface TrilhaItem {
  id: string;
  name: string;
  type: 'video' | 'leitura' | 'exercicio';
  estimatedMinutes: number;
  status: 'done' | 'active' | 'locked';
}

interface TrilhaConhecimentoProps {
  items: TrilhaItem[];
}

const TYPE_ICON: Record<TrilhaItem['type'], string> = {
  video: '🎬',
  leitura: '📄',
  exercicio: '📋',
};

const TYPE_LABEL: Record<TrilhaItem['type'], string> = {
  video: 'Vídeo',
  leitura: 'Leitura',
  exercicio: 'Exercício',
};

const STATUS_ICON: Record<TrilhaItem['status'], string> = {
  done: '✅',
  active: '▶',
  locked: '🔒',
};

const STATUS_LABEL: Record<TrilhaItem['status'], string> = {
  done: 'Concluído',
  active: 'Em andamento',
  locked: 'Bloqueado',
};

const STATUS_COLOR: Record<TrilhaItem['status'], string> = {
  done: 'var(--color-status-approved)',
  active: 'var(--color-brand)',
  locked: 'var(--color-text-muted)',
};

export default function TrilhaConhecimento({ items }: TrilhaConhecimentoProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.map((item) => {
        const isLocked = item.status === 'locked';
        return (
          <div
            key={item.id}
            style={{
              background: 'var(--color-surface-card)',
              border: `1px solid ${isLocked ? 'var(--color-border)' : STATUS_COLOR[item.status] + '44'}`,
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              opacity: isLocked ? 0.45 : 1,
              cursor: isLocked ? 'not-allowed' : 'pointer',
              transition: 'opacity 0.15s',
            }}
          >
            {/* Status icon */}
            <span style={{ fontSize: 20, flexShrink: 0 }}>{STATUS_ICON[item.status]}</span>

            {/* Content */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: isLocked ? 'var(--color-text-muted)' : 'var(--color-text-primary)' }}>
                {item.name}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                  {TYPE_ICON[item.type]} {TYPE_LABEL[item.type]}
                </span>
                <span style={{ color: 'var(--color-border)' }}>·</span>
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                  {item.estimatedMinutes} min
                </span>
              </div>
            </div>

            {/* Status badge */}
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: STATUS_COLOR[item.status],
                background: STATUS_COLOR[item.status] + '22',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                whiteSpace: 'nowrap',
              }}
            >
              {STATUS_LABEL[item.status]}
            </span>
          </div>
        );
      })}
    </div>
  );
}
