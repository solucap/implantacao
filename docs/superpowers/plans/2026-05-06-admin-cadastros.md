# Admin Cadastros — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar 4 seções de cadastro (Clientes, Projetos, Usuários, Planos) à AdminPage com mock data, grupo expansível na sidebar e form inline.

**Architecture:** Cada seção é um componente isolado em `components/admin/cadastros/`. Um componente genérico `InlineForm` encapsula o expand/collapse. A `AdminSidebar` recebe um grupo "Cadastros" expansível com os 4 sub-itens. `AdminPage` monta as novas seções condicionalmente. Todos os dados são mock local em `useState`.

**Tech Stack:** React 18 + TypeScript + inline styles + CSS vars (`--bg-page`, `--bg-card`, `--brand`, etc.) — zero bibliotecas de UI externas.

---

## Estrutura de Arquivos

```
src/frontend/src/
  components/admin/
    AdminSidebar.tsx              ← modificar
    cadastros/
      InlineForm.tsx              ← criar (wrapper expand/collapse)
      ClientesList.tsx            ← criar
      ProjetosList.tsx            ← criar
      UsuariosList.tsx            ← criar
      PlanosList.tsx              ← criar
  pages/
    AdminPage.tsx                 ← modificar
```

---

### Task 1: Componente InlineForm (wrapper genérico)

**Files:**
- Create: `src/frontend/src/components/admin/cadastros/InlineForm.tsx`

- [ ] **Step 1: Criar InlineForm.tsx**

```tsx
import React from 'react';

interface InlineFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  children: React.ReactNode;
}

export default function InlineForm({ isOpen, onClose, onSave, children }: InlineFormProps) {
  if (!isOpen) return null;
  return (
    <div
      style={{
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border-active)',
        borderRadius: 8,
        padding: '14px 16px',
        marginTop: 4,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      {children}
      <div style={{ display: 'flex', gap: 8, paddingTop: 4, borderTop: '1px solid var(--border)' }}>
        <button
          onClick={onSave}
          style={{
            background: 'var(--brand)',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            padding: '6px 14px',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Salvar
        </button>
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            color: 'var(--text-muted)',
            border: '1px solid var(--border)',
            borderRadius: 6,
            padding: '6px 12px',
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verificar TypeScript**

```bash
cd src/frontend && npx tsc --noEmit
```
Expected: zero erros.

- [ ] **Step 3: Commit**

```bash
git -C c:\Projeto\solucap-plan add src/frontend/src/components/admin/cadastros/InlineForm.tsx
git -C c:\Projeto\solucap-plan commit -m "feat: add InlineForm generic expand/collapse wrapper"
```

---

### Task 2: AdminSidebar — grupo Cadastros expansível

**Files:**
- Modify: `src/frontend/src/components/admin/AdminSidebar.tsx`

- [ ] **Step 1: Substituir conteúdo de AdminSidebar.tsx pelo código abaixo**

```tsx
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

      {/* Separador */}
      <div style={{ height: 1, background: 'var(--border)', margin: '6px 4px' }} />

      {/* Grupo Cadastros */}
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
```

- [ ] **Step 2: Verificar TypeScript**

```bash
cd src/frontend && npx tsc --noEmit
```
Expected: zero erros.

- [ ] **Step 3: Verificar no browser**

Abrir http://localhost:5173/admin — o item "📂 Cadastros" deve aparecer na sidebar após "Config", clicar expande/colapsa os 4 sub-itens.

- [ ] **Step 4: Commit**

```bash
git -C c:\Projeto\solucap-plan add src/frontend/src/components/admin/AdminSidebar.tsx
git -C c:\Projeto\solucap-plan commit -m "feat: add Cadastros expandable group to AdminSidebar"
```

---

### Task 3: ClientesList

**Files:**
- Create: `src/frontend/src/components/admin/cadastros/ClientesList.tsx`

- [ ] **Step 1: Criar ClientesList.tsx**

```tsx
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
    // se era novo e não foi salvo, remove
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
```

- [ ] **Step 2: Verificar TypeScript**

```bash
cd src/frontend && npx tsc --noEmit
```
Expected: zero erros.

- [ ] **Step 3: Commit**

```bash
git -C c:\Projeto\solucap-plan add src/frontend/src/components/admin/cadastros/ClientesList.tsx
git -C c:\Projeto\solucap-plan commit -m "feat: add ClientesList with inline form"
```

---

### Task 4: ProjetosList

**Files:**
- Create: `src/frontend/src/components/admin/cadastros/ProjetosList.tsx`

- [ ] **Step 1: Criar ProjetosList.tsx**

```tsx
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
```

- [ ] **Step 2: TypeScript check**

```bash
cd src/frontend && npx tsc --noEmit
```
Expected: zero erros.

- [ ] **Step 3: Commit**

```bash
git -C c:\Projeto\solucap-plan add src/frontend/src/components/admin/cadastros/ProjetosList.tsx
git -C c:\Projeto\solucap-plan commit -m "feat: add ProjetosList with inline form"
```

---

### Task 5: UsuariosList

**Files:**
- Create: `src/frontend/src/components/admin/cadastros/UsuariosList.tsx`

- [ ] **Step 1: Criar UsuariosList.tsx**

```tsx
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
```

- [ ] **Step 2: TypeScript check**

```bash
cd src/frontend && npx tsc --noEmit
```
Expected: zero erros.

- [ ] **Step 3: Commit**

```bash
git -C c:\Projeto\solucap-plan add src/frontend/src/components/admin/cadastros/UsuariosList.tsx
git -C c:\Projeto\solucap-plan commit -m "feat: add UsuariosList with inline form"
```

---

### Task 6: PlanosList

**Files:**
- Create: `src/frontend/src/components/admin/cadastros/PlanosList.tsx`

- [ ] **Step 1: Criar PlanosList.tsx**

```tsx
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
```

- [ ] **Step 2: TypeScript check**

```bash
cd src/frontend && npx tsc --noEmit
```
Expected: zero erros.

- [ ] **Step 3: Commit**

```bash
git -C c:\Projeto\solucap-plan add src/frontend/src/components/admin/cadastros/PlanosList.tsx
git -C c:\Projeto\solucap-plan commit -m "feat: add PlanosList with inline form"
```

---

### Task 7: Conectar tudo em AdminPage

**Files:**
- Modify: `src/frontend/src/pages/AdminPage.tsx`

- [ ] **Step 1: Atualizar AdminPage.tsx**

Substituir o conteúdo do arquivo:

```tsx
import React, { useState } from 'react';
import AdminSidebar, { AdminSection } from '../components/admin/AdminSidebar';
import SquadList from '../components/admin/SquadList';
import SquadDetail from '../components/admin/SquadDetail';
import RulesList from '../components/admin/RulesList';
import ExecutionsList from '../components/admin/ExecutionsList';
import ConfigPanel from '../components/admin/ConfigPanel';
import ClientesList from '../components/admin/cadastros/ClientesList';
import ProjetosList from '../components/admin/cadastros/ProjetosList';
import UsuariosList from '../components/admin/cadastros/UsuariosList';
import PlanosList from '../components/admin/cadastros/PlanosList';
import { useSquads, Squad } from '../hooks/useSquads';
import { useRules } from '../hooks/useRules';
import { useExecutions } from '../hooks/useExecutions';
import { useConfig } from '../hooks/useConfig';

export default function AdminPage() {
  const [activeSection, setActiveSection] = useState<AdminSection>('squads');
  const [selectedSquad, setSelectedSquad] = useState<Squad | null>(null);
  const { squads, loading: loadingSquads, error: errorSquads } = useSquads();
  const { rules, loading: loadingRules, error: errorRules } = useRules();
  const { executions, loading: loadingExecutions, error: errorExecutions } = useExecutions();
  const { config, loading: loadingConfig, error: errorConfig } = useConfig();

  React.useEffect(() => {
    if (squads.length > 0 && !selectedSquad) setSelectedSquad(squads[0]);
  }, [squads]);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-page)' }}>
      <AdminSidebar activeSection={activeSection} onSelect={setActiveSection} />
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: 48, background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 10, flexShrink: 0 }}>
          <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--brand)' }}>⚡ SOLUCAP</span>
          <span style={{ color: 'var(--text-disabled)' }}>/</span>
          <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Admin</span>
          <span style={{ marginLeft: 'auto', background: 'rgba(239,68,68,0.15)', color: 'var(--danger)', fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 4, letterSpacing: '0.06em' }}>
            INTERNO
          </span>
        </div>

        <div style={{ flex: 1, overflow: 'auto' }}>
          {activeSection === 'squads' && (
            <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
              <SquadList squads={squads} selectedCode={selectedSquad?.code ?? null} onSelect={setSelectedSquad} loading={loadingSquads} error={errorSquads} />
              <SquadDetail squad={selectedSquad} />
            </div>
          )}
          {activeSection === 'rules' && <RulesList rules={rules} loading={loadingRules} error={errorRules} />}
          {activeSection === 'executions' && <ExecutionsList executions={executions} loading={loadingExecutions} error={errorExecutions} />}
          {activeSection === 'config' && <ConfigPanel config={config} loading={loadingConfig} error={errorConfig} />}
          {activeSection === 'clientes' && <ClientesList />}
          {activeSection === 'projetos' && <ProjetosList />}
          {activeSection === 'usuarios' && <UsuariosList />}
          {activeSection === 'planos' && <PlanosList />}
        </div>
      </main>
    </div>
  );
}
```

- [ ] **Step 2: TypeScript check final**

```bash
cd src/frontend && npx tsc --noEmit
```
Expected: zero erros.

- [ ] **Step 3: Verificar no browser**

Abrir http://localhost:5173/admin:
- Sidebar mostra "📂 Cadastros" expansível após Config
- Clicar expande/colapsa sub-itens
- Cada sub-seção renderiza a lista correta
- Clicar num card abre o form inline
- "Salvar" atualiza o card; "Cancelar" não altera
- "+ Novo" adiciona card expandido no topo

- [ ] **Step 4: Commit final**

```bash
git -C c:\Projeto\solucap-plan add src/frontend/src/pages/AdminPage.tsx
git -C c:\Projeto\solucap-plan commit -m "feat: wire Cadastros sections into AdminPage"
```
