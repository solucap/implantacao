import { useState } from 'react';

export type AdminSection =
  | 'squads' | 'rules' | 'executions' | 'config'
  | 'clientes' | 'projetos' | 'usuarios' | 'planos';

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSelect: (section: AdminSection) => void;
}

const MAIN_SECTIONS: { key: AdminSection; icon: string; label: string }[] = [
  { key: 'squads', icon: '🤖', label: 'Squads' },
  { key: 'rules', icon: '📋', label: 'Regras' },
  { key: 'executions', icon: '⚡', label: 'Execuções' },
  { key: 'config', icon: '⚙️', label: 'Config' },
];

const CADASTRO_SECTIONS: { key: AdminSection; icon: string; label: string }[] = [
  { key: 'clientes', icon: '🏢', label: 'Clientes' },
  { key: 'projetos', icon: '📁', label: 'Projetos' },
  { key: 'usuarios', icon: '👤', label: 'Usuários' },
  { key: 'planos', icon: '📋', label: 'Planos' },
];

const CADASTRO_KEYS: AdminSection[] = ['clientes', 'projetos', 'usuarios', 'planos'];

function SidebarButton({
  icon, label, isActive, onClick, indent = false,
}: {
  icon: string; label: string; isActive: boolean; onClick: () => void; indent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        textAlign: 'left',
        background: isActive ? 'rgba(99,102,241,0.15)' : 'transparent',
        border: isActive ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
        borderRadius: 6,
        padding: indent ? '5px 10px 5px 18px' : '7px 10px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        color: isActive ? 'var(--brand-text)' : 'var(--text-muted)',
        fontSize: indent ? 11 : 12,
        fontWeight: isActive ? 600 : 400,
      }}
    >
      <span style={{ fontSize: indent ? 12 : 14 }}>{icon}</span>
      {label}
    </button>
  );
}

export default function AdminSidebar({ activeSection, onSelect }: AdminSidebarProps) {
  const [cadastrosOpen, setCadastrosOpen] = useState(
    CADASTRO_KEYS.includes(activeSection),
  );

  return (
    <aside
      style={{
        width: 148,
        flexShrink: 0,
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border)',
        padding: '12px 8px',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        overflowY: 'auto',
      }}
    >
      <p style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-disabled)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 6px', marginBottom: 8 }}>
        Admin
      </p>

      {MAIN_SECTIONS.map((s) => (
        <SidebarButton
          key={s.key}
          icon={s.icon}
          label={s.label}
          isActive={activeSection === s.key}
          onClick={() => onSelect(s.key)}
        />
      ))}

      <div style={{ height: 1, background: 'var(--border)', margin: '6px 4px' }} />

      <button
        onClick={() => setCadastrosOpen((o) => !o)}
        style={{
          width: '100%',
          textAlign: 'left',
          background: 'transparent',
          border: '1px solid transparent',
          borderRadius: 6,
          padding: '7px 10px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          color: CADASTRO_KEYS.includes(activeSection) ? 'var(--brand-text)' : 'var(--text-secondary)',
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        <span style={{ fontSize: 14 }}>📂</span>
        Cadastros
        <span style={{ marginLeft: 'auto', fontSize: 10, opacity: 0.7 }}>
          {cadastrosOpen ? '▴' : '▾'}
        </span>
      </button>

      {cadastrosOpen && CADASTRO_SECTIONS.map((s) => (
        <SidebarButton
          key={s.key}
          icon={s.icon}
          label={s.label}
          isActive={activeSection === s.key}
          onClick={() => onSelect(s.key)}
          indent
        />
      ))}
    </aside>
  );
}
