import { useLocation, useNavigate } from 'react-router-dom';

interface NavItem {
  icon: string;
  label: string;
  path: string;
}

const NAV_ITEMS: NavItem[] = [
  { icon: '🧑‍💼', label: 'Consultor', path: '/consultor' },
  { icon: '⚙️', label: 'Admin', path: '/admin' },
  { icon: '📊', label: 'Relatório', path: '/relatorio' },
  { icon: '🚀', label: 'Executar', path: '/executar' },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside
      style={{
        width: 52,
        flexShrink: 0,
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '12px 0',
        gap: 4,
        zIndex: 100,
      }}
    >
      {/* Logo */}
      <div
        style={{
          width: 32,
          height: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 16,
          marginBottom: 8,
        }}
        title="Solucap Plan"
      >
        ⚡
      </div>

      {/* Nav items */}
      {NAV_ITEMS.map((item) => {
        const isActive = location.pathname.startsWith(item.path) ||
          (item.path === '/relatorio' && location.pathname.startsWith('/relatorio'));
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            title={item.label}
            style={{
              width: 36,
              height: 36,
              border: isActive ? '1px solid var(--border-active)' : '1px solid transparent',
              borderRadius: 'var(--radius-md)',
              background: isActive ? 'var(--brand-dim)' : 'transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
              transition: 'background 0.15s, border-color 0.15s',
            }}
            onMouseEnter={(e) => {
              if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-elevated)';
            }}
            onMouseLeave={(e) => {
              if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            }}
          >
            {item.icon}
          </button>
        );
      })}
    </aside>
  );
}
