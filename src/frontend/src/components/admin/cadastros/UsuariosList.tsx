import { useState } from 'react';
import InlineForm from './InlineForm';
import AgentAvatar from '../../AgentAvatar';

interface Usuario {
  id: string;
  nome: string;
  email: string;
  role: 'admin' | 'consultor';
  clientesIds: string[];
}

const TODOS_CLIENTES = [
  { id: 'c1', nome: 'Recapadora Modelo Ltda.' },
  { id: 'c2', nome: 'Borracharia Central S/A' },
  { id: 'c3', nome: 'Pneus Norte Distribuidora' },
  { id: 'c4', nome: 'AutoPneus Sudeste ME' },
];

const MOCK_USUARIOS: Usuario[] = [
  { id: 'u1', nome: 'Josimar Costa', email: 'josimar@solucap.com.br', role: 'admin', clientesIds: ['c1','c2','c3','c4'] },
  { id: 'u2', nome: 'Fernanda Alves', email: 'fernanda@solucap.com.br', role: 'consultor', clientesIds: ['c1','c3'] },
  { id: 'u3', nome: 'Bruno Tavares', email: 'bruno@solucap.com.br', role: 'consultor', clientesIds: ['c2','c4'] },
];

const EMPTY: Usuario = { id: '', nome: '', email: '', role: 'consultor', clientesIds: [] };

function inputStyle(): React.CSSProperties {
  return { background: 'var(--bg-page)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', fontSize: 12, color: 'var(--text-primary)', width: '100%', boxSizing: 'border-box' };
}
function labelStyle(): React.CSSProperties {
  return { fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3, display: 'block' };
}

export default function UsuariosList() {
  const [usuarios, setUsuarios] = useState<Usuario[]>(MOCK_USUARIOS);
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Usuario>(EMPTY);

  function openEdit(u: Usuario) { setDraft({ ...u, clientesIds: [...u.clientesIds] }); setOpenId(u.id); }

  function openNew() {
    const newId = `u${Date.now()}`;
    const novo = { ...EMPTY, id: newId };
    setUsuarios((prev) => [novo, ...prev]);
    setDraft(novo);
    setOpenId(newId);
  }

  function handleSave() {
    setUsuarios((prev) => prev.map((u) => (u.id === draft.id ? draft : u)));
    setOpenId(null);
  }

  function handleClose() {
    setUsuarios((prev) => prev.filter((u) => !(u.id === openId && u.nome === '')));
    setOpenId(null);
  }

  function toggleCliente(clienteId: string) {
    setDraft((d) => ({
      ...d,
      clientesIds: d.clientesIds.includes(clienteId)
        ? d.clientesIds.filter((id) => id !== clienteId)
        : [...d.clientesIds, clienteId],
    }));
  }

  const set = (field: 'nome' | 'email' | 'role') => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setDraft((d) => ({ ...d, [field]: e.target.value }));

  return (
    <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>👤 Usuários</h2>
        <button onClick={openNew} style={{ background: 'var(--brand)', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
          + Novo Usuário
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {usuarios.map((u) => {
          const isOpen = openId === u.id;
          const isAdmin = u.role === 'admin';
          return (
            <div key={u.id}>
              <div
                onClick={() => isOpen ? handleClose() : openEdit(u)}
                style={{ background: 'var(--bg-card)', border: `1px solid ${isOpen ? 'var(--border-active)' : 'var(--border)'}`, borderRadius: 8, padding: '10px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}
              >
                <AgentAvatar seed={u.nome || 'novo'} name={u.nome} active={isAdmin} size={32} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{u.nome || 'Novo usuário'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{u.email || '—'}</div>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 8, background: isAdmin ? 'rgba(239,68,68,0.15)' : 'rgba(99,102,241,0.15)', color: isAdmin ? 'var(--danger)' : 'var(--brand-light)' }}>
                  {isAdmin ? 'Admin' : 'Consultor'}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', opacity: 0.6 }}>{isOpen ? '▴' : '✏️'}</span>
              </div>

              <InlineForm isOpen={isOpen} onClose={handleClose} onSave={handleSave}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label style={labelStyle()}>Nome</label>
                    <input style={inputStyle()} value={draft.nome} onChange={set('nome')} placeholder="Nome completo" />
                  </div>
                  <div>
                    <label style={labelStyle()}>Email</label>
                    <input style={inputStyle()} value={draft.email} onChange={set('email')} placeholder="email@solucap.com.br" />
                  </div>
                  <div>
                    <label style={labelStyle()}>Role</label>
                    <select style={inputStyle()} value={draft.role} onChange={set('role')}>
                      <option value="admin">Admin</option>
                      <option value="consultor">Consultor</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={labelStyle()}>Clientes com acesso</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {TODOS_CLIENTES.map((c) => (
                      <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
                        <input
                          type="checkbox"
                          checked={draft.clientesIds.includes(c.id)}
                          onChange={() => toggleCliente(c.id)}
                          style={{ accentColor: 'var(--brand)', width: 14, height: 14 }}
                        />
                        {c.nome}
                      </label>
                    ))}
                  </div>
                </div>
              </InlineForm>
            </div>
          );
        })}
      </div>
    </div>
  );
}
