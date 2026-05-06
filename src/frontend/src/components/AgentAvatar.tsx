interface AgentAvatarProps {
  seed: string;
  name: string;
  active?: boolean;
  size?: number;
}

export default function AgentAvatar({ seed, name, active = false, size = 32 }: AgentAvatarProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <img
        src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(seed)}`}
        alt={name}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          border: active
            ? '2px solid var(--brand)'
            : '1.5px solid var(--border)',
          opacity: active ? 1 : 0.45,
          background: 'var(--bg-elevated)',
        }}
      />
      <span
        style={{
          fontSize: 9,
          color: active ? 'var(--brand-light)' : 'var(--text-muted)',
          fontWeight: active ? 600 : 400,
          whiteSpace: 'nowrap',
          maxWidth: size + 8,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {name}
      </span>
    </div>
  );
}
