import { useState } from 'react';
import InlineForm from './InlineForm';

interface Projeto {
  id: string;
  nome: string;
  clienteId: string;
  squad: string;
  goLive: string;
  faseAtual: number;
  status: 'em-andamento' | 'concluido' | 'pausado' | 'cancelado';
}

const CLIENTES_NOMES: Record<string, string> = {
  c1: 'Recapadora Modelo Ltda.',
  c2: 'Borracharia Central S/A',
  c3: 'Pneus Norte Distribuidora',
  c4: 'AutoPneus Sudeste ME',
};

const MOCK_PROJETOS: Projeto[] = [
  { id: 'p1', nome: 'Implantação Recapadora Modelo', clienteId: 'c1', squad: 'implantacao-manager', goLive: '2026-07-15', faseAtual: 3, status: 'em-andamento' },
  { id: 'p2', nome: 'Implantação Borracharia Central', clienteId: 'c2', squad: 'implantacao-manager', goLive: '2026-08-30', faseAtual: 1, status: 'em-andamento' },
  { id: 'p3', nome: 'Revisão Pneus Norte', clienteId: 'c3', squad: 'implantacao-manager', goLive: '2026-06-01', faseAtual: 7, status: 'concluido' },
];

const SQUADS = ['implantacao-manager', 'devops-squad', 'design-squad'];

function statusBadge(status: Projeto['status']): { bg: string; color: string; label: string } {
  if (status === 'em-andamento') return { bg: 'rgba(99,102,241,0.15)', color: 'var(--brand-light)', label: 'Em andamento' };
  if (status === 'concluido') return { bg: 'rgba(34,197,94,0.15)', color: 'var(--success)', label: 'Concluído' };
  if (status === 'pausado') return { bg: 'rgba(234,179,8,0.15)', color: 'var(--warning)', label: 'Pausado' };
  return { bg: 'rgba(239,68,68,0.15)', color: 'var(--danger)', label: 'Cancelado' };
}

const EMPTY: Projeto = { id: '', nome: '', clienteId: 'c1', squad: 'implantacao-manager', goLive: '', faseAtual: 1, status: 'em-andamento' };

function inputStyle(): React.CSSProperties {
  return { background: 'var(--bg-page)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', fontSize: 12, color: 'var(--text-primary)', width: '100%', boxSizing: 'border-box' };
}
function labelStyle(): React.CSSProperties {
  return { fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3, display: 'block' };
}

export default function ProjetosList() {
  const [projetos, setProjetos] = useState<Projeto[]>(MOCK_PROJETOS);
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Projeto>(EMPTY);

  function openEdit(p: Projeto) { setDraft({ ...p }); setOpenId(p.id); }

  function openNew() {
    const newId = `p${Date.now()}`;
    const novo = { ...EMPTY, id: newId };
    setProjetos((prev) => [novo, ...prev]);
    setDraft(novo);
    setOpenId(newId);
  }

  function handleSave() {
    setProjetos((prev) => prev.map((p) => (p.id === draft.id ? draft : p)));
    setOpenId(null);
  }

  function handleClose() {
    setProjetos((prev) => prev.filter((p) => !(p.id === openId && p.nome === '')));
    setOpenId(null);
  }

  const set = (field: keyof Projeto) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setDraft((d) => ({ ...d, [field]: field === 'faseAtual' ? Number(e.target.value) : e.target.value }));

  return (
    <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>📁 Projetos</h2>
        <button onClick={openNew} style={{ background: 'var(--brand)', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
          + Novo Projeto
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {projetos.map((p) => {
          const badge = statusBadge(p.status);
          const isOpen = openId === p.id;
          const progresso = Math.round((p.faseAtual / 7) * 100);
          return (
            <div key={p.id}>
              <div
                onClick={() => isOpen ? handleClose() : openEdit(p)}
                style={{ background: 'var(--bg-card)', border: `1px solid ${isOpen ? 'var(--border-active)' : 'var(--border)'}`, borderRadius: 8, padding: '10px 14px', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{p.nome || 'Novo projeto'}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{CLIENTES_NOMES[p.clienteId] ?? p.clienteId} · Go-live: {p.goLive || '—'}</div>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 8, background: badge.bg, color: badge.color }}>{badge.label}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', opacity: 0.6 }}>{isOpen ? '▴' : '✏️'}</span>
                </div>
                <div style={{ height: 4, background: 'var(--bg-elevated)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ width: `${progresso}%`, height: '100%', background: 'var(--brand)', borderRadius: 2 }} />
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>Fase {p.faseAtual}/7 — {progresso}%</div>
              </div>

              <InlineForm isOpen={isOpen} onClose={handleClose} onSave={handleSave}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle()}>Nome do projeto</label>
                    <input style={inputStyle()} value={draft.nome} onChange={set('nome')} placeholder="Nome do projeto" />
                  </div>
                  <div>
                    <label style={labelStyle()}>Cliente</label>
                    <select style={inputStyle()} value={draft.clienteId} onChange={set('clienteId')}>
                      {Object.entries(CLIENTES_NOMES).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle()}>Squad</label>
                    <select style={inputStyle()} value={draft.squad} onChange={set('squad')}>
                      {SQUADS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle()}>Go-live date</label>
                    <input style={inputStyle()} type="date" value={draft.goLive} onChange={set('goLive')} />
                  </div>
                  <div>
                    <label style={labelStyle()}>Fase atual</label>
                    <select style={inputStyle()} value={draft.faseAtual} onChange={set('faseAtual')}>
                      {[1,2,3,4,5,6,7].map((n) => <option key={n} value={n}>Fase {n}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle()}>Status</label>
                    <select style={inputStyle()} value={draft.status} onChange={set('status')}>
                      <option value="em-andamento">Em andamento</option>
                      <option value="concluido">Concluído</option>
                      <option value="pausado">Pausado</option>
                      <option value="cancelado">Cancelado</option>
                    </select>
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
