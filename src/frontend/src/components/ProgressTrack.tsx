interface Step {
  label: string;
  status: 'done' | 'current' | 'pending' | 'golive';
}

interface ProgressTrackProps {
  steps: Step[];
  percentage: number;
}

const STATUS_COLOR: Record<Step['status'], string> = {
  done: 'var(--color-status-approved)',
  current: 'var(--color-brand)',
  pending: 'var(--color-text-muted)',
  golive: '#A855F7',
};

const STATUS_ICON: Record<Step['status'], string> = {
  done: '✓',
  current: '●',
  pending: '○',
  golive: '🚀',
};

export default function ProgressTrack({ steps, percentage }: ProgressTrackProps) {
  return (
    <div
      style={{
        background: 'var(--color-surface-card)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--spacing-6)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-4)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>
          Progresso da Implantação
        </p>
        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-brand)' }}>
          {percentage}%
        </p>
      </div>

      {/* Progress bar */}
      <div
        style={{
          height: 8,
          background: 'var(--color-surface-hover)',
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${percentage}%`,
            background: 'var(--color-brand)',
            borderRadius: 'var(--radius-full)',
            transition: 'width 0.4s ease',
          }}
        />
      </div>

      {/* Steps track */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0, marginTop: 8 }}>
        {steps.map((step, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, position: 'relative' }}>
            {/* Connector line */}
            {i < steps.length - 1 && (
              <div
                style={{
                  position: 'absolute',
                  top: 12,
                  left: '50%',
                  width: '100%',
                  height: 2,
                  background: step.status === 'done' ? 'var(--color-brand)' : 'var(--color-border)',
                  zIndex: 0,
                }}
              />
            )}
            {/* Circle */}
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                background: step.status === 'done' || step.status === 'current' ? STATUS_COLOR[step.status] : 'var(--color-surface-hover)',
                border: `2px solid ${STATUS_COLOR[step.status]}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 700,
                color: step.status === 'done' || step.status === 'current' ? '#fff' : STATUS_COLOR[step.status],
                zIndex: 1,
                position: 'relative',
              }}
            >
              {STATUS_ICON[step.status]}
            </div>
            <p
              style={{
                fontSize: 11,
                color: step.status === 'pending' ? 'var(--color-text-muted)' : 'var(--color-text-secondary)',
                textAlign: 'center',
                lineHeight: 1.3,
              }}
            >
              {step.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
