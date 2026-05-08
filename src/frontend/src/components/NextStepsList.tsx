import { useState } from 'react';
import StepModal, { StepModalProps } from './StepModal';

interface NextStepsListProps {
  steps: string[];
}

function buildStepModal(stepTitle: string): StepModalProps['step'] {
  const lc = stepTitle.toLowerCase();
  const category =
    lc.includes('financeiro') ? 'Financeiro' :
    lc.includes('operacional') || lc.includes('produção') || lc.includes('ordem') ? 'Operacional' :
    lc.includes('comercial') || lc.includes('vendas') || lc.includes('preço') ? 'Comercial' :
    'Treinamento';

  return {
    title: stepTitle,
    category,
    description: `Esta ação faz parte da sua implantação Solucap. Conclua as atividades abaixo para avançar para a próxima etapa.`,
    checklist: [
      'Ler o material de apoio indicado',
      'Praticar com os dados da empresa',
      'Confirmar conclusão com o consultor',
    ],
    resources: [
      { type: 'video', label: 'Assistir vídeo explicativo', url: '#' },
      { type: 'pdf', label: 'Baixar guia passo a passo', url: '#' },
      { type: 'schedule', label: 'Agendar suporte com consultor', url: '#' },
    ],
  };
}

export default function NextStepsList({ steps }: NextStepsListProps) {
  const [activeStep, setActiveStep] = useState<StepModalProps['step'] | null>(null);

  if (steps.length === 0) {
    return (
      <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>
        Nenhuma ação pendente no momento.
      </p>
    );
  }

  return (
    <>
      <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {steps.map((step, i) => (
          <li key={i}>
            <button
              onClick={() => setActiveStep(buildStepModal(step))}
              style={{
                width: '100%',
                textAlign: 'left',
                background: 'var(--color-surface-card)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: '14px 16px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                color: 'var(--color-text-primary)',
                fontSize: 14,
                transition: 'background 0.15s, border-color 0.15s',
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  background: 'var(--color-brand-dim)',
                  border: '1px solid var(--color-brand)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--color-brand)',
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </span>
              <span style={{ flex: 1 }}>{step}</span>
              <span style={{ color: 'var(--color-text-muted)', fontSize: 16 }}>›</span>
            </button>
          </li>
        ))}
      </ol>
      {activeStep && <StepModal step={activeStep} onClose={() => setActiveStep(null)} />}
    </>
  );
}
