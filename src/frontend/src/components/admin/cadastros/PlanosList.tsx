import { useState } from 'react';
import InlineForm from './InlineForm';

interface Plano {
  id: string;
  nome: string;
  descricao: string;
  squad: string;
  duracaoDias: number;
  fases: string[];
}

const MOCK_PLANOS: Plano[] = [
  {
    id: 'pl1',
    nome: 'Implantação Industrial Padrão',
    descricao: 'Pipeline completo para indústrias de recapagem com 7 fases',
    squad: 'implantacao-manager',
    duracaoDias: 90,
    fases: ['Diagnóstico', 'Financeiro', 'Operacional', 'Treinamento', 'Migração', 'Go-live', 'Pós-implantação'],
  },
  {
    id: 'pl2',
    nome: 'Implantação Express Varejo',
    descricao: 'Pipeline simplificado para varejistas com 5 fases',
    squad: 'implantacao-manager',
    duracaoDias: 45,
    fases: ['Diagnóstico', 'Configuração', 'Treinamento', 'Go-live', 'Pós-implantação'],
  },
];

const SQUADS = ['implantacao-manager', 'devops-squad', 'design-squad'];
const EMPTY: Plano = { id: '', nome: '', descricao: '', squad: 'implantacao-manager', duracaoDias: 60, fases: [] };

function inputStyle(): React.CSSProperties {
  return { background: 'var(--bg-page)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', fontSize: 12, color: 'var(--text-primary)', width: '100%', boxSizing: 'border-box' };
}
function labelStyle(): React.CSSProperties {
  return { fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3, display: 'block' };
}

export default function PlanosList() {
  const [planos, setPlanos] = useState<Plano[]>(MOCK_PLANOS);
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Plano>(EMPTY);
  const [fasesText, setFasesText] = useState('');

  function openEdit(p: Plano) {
    setDraft({ ...p });
    setFasesText(p.fases.join('\n'));
    setOpenId(p.id);
  }

  function openNew() {
    const newId = `pl${Date.now()}`;
    const novo = { ...EMPTY, id: newId };
    setPlanos((prev) => [novo, ...prev]);
    setDraft(novo);
    setFasesText('');
    setOpenId(newId);
  }

  function handleSave() {
    const fases = fasesText.split('\n').map((f) => f.trim()).filter(Boolean);
    const saved = { ...draft, fases };
    setPlanos((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
    setOpenId(null);
  }

  function handleClose() {
    setPlanos((prev) => prev.filter((p) => !(p.id === openId && p.nome === '')));
    setOpenId(null);
  }

  const set = (field: 'nome' | 'descricao' | 'squad') => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setDraft((d) => ({ ...d, [field]: e.target.value }));

  const setDias = (e: React.ChangeEvent<HTMLInputElement>) =>
    setDraft((d) => ({ ...d, duracaoDias: Number(e.target.value) }));

  return (
    <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>📋 Planos de Implantação</h2>
        <button onClick={openNew} style={{ background: 'var(--brand)', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
          + Novo Plano
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {planos.map((p) => {
          const isOpen = openId === p.id;
          return (
            <div key={p.id}>
              <div
                onClick={() => isOpen ? handleClose() : openEdit(p)}
                style={{ background: 'var(--bg-card)', border: `1px solid ${isOpen ? 'var(--border-active)' : 'var(--border)'}`, borderRadius: 8, padding: '10px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{p.nome || 'Novo plano'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{p.descricao || '—'}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.fases.length} fases · {p.duracaoDias}d</span>
                  <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 8, background: 'rgba(99,102,241,0.15)', color: 'var(--brand-light)' }}>{p.squad}</span>
                </div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', opacity: 0.6 }}>{isOpen ? '▴' : '✏️'}</span>
              </div>

              <InlineForm isOpen={isOpen} onClose={handleClose} onSave={handleSave}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle()}>Nome do plano</label>
                    <input style={inputStyle()} value={draft.nome} onChange={set('nome')} placeholder="Nome do plano" />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle()}>Descrição</label>
                    <textarea style={{ ...inputStyle(), resize: 'vertical', minHeight: 56 }} value={draft.descricao} onChange={set('descricao')} placeholder="Descrição do plano" />
                  </div>
                  <div>
                    <label style={labelStyle()}>Squad padrão</label>
                    <select style={inputStyle()} value={draft.squad} onChange={set('squad')}>
                      {SQUADS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle()}>Duração (dias)</label>
                    <input style={inputStyle()} type="number" min={1} value={draft.duracaoDias} onChange={setDias} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle()}>Fases (uma por linha)</label>
                    <textarea
                      style={{ ...inputStyle(), resize: 'vertical', minHeight: 90, fontFamily: 'monospace' }}
                      value={fasesText}
                      onChange={(e) => setFasesText(e.target.value)}
                      placeholder={'Diagnóstico\nFinanceiro\nOperacional'}
                    />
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
