import { AdminConfig } from '../../hooks/useConfig';

interface Props { config: AdminConfig | null; loading: boolean; error: string | null; }

export default function ConfigPanel({ config, loading, error }: Props) {
  if (loading) return <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</div>;
  if (error) return <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-status-blocked)', fontSize: 13 }}>Erro: {error}</div>;
  if (!config) return null;

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 32 }}>
      <div>
        <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-muted)', marginBottom: 16 }}>Variáveis de Ambiente</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase' }}>
              <th style={{ textAlign: 'left', padding: '6px 12px', borderBottom: '1px solid var(--color-border)', fontWeight: 600 }}>Variável</th>
              <th style={{ textAlign: 'left', padding: '6px 12px', borderBottom: '1px solid var(--color-border)', fontWeight: 600 }}>Valor</th>
            </tr>
          </thead>
          <tbody>
            {config.env.map((ev, i) => (
              <tr key={ev.key} style={{ background: i % 2 === 0 ? 'var(--color-surface-card)' : 'var(--color-surface-page)' }}>
                <td style={{ padding: '8px 12px', fontFamily: 'monospace', color: 'var(--color-text-primary)', fontSize: 12 }}>{ev.key}</td>
                <td style={{ padding: '8px 12px', color: 'var(--color-text-secondary)', fontSize: 12 }}>{ev.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-muted)', marginBottom: 16 }}>MCPs Configurados</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-4)' }}>
          {config.mcps.map((mcp) => (
            <div key={mcp.id} style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 16 }}>{mcp.icon}</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>{mcp.name}</span>
                <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--color-text-muted)', background: 'var(--color-surface-page)', padding: '2px 6px', borderRadius: 'var(--radius-sm)' }}>{mcp.category}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 10, lineHeight: 1.5 }}>{mcp.description}</div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {mcp.tools.map((t) => <span key={t.name} style={{ background: 'var(--color-brand-dim)', color: 'var(--color-brand)', padding: '2px var(--spacing-2)', borderRadius: 'var(--radius-full)', fontSize: 10 }}>{t.name}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
