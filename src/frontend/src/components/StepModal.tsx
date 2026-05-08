import { useEffect } from 'react';

export interface StepModalProps {
  step: {
    title: string;
    category: string;
    description: string;
    checklist: string[];
    resources: Array<{ type: 'video' | 'pdf' | 'schedule'; label: string; url?: string }>;
  };
  onClose: () => void;
}

const CATEGORY_ICONS: Record<string, string> = {
  financeiro: '💰',
  operacional: '⚙️',
  comercial: '📈',
  treinamento: '🎓',
};

const RESOURCE_ICONS: Record<string, string> = {
  video: '🎬',
  pdf: '📄',
  schedule: '📅',
};

export default function StepModal({ step, onClose }: StepModalProps) {
  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const categoryIcon = CATEGORY_ICONS[step.category.toLowerCase()] ?? '📋';

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 'var(--spacing-4)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--color-surface-card)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--spacing-8)',
          width: '100%',
          maxWidth: 520,
          maxHeight: '85vh',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--spacing-6)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--color-brand)',
                background: 'var(--color-brand-dim)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                width: 'fit-content',
              }}
            >
              {categoryIcon} {step.category}
            </span>
            <h2 style={{ color: 'var(--color-text-primary)', fontSize: 18, fontWeight: 700 }}>
              {step.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-text-muted)',
              fontSize: 20,
              cursor: 'pointer',
              padding: 4,
              lineHeight: 1,
              flexShrink: 0,
            }}
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>

        {/* Description */}
        <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          {step.description}
        </p>

        {/* Checklist */}
        {step.checklist.length > 0 && (
          <div>
            <h3 style={{ color: 'var(--color-text-primary)', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              O que você vai aprender / fazer
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {step.checklist.map((item, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, color: 'var(--color-text-secondary)' }}>
                  <span style={{ color: 'var(--color-brand)', flexShrink: 0 }}>✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Resources */}
        {step.resources.length > 0 && (
          <div>
            <h3 style={{ color: 'var(--color-text-primary)', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Materiais de apoio
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {step.resources.map((r, i) => (
                <a
                  key={i}
                  href={r.url ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    background: 'var(--color-surface-hover)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--color-text-primary)',
                    textDecoration: 'none',
                    fontSize: 13,
                    transition: 'border-color 0.15s',
                  }}
                >
                  <span>{RESOURCE_ICONS[r.type] ?? '📎'}</span>
                  {r.label}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 'var(--spacing-4)', justifyContent: 'flex-end', marginTop: 'auto', paddingTop: 'var(--spacing-4)', borderTop: '1px solid var(--color-border)' }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 20px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: 'none',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            Fechar
          </button>
          <button
            style={{
              padding: '8px 20px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: 'var(--color-brand)',
              color: '#fff',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Acessar trilha completa
          </button>
        </div>
      </div>
    </div>
  );
}
