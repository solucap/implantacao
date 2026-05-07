import { useState } from 'react';
import InlineForm from './InlineForm';

interface Cliente {
  id: string;
  nome: string;
  setor: string;
  cnpj: string;
  contato: string;
  email: string;
  status: 'ativo' | 'implantacao' | 'inativo';
}

const MOCK_CLIENTES: Cliente[] = [
  { id: 'c1', nome: 'Recapadora Modelo Ltda.', setor: 'Recapagem', cnpj: '12.345.678/0001-90', contato: 'Marcos Silva', email: 'marcos@recapadora.com.br', status: 'ativo' },
  { id: 'c2', nome: 'Borracharia Central S/A', setor: 'Varejo', cnpj: '98.765.432/0001-10', contato: 'Ana Paula', email: 'ana@borracharia.com.br', status: 'implantacao' },
  { id: 'c3', nome: 'Pneus Norte Distribuidora', setor: 'Distribuição', cnpj: '45.678.901/0001-23', contato: 'Roberto Lima', email: 'roberto@pneusnorte.com.br', status: 'ativo' },
  { id: 'c4', nome: 'AutoPneus Sudeste ME', setor: 'Varejo', cnpj: '67.890.123/0001-45', contato: 'Carla Mendes', email: 'carla@autopneus.com.br', status: 'inativo' },
];

const SETORES = ['Recapagem', 'Varejo', 'Distribuição', 'Indústria', 'Serviços', 'Outro'];

function statusColor(status: Cliente['status']): { bg: string; color: string; label: string } {
  if (status === 'ativo') return { bg: 'rgba(34,197,94,0.15)', color: 'var(--success)', label: 'Ativo' };
  if (status === 'implantacao') return { bg: 'rgba(234,179,8,0.15)', color: 'var(--warning)', label: 'Em implantação' };
  return { bg: 'rgba(100,116,139,0.15)', color: 'var(--text-muted)', label: 'Inativo' };
}

const EMPTY: Cliente = { id: '', nome: '', setor: 'Recapagem', cnpj: '', contato: '', email: '', status: 'ativo' };

function inputStyle(): React.CSSProperties {
  return {
    background: 'var(--bg-page)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '6px 10px',
    fontSize: 12,
    color: 'var(--text-primary)',
    width: '100%',
    boxSizing: 'border-box',
  };
}

function labelStyle(): React.CSSProperties {
  return { fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3, display: 'block' };
}

export default function ClientesList() {
  const [clientes, setClientes] = useState<Cliente[]>(MOCK_CLIENTES);
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Cliente>(EMPTY);

  function openEdit(c: Cliente) {
    setDraft({ ...c });
    setOpenId(c.id);
  }

  function openNew() {
    const newId = `c${Date.now()}`;
    const newCliente = { ...EMPTY, id: newId };
    setClientes((prev) => [newCliente, ...prev]);
    setDraft(newCliente);
    setOpenId(newId);
  }

  function handleSave() {
    setClientes((prev) => prev.map((c) => (c.id === draft.id ? draft : c)));
    setOpenId(null);
  }

  function handleClose() {
    setClientes((prev) => prev.filter((c) => !(c.id === openId && c.nome === '')));
    setOpenId(null);
  }

  const set = (field: keyof Cliente) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setDraft((d) => ({ ...d, [field]: e.target.value }));

  return (
    <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>🏢 Clientes</h2>
        <button
          onClick={openNew}
          style={{ background: 'var(--brand)', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
        >
          + Novo Cliente
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {clientes.map((c) => {
          const badge = statusColor(c.status);
          const isOpen = openId === c.id;
          return (
            <div key={c.id}>
              <div
                onClick={() => isOpen ? handleClose() : openEdit(c)}
                style={{
                  background: 'var(--bg-card)',
                  border: `1px solid ${isOpen ? 'var(--border-active)' : 'var(--border)'}`,
                  borderRadius: 8,
                  padding: '10px 14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{c.nome || 'Novo cliente'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{c.setor}</div>
                </div>
                <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 8, background: badge.bg, color: badge.color }}>
                  {badge.label}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', opacity: 0.6 }}>{isOpen ? '▴' : '✏️'}</span>
              </div>

              <InlineForm isOpen={isOpen} onClose={handleClose} onSave={handleSave}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label style={labelStyle()}>Nome da empresa</label>
                    <input style={inputStyle()} value={draft.nome} onChange={set('nome')} placeholder="Razão social" />
                  </div>
                  <div>
                    <label style={labelStyle()}>Setor</label>
                    <select style={inputStyle()} value={draft.setor} onChange={set('setor')}>
                      {SETORES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle()}>CNPJ</label>
                    <input style={inputStyle()} value={draft.cnpj} onChange={set('cnpj')} placeholder="00.000.000/0001-00" />
                  </div>
                  <div>
                    <label style={labelStyle()}>Status</label>
                    <select style={inputStyle()} value={draft.status} onChange={set('status')}>
                      <option value="ativo">Ativo</option>
                      <option value="implantacao">Em implantação</option>
                      <option value="inativo">Inativo</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle()}>Nome do contato</label>
                    <input style={inputStyle()} value={draft.contato} onChange={set('contato')} placeholder="Nome completo" />
                  </div>
                  <div>
                    <label style={labelStyle()}>Email</label>
                    <input style={inputStyle()} value={draft.email} onChange={set('email')} placeholder="email@empresa.com.br" />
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
