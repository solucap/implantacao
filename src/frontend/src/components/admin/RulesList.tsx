import { Rule } from '../../hooks/useRules';

interface Props { rules: Rule[]; loading: boolean; error: string | null; }

export default function RulesList({ rules, loading, error }: Props) {
  if (loading) return <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</div>;
  if (error) return <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-status-blocked)', fontSize: 13 }}>Erro: {error}</div>;

  const actionColor = (action: Rule['action']) => action === 'BLOCK' ? 'var(--color-status-blocked)' : action === 'REQUIRE_TRAINING' ? 'var(--color-status-running)' : 'var(--color-brand)';

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-muted)', marginBottom: 16 }}>Regras do Pipeline</div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {['Rule ID', 'Ação', 'Critério', 'Vezes disparada'].map((h) => <th key={h} style={{ textAlign: 'left', padding: '6px 12px', borderBottom: '1px solid var(--color-border)', fontWeight: 600 }}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rules.map((rule, i) => {
            const ac = actionColor(rule.action);
            return (
              <tr key={rule.ruleId} style={{ background: i % 2 === 0 ? 'var(--color-surface-card)' : 'var(--color-surface-page)' }}>
                <td style={{ padding: '10px 12px', fontFamily: 'monospace', color: 'var(--color-text-primary)' }}>{rule.ruleId}</td>
                <td style={{ padding: '10px 12px' }}><span style={{ background: ac + '22', color: ac, padding: '2px 8px', borderRadius: 'var(--radius-full)', fontSize: 11, fontWeight: 600 }}>{rule.action}</span></td>
                <td style={{ padding: '10px 12px', color: 'var(--color-text-secondary)' }}>{rule.criterion}</td>
                <td style={{ padding: '10px 12px', color: rule.triggerCount === 0 ? 'var(--color-text-muted)' : 'var(--color-text-primary)', fontWeight: rule.triggerCount > 0 ? 600 : 400 }}>{rule.triggerCount}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
