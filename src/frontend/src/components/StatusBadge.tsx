type Status = 'running' | 'approved' | 'blocked' | 'idle' | 'on-track' | 'at-risk' | 'delayed' | string;

interface StatusBadgeProps {
  status: Status;
  businessLanguage?: boolean;
  size?: 'xs' | 'sm' | 'md';
}

const LABELS: Record<string, string> = {
  running: 'Em andamento',
  approved: 'Concluído',
  blocked: 'Atenção',
  idle: 'Aguardando',
  'on-track': 'No prazo',
  'at-risk': 'Em risco',
  delayed: 'Atrasado',
};

const COLORS: Record<string, string> = {
  running: 'var(--brand-light)',
  approved: 'var(--success)',
  blocked: 'var(--danger)',
  idle: 'var(--text-muted)',
  'on-track': 'var(--success)',
  'at-risk': 'var(--warning)',
  delayed: 'var(--danger)',
};

export default function StatusBadge({ status, businessLanguage = false, size = 'sm' }: StatusBadgeProps) {
  const color = COLORS[status] ?? 'var(--text-muted)';
  const label = LABELS[status] ?? status;
  const fontSize = size === 'xs' ? 10 : size === 'sm' ? 11 : 12;
  const padding = size === 'xs' ? '1px 6px' : '2px 8px';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding,
        borderRadius: 'var(--radius-full)',
        fontSize,
        fontWeight: 600,
        color,
        background: `${color}22`,
        border: `1px solid ${color}44`,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: color, flexShrink: 0 }} />
      {businessLanguage ? label : (LABELS[status] ?? status)}
    </span>
  );
}
