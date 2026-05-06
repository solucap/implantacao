interface PipelineBarProps {
  steps: string[];
  currentStep: number;
  completedSteps: number[];
}

export default function PipelineBar({ steps, currentStep, completedSteps }: PipelineBarProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
      {steps.map((label, i) => {
        const isDone = completedSteps.includes(i);
        const isActive = i === currentStep;

        const circleColor = isDone ? 'var(--success)' : isActive ? 'var(--brand)' : 'var(--border)';
        const circleBg = isDone ? 'var(--success-dim)' : isActive ? 'var(--brand-dim)' : 'var(--bg-elevated)';
        const lineColor = isDone ? 'var(--success)' : 'var(--border)';
        const textColor = isDone ? 'var(--success)' : isActive ? 'var(--brand-light)' : 'var(--text-disabled)';

        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: circleBg,
                  border: `1.5px solid ${circleColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  color: isDone ? 'var(--success)' : isActive ? 'var(--brand-light)' : 'var(--text-disabled)',
                  boxShadow: isActive ? `0 0 8px rgba(99,102,241,0.4)` : 'none',
                  flexShrink: 0,
                }}
              >
                {isDone ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: 9, color: textColor, whiteSpace: 'nowrap', fontWeight: isActive ? 600 : 400 }}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                style={{
                  flex: 1,
                  height: 1.5,
                  background: lineColor,
                  marginBottom: 14,
                  marginLeft: 4,
                  marginRight: 4,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
