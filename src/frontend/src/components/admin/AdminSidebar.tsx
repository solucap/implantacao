export type AdminSection = 'squads' | 'rules' | 'executions' | 'config';

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSelect: (section: AdminSection) => void;
}

const SECTIONS: { key: AdminSection; icon: string; label: string }[] = [
  { key: 'squads', icon: '🤖', label: 'Squads' },
  { key: 'rules', icon: '📋', label: 'Regras' },
  { key: 'executions', icon: '⚡', label: 'Execuções' },
  { key: 'config', icon: '⚙️', label: 'Config' },
];

export default function AdminSidebar({ activeSection, onSelect }: AdminSidebarProps) {
  return (
    <aside
      style={{
        width: 140,
        flexShrink: 0,
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border)',
        padding: '12px 8px',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <p style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-disabled)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 6px', marginBottom: 8 }}>
        Admin
      </p>
      {SECTIONS.map((s) => {
        const isActive = activeSection === s.key;
        return (
          <button
            key={s.key}
            onClick={() => onSelect(s.key)}
            style={{
              width: '100%',
              textAlign: 'left',
              background: isActive ? 'rgba(99,102,241,0.15)' : 'transparent',
              border: isActive ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
              borderRadius: 'var(--radius-md)',
              padding: '7px 10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: isActive ? 'var(--brand-text)' : 'var(--text-muted)',
              fontSize: 12,
              fontWeight: isActive ? 600 : 400,
            }}
          >
            <span style={{ fontSize: 14 }}>{s.icon}</span>
            {s.label}
          </button>
        );
      })}
    </aside>
  );
}
