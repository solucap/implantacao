# Frontend Revision Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Revisar completamente o frontend React do Solucap Plan — elevar visual das 3 telas existentes ao padrão dark premium e criar 2 novas telas (Relatório e Executar Pipeline), com sidebar global de ícones.

**Architecture:** Sidebar global fixa (52px) presente em todas as rotas exceto `/cliente/:id`. Tokens CSS atualizados para paleta indigo/roxo dark premium. Componentes reutilizáveis `PipelineBar` e `AgentAvatar` compartilhados entre telas. Duas novas páginas: `RelatorioPage` (split view com sumário navegável) e `ExecutarPage` (formulário + polling de status).

**Tech Stack:** React 18 + TypeScript + Vite 5 + CSS inline + CSS Variables + React Router 6 + fetch nativo. Backend NestJS porta 3002 (proxy Vite).

---

## Estrutura de Arquivos

### Criar
- `src/frontend/src/components/Sidebar.tsx` — sidebar global 52px com ícones e tooltip
- `src/frontend/src/components/PipelineBar.tsx` — barra horizontal de steps reutilizável
- `src/frontend/src/components/AgentAvatar.tsx` — avatar circular com dicebear + status
- `src/frontend/src/pages/RelatorioPage.tsx` — split view sumário + conteúdo
- `src/frontend/src/pages/ExecutarPage.tsx` — split config + live output
- `src/frontend/src/hooks/useExecution.ts` — polling de status de execução

### Modificar
- `src/frontend/src/tokens.css` — nova paleta indigo/roxo dark premium
- `src/frontend/src/App.tsx` — adicionar rotas `/relatorio/:id` e `/executar`, layout com Sidebar
- `src/frontend/src/components/StatusBadge.tsx` — cores da nova paleta + novos status
- `src/frontend/src/pages/ConsultorPage.tsx` — redesign completo (pipeline central)
- `src/frontend/src/components/ProjectDetail.tsx` — redesign (pipeline visual, avatares, botões)
- `src/frontend/src/pages/ClientePage.tsx` — redesign completo (relatório inline)
- `src/frontend/src/pages/AdminPage.tsx` — redesign (sidebar interna, seções)
- `src/frontend/vite.config.ts` — adicionar proxy para `/api/*`

---

## Task 1: Atualizar tokens CSS para paleta dark premium

**Files:**
- Modify: `src/frontend/src/tokens.css`

- [ ] **Step 1: Substituir tokens.css inteiro**

```css
:root {
  /* === SURFACES === */
  --bg-page:        #0f1117;
  --bg-card:        #1a1d27;
  --bg-elevated:    #22263a;
  --border:         #2e3352;
  --border-active:  #6366f1;

  /* === BRAND (indigo) === */
  --brand:          #6366f1;
  --brand-light:    #818cf8;
  --brand-text:     #a5b4fc;
  --brand-dim:      rgba(99,102,241,0.15);
  --brand-dim-border: rgba(99,102,241,0.3);

  /* === STATUS === */
  --success:        #22c55e;
  --success-dim:    rgba(34,197,94,0.15);
  --success-border: rgba(34,197,94,0.3);
  --warning:        #eab308;
  --warning-dim:    rgba(234,179,8,0.15);
  --warning-border: rgba(234,179,8,0.3);
  --danger:         #ef4444;
  --danger-dim:     rgba(239,68,68,0.15);
  --danger-border:  rgba(239,68,68,0.3);

  /* === TEXT === */
  --text-primary:   #e2e8f0;
  --text-secondary: #94a3b8;
  --text-muted:     #64748b;
  --text-disabled:  #334155;

  /* === LEGACY (mantidos para compatibilidade) === */
  --color-surface-page:    #0f1117;
  --color-surface-card:    #1a1d27;
  --color-surface-hover:   #22263a;
  --color-border:          #2e3352;
  --color-text-primary:    #e2e8f0;
  --color-text-secondary:  #94a3b8;
  --color-text-muted:      #64748b;
  --color-brand:           #6366f1;
  --color-brand-dim:       rgba(99,102,241,0.15);
  --color-status-running:  #818cf8;
  --color-status-approved: #22c55e;
  --color-status-blocked:  #ef4444;
  --color-status-idle:     #64748b;

  /* === SPACING === */
  --spacing-2: 8px;
  --spacing-4: 16px;
  --spacing-6: 24px;
  --spacing-8: 32px;

  /* === RADIUS === */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 14px;
  --radius-full: 9999px;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: var(--bg-page);
  color: var(--text-primary);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 14px;
  line-height: 1.5;
}

/* Scrollbar dark */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: var(--bg-card); }
::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--border-active); }
```

- [ ] **Step 2: Verificar no browser**

```bash
cd src/frontend && npm run dev
```

Abrir http://localhost:5173 — fundo deve ser `#0f1117` (preto azulado), não mais `#141414`.

- [ ] **Step 3: Commit**

```bash
git add src/frontend/src/tokens.css
git commit -m "style: update color tokens to dark premium indigo palette"
```

---

## Task 2: Criar componente Sidebar global

**Files:**
- Create: `src/frontend/src/components/Sidebar.tsx`

- [ ] **Step 1: Criar Sidebar.tsx**

```tsx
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
```

- [ ] **Step 2: Verificar TypeScript**

```bash
cd src/frontend && npx tsc --noEmit
```

Esperado: sem erros de tipo.

- [ ] **Step 3: Commit**

```bash
git add src/frontend/src/components/Sidebar.tsx
git commit -m "feat: add global icon sidebar component"
```

---

## Task 3: Criar componentes reutilizáveis PipelineBar e AgentAvatar

**Files:**
- Create: `src/frontend/src/components/PipelineBar.tsx`
- Create: `src/frontend/src/components/AgentAvatar.tsx`

- [ ] **Step 1: Criar PipelineBar.tsx**

```tsx
interface PipelineBarProps {
  steps: string[];
  currentStep: number; // índice 0-based do step ativo
  completedSteps: number[]; // índices dos steps concluídos
}

export default function PipelineBar({ steps, currentStep, completedSteps }: PipelineBarProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
      {steps.map((label, i) => {
        const isDone = completedSteps.includes(i);
        const isActive = i === currentStep;
        const isPending = !isDone && !isActive;

        const circleColor = isDone ? 'var(--success)' : isActive ? 'var(--brand)' : 'var(--border)';
        const circleBg = isDone ? 'var(--success-dim)' : isActive ? 'var(--brand-dim)' : 'var(--bg-elevated)';
        const lineColor = isDone ? 'var(--success)' : 'var(--border)';
        const textColor = isDone ? 'var(--success)' : isActive ? 'var(--brand-light)' : 'var(--text-disabled)';

        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: circleBg,
                  border: `1.5px solid ${circleColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  color: isDone ? 'var(--success)' : isActive ? 'var(--brand-light)' : 'var(--text-disabled)',
                  boxShadow: isActive ? `0 0 8px rgba(99,102,241,0.4)` : 'none',
                  flexShrink: 0,
                }}
              >
                {isDone ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: 9, color: textColor, whiteSpace: 'nowrap', fontWeight: isActive ? 600 : 400 }}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                style={{
                  flex: 1,
                  height: 1.5,
                  background: lineColor,
                  marginBottom: 14, // alinha com centro dos círculos
                  marginLeft: 4,
                  marginRight: 4,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: Criar AgentAvatar.tsx**

```tsx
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
```

- [ ] **Step 3: Verificar TypeScript**

```bash
cd src/frontend && npx tsc --noEmit
```

Esperado: sem erros.

- [ ] **Step 4: Commit**

```bash
git add src/frontend/src/components/PipelineBar.tsx src/frontend/src/components/AgentAvatar.tsx
git commit -m "feat: add PipelineBar and AgentAvatar reusable components"
```

---

## Task 4: Atualizar App.tsx com Sidebar global e novas rotas

**Files:**
- Modify: `src/frontend/src/App.tsx`
- Modify: `src/frontend/vite.config.ts`

- [ ] **Step 1: Criar páginas stub para novas rotas**

Crie `src/frontend/src/pages/RelatorioPage.tsx`:
```tsx
export default function RelatorioPage() {
  return <div style={{ color: 'var(--text-primary)', padding: 32 }}>Relatório — em construção</div>;
}
```

Crie `src/frontend/src/pages/ExecutarPage.tsx`:
```tsx
export default function ExecutarPage() {
  return <div style={{ color: 'var(--text-primary)', padding: 32 }}>Executar Pipeline — em construção</div>;
}
```

- [ ] **Step 2: Substituir App.tsx com layout de Sidebar**

```tsx
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ConsultorPage from './pages/ConsultorPage';
import ClientePage from './pages/ClientePage';
import AdminPage from './pages/AdminPage';
import RelatorioPage from './pages/RelatorioPage';
import ExecutarPage from './pages/ExecutarPage';

function AppLayout() {
  const location = useLocation();
  // ClientePage é isolada — sem sidebar
  const hideSidebar = location.pathname.startsWith('/cliente/');

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {!hideSidebar && <Sidebar />}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/" element={<Navigate to="/consultor" replace />} />
          <Route path="/consultor" element={<ConsultorPage />} />
          <Route path="/cliente/:projectId" element={<ClientePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/relatorio/:id" element={<RelatorioPage />} />
          <Route path="/relatorio" element={<RelatorioPage />} />
          <Route path="/executar" element={<ExecutarPage />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
```

- [ ] **Step 3: Adicionar proxy /api/* no vite.config.ts**

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/implantation': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
      '/api': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
      '^/admin/(squads|rules|executions|config)': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
```

- [ ] **Step 4: Verificar no browser**

```bash
cd src/frontend && npm run dev
```

- Abrir http://localhost:5173 — sidebar de ícones deve aparecer à esquerda
- Navegar para `/consultor`, `/admin`, `/executar` — sidebar presente em todas
- Navegar para `/cliente/teste` — sidebar ausente

- [ ] **Step 5: Commit**

```bash
git add src/frontend/src/App.tsx src/frontend/src/pages/RelatorioPage.tsx src/frontend/src/pages/ExecutarPage.tsx src/frontend/vite.config.ts
git commit -m "feat: add global sidebar layout and new page routes"
```

---

## Task 5: Redesenhar ConsultorPage — pipeline central

**Files:**
- Modify: `src/frontend/src/pages/ConsultorPage.tsx`
- Modify: `src/frontend/src/components/ProjectDetail.tsx`

- [ ] **Step 1: Redesenhar ConsultorPage.tsx**

```tsx
import { useState } from 'react';
import { useProjects } from '../hooks/useProjects';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import PipelineBar from '../components/PipelineBar';
import AgentAvatar from '../components/AgentAvatar';
import ProjectDetail from '../components/ProjectDetail';

const PIPELINE_STEPS = ['Planej.', 'Kickoff', 'Config.', 'Treino', 'Validação', 'Go-live'];
const AGENT_SEEDS = ['Rodrigo', 'Marcos', 'Fernanda', 'Priscila', 'Bruno'];

export default function ConsultorPage() {
  const { projects, loading, error, refetch } = useProjects();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const navigate = useNavigate();

  const selectedProject = projects.find((p) => p.projectId === selectedId) ?? null;

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-page)' }}>
      {/* Lista de projetos */}
      <div
        style={{
          width: 280,
          flexShrink: 0,
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '16px 16px 12px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Projetos
          </span>
          <button
            style={{
              background: 'var(--brand-dim)',
              border: '1px solid var(--brand-dim-border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--brand-text)',
              fontSize: 11,
              fontWeight: 600,
              padding: '3px 8px',
              cursor: 'pointer',
            }}
          >
            + Novo
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
          {loading && (
            <p style={{ color: 'var(--text-muted)', fontSize: 12, padding: 12, textAlign: 'center' }}>
              Carregando...
            </p>
          )}
          {error && (
            <p style={{ color: 'var(--danger)', fontSize: 12, padding: 12 }}>Erro: {error}</p>
          )}
          {projects.map((p) => (
            <button
              key={p.projectId}
              onClick={() => setSelectedId(p.projectId)}
              style={{
                width: '100%',
                textAlign: 'left',
                background: selectedId === p.projectId ? 'var(--brand-dim)' : 'transparent',
                border: selectedId === p.projectId ? '1px solid var(--brand-dim-border)' : '1px solid transparent',
                borderRadius: 'var(--radius-md)',
                padding: '10px 12px',
                cursor: 'pointer',
                marginBottom: 2,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  🏢 {p.clientName}
                </span>
                <StatusBadge status={p.status} size="xs" />
              </div>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                {p.lastRunAt ? new Date(p.lastRunAt).toLocaleDateString('pt-BR') : '—'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Detalhe do projeto */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {selectedProject ? (
          <ProjectDetail project={selectedProject} onRefresh={refetch} />
        ) : (
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: 12,
              color: 'var(--text-disabled)',
            }}
          >
            <span style={{ fontSize: 40 }}>📋</span>
            <p style={{ fontSize: 13 }}>Selecione um projeto para ver os detalhes</p>
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Redesenhar ProjectDetail.tsx com pipeline visual e avatares**

```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Project } from '../hooks/useProjects';
import { useHistory } from '../hooks/useHistory';
import { usePipeline } from '../hooks/usePipeline';
import StatusBadge from './StatusBadge';
import PipelineBar from './PipelineBar';
import AgentAvatar from './AgentAvatar';

interface ProjectDetailProps {
  project: Project;
  onRefresh: () => void;
}

const PIPELINE_STEPS = ['Planej.', 'Kickoff', 'Config.', 'Treino', 'Validação', 'Teste', 'Go-live'];
const AGENTS = ['Rodrigo', 'Marcos', 'Fernanda', 'Priscila', 'Bruno'];

export default function ProjectDetail({ project, onRefresh }: ProjectDetailProps) {
  const { history, loading: histLoading, refetch: refetchHistory } = useHistory(project.projectId);
  const { run, loading: runLoading } = usePipeline();
  const navigate = useNavigate();

  const blockedCount = history.filter((h) => h.status === 'blocked').length;
  const activeAgentIndex = 2; // em produção: derivar do status real

  const handleNewRun = async () => {
    await run({ projectId: project.projectId, input: { cliente: project.clientName } });
    onRefresh();
    void refetchHistory();
  };

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
          borderRadius: 'var(--radius-lg)',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 10, color: 'var(--brand-text)', marginBottom: 3, letterSpacing: '0.06em' }}>
            ⚡ Implantação Manager · Solucap Sistemas
          </p>
          <h1 style={{ fontSize: 18, fontWeight: 700, color: '#fff' }}>{project.clientName}</h1>
        </div>
        <StatusBadge status={project.status} />
      </div>

      {/* Agentes */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '14px 16px',
        }}
      >
        <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
          Time de Agentes
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          {AGENTS.map((name, i) => (
            <AgentAvatar key={name} seed={name} name={name} active={i === activeAgentIndex} />
          ))}
        </div>
      </div>

      {/* Pipeline */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '14px 20px',
        }}
      >
        <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
          Pipeline
        </p>
        <PipelineBar
          steps={PIPELINE_STEPS}
          currentStep={2}
          completedSteps={[0, 1]}
        />
      </div>

      {/* Info cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '10px 12px', display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ color: 'var(--warning)' }}>⚠</span>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{blockedCount} riscos monitorados</span>
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '10px 12px', display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ color: 'var(--success)' }}>✓</span>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{history.length} execuções</span>
        </div>
      </div>

      {/* Próximas ações */}
      {project.nextSteps.length > 0 && (
        <div>
          <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
            Próximas Ações
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {project.nextSteps.map((step, i) => (
              <li
                key={i}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 12px',
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                }}
              >
                • {step}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Botões */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={handleNewRun}
          disabled={runLoading}
          style={{
            padding: '9px 16px',
            background: 'var(--brand)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            color: '#fff',
            fontWeight: 600,
            fontSize: 13,
            cursor: runLoading ? 'not-allowed' : 'pointer',
            opacity: runLoading ? 0.6 : 1,
          }}
        >
          {runLoading ? '⏳ Executando...' : '▶ Nova Execução'}
        </button>
        <button
          onClick={() => navigate(`/executar`)}
          style={{
            padding: '9px 16px',
            background: 'transparent',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-secondary)',
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          🚀 Executar Pipeline
        </button>
        <a
          href={`/cliente/${project.projectId}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            padding: '9px 16px',
            background: 'transparent',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-secondary)',
            fontSize: 13,
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          👤 Ver como cliente
        </a>
      </div>

      {/* Histórico */}
      <div>
        <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
          Histórico
        </p>
        {histLoading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>Carregando...</p>
        ) : history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>Nenhuma execução registrada.</p>
        ) : (
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {history.slice(0, 5).map((entry, i) => (
              <li
                key={entry.executionId}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <span style={{ color: 'var(--text-disabled)', fontSize: 11, width: 18, textAlign: 'right' }}>{i + 1}</span>
                <StatusBadge status={entry.status} size="xs" />
                <span style={{ color: 'var(--text-secondary)', fontSize: 11, flex: 1 }}>
                  {new Date(entry.started_at).toLocaleString('pt-BR')}
                </span>
                <span style={{ color: 'var(--text-disabled)', fontSize: 10, fontFamily: 'monospace' }}>
                  #{entry.executionId.slice(0, 8)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Atualizar StatusBadge para suportar prop `size`**

```tsx
type Status = 'running' | 'approved' | 'blocked' | 'idle' | 'on-track' | 'at-risk' | 'delayed' | string;

interface StatusBadgeProps {
  status: Status;
  businessLanguage?: boolean;
  size?: 'xs' | 'sm' | 'md';
}

const LABELS: Record<string, string> = {
  running: 'Em andamento',
  approved: 'Concluído',
  blocked: 'Atenção',
  idle: 'Aguardando',
  'on-track': 'No prazo',
  'at-risk': 'Em risco',
  delayed: 'Atrasado',
};

const COLORS: Record<string, string> = {
  running: 'var(--brand-light)',
  approved: 'var(--success)',
  blocked: 'var(--danger)',
  idle: 'var(--text-muted)',
  'on-track': 'var(--success)',
  'at-risk': 'var(--warning)',
  delayed: 'var(--danger)',
};

export default function StatusBadge({ status, businessLanguage = false, size = 'sm' }: StatusBadgeProps) {
  const color = COLORS[status] ?? 'var(--text-muted)';
  const label = LABELS[status] ?? status;
  const fontSize = size === 'xs' ? 10 : size === 'sm' ? 11 : 12;
  const padding = size === 'xs' ? '1px 6px' : '2px 8px';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding,
        borderRadius: 'var(--radius-full)',
        fontSize,
        fontWeight: 600,
        color,
        background: `${color}22`,
        border: `1px solid ${color}44`,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: color, flexShrink: 0 }} />
      {businessLanguage ? label : (LABELS[status] ?? status)}
    </span>
  );
}
```

- [ ] **Step 4: Verificar no browser**

```bash
cd src/frontend && npm run dev
```

Abrir http://localhost:5173/consultor — lista de projetos à esquerda, header gradiente roxo, pipeline visual, avatares de agentes.

- [ ] **Step 5: Commit**

```bash
git add src/frontend/src/pages/ConsultorPage.tsx src/frontend/src/components/ProjectDetail.tsx src/frontend/src/components/StatusBadge.tsx
git commit -m "feat: redesign ConsultorPage with pipeline visual and agent avatars"
```

---

## Task 6: Redesenhar ClientePage — relatório completo inline

**Files:**
- Modify: `src/frontend/src/pages/ClientePage.tsx`

- [ ] **Step 1: Substituir ClientePage.tsx**

```tsx
import { useParams } from 'react-router-dom';
import { useHistory } from '../hooks/useHistory';
import StatusBadge from '../components/StatusBadge';
import PipelineBar from '../components/PipelineBar';
import AgentAvatar from '../components/AgentAvatar';

const PIPELINE_STEPS = ['Planej.', 'Kickoff', 'Config.', 'Treino', 'Validação', 'Teste', 'Go-live'];
const AGENTS = [
  { seed: 'Rodrigo', name: 'Rodrigo', role: 'Diagnóstico' },
  { seed: 'Marcos', name: 'Marcos', role: 'Técnico' },
  { seed: 'Fernanda', name: 'Fernanda', role: 'Financeiro' },
  { seed: 'Priscila', name: 'Priscila', role: 'Treinamento' },
  { seed: 'Bruno', name: 'Bruno', role: 'Go-live' },
];

const MOCK_RISKS = [
  { title: 'Integração fiscal pendente', severity: 'warning' as const, agent: 'Fernanda' },
  { title: 'Treinamento financeiro atrasado', severity: 'danger' as const, agent: 'Rodrigo' },
];

export default function ClientePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { history, loading, error } = useHistory(projectId);

  const latest = history[0] ?? null;
  const clientName = latest ? `Projeto ${projectId}` : `Projeto ${projectId}`;
  const nextSteps = latest?.nextSteps ?? [
    'Disponibilizar planilha de clientes',
    'Confirmar agenda de treinamento',
    'Validar configuração do módulo financeiro',
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      {/* Header premium */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
          padding: '20px 32px',
          borderBottom: '1px solid rgba(99,102,241,0.3)',
        }}
      >
        <p style={{ fontSize: 10, color: 'var(--brand-text)', marginBottom: 4, letterSpacing: '0.06em' }}>
          ⚡ Implantação Manager · Solucap Sistemas
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', flex: 1 }}>{clientName}</h1>
          <StatusBadge status={latest?.status ?? 'idle'} businessLanguage />
        </div>
      </div>

      {/* Conteúdo */}
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 24px 48px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {loading && <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>Carregando...</p>}
        {error && (
          <div style={{ background: 'var(--danger-dim)', border: '1px solid var(--danger-border)', borderRadius: 'var(--radius-lg)', padding: 16, color: 'var(--danger)' }}>
            Não foi possível carregar os dados.
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Pipeline */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>
                Pipeline de Implantação
              </p>
              <PipelineBar steps={PIPELINE_STEPS} currentStep={2} completedSteps={[0, 1]} />
            </div>

            {/* Time */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                Time de Agentes
              </p>
              <div style={{ display: 'flex', gap: 16 }}>
                {AGENTS.map((a, i) => (
                  <AgentAvatar key={a.seed} seed={a.seed} name={a.name} active={i === 2} size={36} />
                ))}
              </div>
            </div>

            {/* Riscos */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                ⚠ Riscos Identificados
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {MOCK_RISKS.map((r, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'var(--bg-elevated)',
                      border: `1px solid var(--${r.severity === 'danger' ? 'danger' : 'warning'}-border)`,
                      borderRadius: 'var(--radius-md)',
                      padding: '9px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span style={{ color: r.severity === 'danger' ? 'var(--danger)' : 'var(--warning)', fontSize: 13 }}>
                      {r.severity === 'danger' ? '🔴' : '🟡'}
                    </span>
                    <span style={{ flex: 1, fontSize: 12, color: 'var(--text-primary)' }}>{r.title}</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>por {r.agent}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Próximas ações */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--brand-dim-border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                📋 Suas Próximas Ações
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {nextSteps.map((step, i) => (
                  <li key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', paddingLeft: 4 }}>
                    • {step}
                  </li>
                ))}
              </ul>
            </div>

            {/* Contato */}
            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                padding: '14px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <img
                src="https://api.dicebear.com/9.x/adventurer/svg?seed=Josimar"
                alt="Josimar"
                style={{ width: 36, height: 36, borderRadius: '50%', border: '1.5px solid var(--border)' }}
              />
              <div>
                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Josimar · Consultor Solucap</p>
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>solucap@solucap.com.br</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verificar no browser**

```bash
cd src/frontend && npm run dev
```

Abrir http://localhost:5173/cliente/teste — sem sidebar, header gradiente roxo, pipeline, agentes, riscos, próximas ações, contato do consultor.

- [ ] **Step 3: Commit**

```bash
git add src/frontend/src/pages/ClientePage.tsx
git commit -m "feat: redesign ClientePage with full inline report layout"
```

---

## Task 7: Redesenhar AdminPage — sidebar interna com seções

**Files:**
- Modify: `src/frontend/src/pages/AdminPage.tsx`
- Modify: `src/frontend/src/components/admin/AdminSidebar.tsx`

- [ ] **Step 1: Ler AdminSidebar atual**

```bash
cat src/frontend/src/components/admin/AdminSidebar.tsx
```

- [ ] **Step 2: Redesenhar AdminSidebar.tsx**

```tsx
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
```

- [ ] **Step 3: Redesenhar AdminPage.tsx**

```tsx
import React, { useState } from 'react';
import AdminSidebar, { AdminSection } from '../components/admin/AdminSidebar';
import SquadList from '../components/admin/SquadList';
import SquadDetail from '../components/admin/SquadDetail';
import RulesList from '../components/admin/RulesList';
import ExecutionsList from '../components/admin/ExecutionsList';
import ConfigPanel from '../components/admin/ConfigPanel';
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
        {/* Header */}
        <div
          style={{
            height: 48,
            background: 'var(--bg-card)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
            gap: 10,
            flexShrink: 0,
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--brand)' }}>⚡ SOLUCAP</span>
          <span style={{ color: 'var(--text-disabled)' }}>/</span>
          <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Admin</span>
          <span
            style={{
              marginLeft: 'auto',
              background: 'rgba(239,68,68,0.15)',
              color: 'var(--danger)',
              fontSize: 9,
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: 4,
              letterSpacing: '0.06em',
            }}
          >
            INTERNO
          </span>
        </div>

        {/* Conteúdo da seção */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
          {activeSection === 'squads' && (
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
              <SquadList
                squads={squads}
                selectedCode={selectedSquad?.code ?? null}
                onSelect={setSelectedSquad}
                loading={loadingSquads}
                error={errorSquads}
              />
              <SquadDetail squad={selectedSquad} />
            </div>
          )}
          {activeSection === 'rules' && (
            <RulesList rules={rules} loading={loadingRules} error={errorRules} />
          )}
          {activeSection === 'executions' && (
            <ExecutionsList executions={executions} loading={loadingExecutions} error={errorExecutions} />
          )}
          {activeSection === 'config' && (
            <ConfigPanel config={config} loading={loadingConfig} error={errorConfig} />
          )}
        </div>
      </main>
    </div>
  );
}
```

- [ ] **Step 4: Verificar no browser**

```bash
cd src/frontend && npm run dev
```

Abrir http://localhost:5173/admin — sidebar interna com Squads/Regras/Execuções/Config, header com badge INTERNO, seção ativa destacada.

- [ ] **Step 5: Verificar TypeScript**

```bash
cd src/frontend && npx tsc --noEmit
```

Esperado: sem erros.

- [ ] **Step 6: Commit**

```bash
git add src/frontend/src/pages/AdminPage.tsx src/frontend/src/components/admin/AdminSidebar.tsx
git commit -m "feat: redesign AdminPage with internal sidebar sections"
```

---

## Task 8: Implementar RelatorioPage — split view com sumário

**Files:**
- Modify: `src/frontend/src/pages/RelatorioPage.tsx`

- [ ] **Step 1: Substituir RelatorioPage.tsx**

```tsx
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import PipelineBar from '../components/PipelineBar';
import AgentAvatar from '../components/AgentAvatar';
import StatusBadge from '../components/StatusBadge';

type Section = 'overview' | 'agents' | 'risks' | 'actions' | 'docs';

const SECTIONS: { key: Section; icon: string; label: string }[] = [
  { key: 'overview', icon: '📊', label: 'Visão Geral' },
  { key: 'agents', icon: '🤖', label: 'Time de Agentes' },
  { key: 'risks', icon: '⚠', label: 'Riscos' },
  { key: 'actions', icon: '📋', label: 'Próximas Ações' },
  { key: 'docs', icon: '📄', label: 'Documentos' },
];

const PIPELINE_STEPS = ['Planej.', 'Kickoff', 'Config.', 'Treino', 'Validação', 'Teste', 'Go-live'];

const AGENTS = [
  { seed: 'Rodrigo', name: 'Rodrigo', role: 'Diagnóstico', output: 'Risco alto identificado — financeiro' },
  { seed: 'Marcos', name: 'Marcos', role: 'Técnico', output: 'Configuração de módulo 60% completa' },
  { seed: 'Fernanda', name: 'Fernanda', role: 'Financeiro', output: 'Plano de contas pendente de validação' },
];

const RISKS = [
  { title: 'Integração fiscal não configurada', severity: 'warning', agent: 'Fernanda', mitigation: 'Agendar sessão de configuração NF-e' },
  { title: 'Treinamento financeiro não iniciado', severity: 'danger', agent: 'Rodrigo', mitigation: 'Definir data com equipe do cliente' },
];

const NEXT_ACTIONS = [
  { text: 'Realizar treinamento financeiro', owner: 'cliente' },
  { text: 'Organizar plano de contas', owner: 'cliente' },
  { text: 'Agendar sessão de configuração NF-e', owner: 'solucap' },
  { text: 'Implantar rotina de fechamento mensal', owner: 'cliente' },
];

const DOCS = [
  { name: 'Diagnóstico inicial', type: 'PDF', date: '05/05/2026' },
  { name: 'Relatório de implantação v1', type: 'HTML', date: '05/05/2026' },
  { name: 'Plano de ação', type: 'PDF', date: '04/05/2026' },
];

function OverviewSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {[
          { label: 'Progresso', value: '43%', color: 'var(--brand)' },
          { label: 'Fases concluídas', value: '2/7', color: 'var(--success)' },
          { label: 'Riscos', value: '2', color: 'var(--warning)' },
        ].map((s) => (
          <div key={s.label} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '12px 14px' }}>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</p>
            <p style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
        <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Pipeline</p>
        <PipelineBar steps={PIPELINE_STEPS} currentStep={2} completedSteps={[0, 1]} />
      </div>
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--success-border)', borderRadius: 'var(--radius-md)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Go-live previsto</p>
          <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>30/06/2026</p>
        </div>
        <StatusBadge status="on-track" businessLanguage />
      </div>
    </div>
  );
}

function AgentsSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {AGENTS.map((a, i) => (
        <div
          key={a.seed}
          style={{
            background: 'var(--bg-elevated)',
            border: `1px solid ${i === 2 ? 'var(--brand-dim-border)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-lg)',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <AgentAvatar seed={a.seed} name={a.name} active={i === 2} size={36} />
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{a.name} · {a.role}</p>
            <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{a.output}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function RisksSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {RISKS.map((r, i) => (
        <div
          key={i}
          style={{
            background: 'var(--bg-elevated)',
            border: `1px solid var(--${r.severity}-border)`,
            borderRadius: 'var(--radius-lg)',
            padding: '14px 16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 14 }}>{r.severity === 'danger' ? '🔴' : '🟡'}</span>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{r.title}</p>
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Identificado por: {r.agent}</p>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)' }}>→ {r.mitigation}</p>
        </div>
      ))}
    </div>
  );
}

function ActionsSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {NEXT_ACTIONS.map((a, i) => (
        <div
          key={i}
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ fontSize: 13, color: 'var(--brand-light)', fontWeight: 700, width: 20, textAlign: 'right', flexShrink: 0 }}>{i + 1}</span>
          <p style={{ flex: 1, fontSize: 12, color: 'var(--text-primary)' }}>{a.text}</p>
          <span
            style={{
              fontSize: 10,
              padding: '2px 6px',
              borderRadius: 4,
              background: a.owner === 'cliente' ? 'var(--brand-dim)' : 'var(--success-dim)',
              color: a.owner === 'cliente' ? 'var(--brand-text)' : 'var(--success)',
              fontWeight: 600,
            }}
          >
            {a.owner === 'cliente' ? 'cliente' : 'solucap'}
          </span>
        </div>
      ))}
    </div>
  );
}

function DocsSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {DOCS.map((d, i) => (
        <div
          key={i}
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ fontSize: 16 }}>📄</span>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{d.name}</p>
            <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>{d.type} · {d.date}</p>
          </div>
          <button
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)',
              fontSize: 10,
              padding: '3px 8px',
              cursor: 'pointer',
            }}
          >
            ⬇ Baixar
          </button>
        </div>
      ))}
    </div>
  );
}

export default function RelatorioPage() {
  const { id } = useParams<{ id?: string }>();
  const [activeSection, setActiveSection] = useState<Section>('overview');

  const sectionContent: Record<Section, JSX.Element> = {
    overview: <OverviewSection />,
    agents: <AgentsSection />,
    risks: <RisksSection />,
    actions: <ActionsSection />,
    docs: <DocsSection />,
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-page)' }}>
      {/* Sumário */}
      <div
        style={{
          width: 180,
          flexShrink: 0,
          background: 'var(--bg-card)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          padding: '14px 8px',
          gap: 2,
        }}
      >
        <p style={{ fontSize: 9, color: 'var(--text-disabled)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 6px', marginBottom: 6 }}>
          Relatório {id ? `#${id.slice(0, 6)}` : ''}
        </p>
        {SECTIONS.map((s) => {
          const isActive = activeSection === s.key;
          return (
            <button
              key={s.key}
              onClick={() => setActiveSection(s.key)}
              style={{
                width: '100%',
                textAlign: 'left',
                background: isActive ? 'var(--brand-dim)' : 'transparent',
                border: isActive ? '1px solid var(--brand-dim-border)' : '1px solid transparent',
                borderLeft: isActive ? '3px solid var(--brand)' : '3px solid transparent',
                borderRadius: 'var(--radius-md)',
                padding: '7px 10px',
                cursor: 'pointer',
                color: isActive ? 'var(--brand-text)' : 'var(--text-muted)',
                fontSize: 12,
                fontWeight: isActive ? 600 : 400,
                display: 'flex',
                alignItems: 'center',
                gap: 7,
              }}
            >
              <span>{s.icon}</span>
              {s.label}
            </button>
          );
        })}

        {/* Ações */}
        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 5 }}>
          <button style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: 10, padding: '5px', cursor: 'pointer', textAlign: 'center' }}>
            ⬇ Baixar PDF
          </button>
          <button style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: 10, padding: '5px', cursor: 'pointer', textAlign: 'center' }}>
            🔗 Compartilhar
          </button>
        </div>
      </div>

      {/* Conteúdo */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
          {SECTIONS.find((s) => s.key === activeSection)?.icon}{' '}
          {SECTIONS.find((s) => s.key === activeSection)?.label}
        </h2>
        {sectionContent[activeSection]}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verificar no browser**

```bash
cd src/frontend && npm run dev
```

Abrir http://localhost:5173/relatorio — sumário à esquerda, seção ativa com borda esquerda roxa, conteúdo à direita.

- [ ] **Step 3: Commit**

```bash
git add src/frontend/src/pages/RelatorioPage.tsx
git commit -m "feat: implement RelatorioPage with split view and navigable sections"
```

---

## Task 9: Implementar ExecutarPage — split config + live output

**Files:**
- Create: `src/frontend/src/hooks/useExecution.ts`
- Modify: `src/frontend/src/pages/ExecutarPage.tsx`

- [ ] **Step 1: Criar hook useExecution.ts para polling**

```ts
import { useCallback, useEffect, useRef, useState } from 'react';

export interface ExecutionStep {
  agentId: string;
  status: 'pending' | 'running' | 'done' | 'blocked';
  output?: string;
  durationMs?: number;
}

export interface ExecutionStatus {
  executionId: string;
  status: 'running' | 'approved' | 'blocked' | 'failed';
  steps: ExecutionStep[];
  nextSteps?: string[];
}

export function useExecution() {
  const [executionId, setExecutionId] = useState<string | null>(null);
  const [status, setStatus] = useState<ExecutionStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const poll = useCallback(async (id: string) => {
    try {
      const res = await window.fetch(`/api/executions/${id}/status`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: ExecutionStatus = await res.json();
      setStatus(data);
      if (data.status !== 'running') stopPolling();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao verificar status');
      stopPolling();
    }
  }, [stopPolling]);

  const run = useCallback(async (clientName: string, squad: string, problem: string) => {
    setLoading(true);
    setError(null);
    setStatus(null);
    try {
      const res = await window.fetch('/implantation/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: { cliente: clientName, squad, problema: problem } }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const id = data.executionId ?? data.id ?? String(Date.now());
      setExecutionId(id);
      // Start polling
      intervalRef.current = setInterval(() => void poll(id), 2000);
      void poll(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao executar');
    } finally {
      setLoading(false);
    }
  }, [poll]);

  useEffect(() => () => stopPolling(), [stopPolling]);

  return { run, executionId, status, loading, error };
}
```

- [ ] **Step 2: Implementar ExecutarPage.tsx**

```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useExecution, ExecutionStep } from '../hooks/useExecution';
import { useProjects } from '../hooks/useProjects';

function StepRow({ step, index }: { step: ExecutionStep; index: number }) {
  const icons = { pending: '○', running: '●', done: '✓', blocked: '✕' };
  const colors = {
    pending: 'var(--text-disabled)',
    running: 'var(--brand)',
    done: 'var(--success)',
    blocked: 'var(--danger)',
  };
  const color = colors[step.status];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '8px 0',
        borderBottom: '1px solid var(--border)',
        opacity: step.status === 'pending' ? 0.45 : 1,
      }}
    >
      <span style={{ fontSize: 12, color, width: 14, flexShrink: 0, marginTop: 1 }}>
        {icons[step.status]}
      </span>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
          {step.agentId.replace('agent_', '')}
        </p>
        {step.output && (
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{step.output}</p>
        )}
      </div>
      {step.durationMs && (
        <span style={{ fontSize: 10, color: 'var(--text-muted)', flexShrink: 0 }}>
          {(step.durationMs / 1000).toFixed(1)}s
        </span>
      )}
      {step.status === 'running' && (
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--brand)', flexShrink: 0, marginTop: 3 }} />
      )}
    </div>
  );
}

export default function ExecutarPage() {
  const { projects } = useProjects();
  const { run, status, loading, error } = useExecution();
  const navigate = useNavigate();

  const [clientName, setClientName] = useState('');
  const [squad, setSquad] = useState('implantacao-industrial');
  const [problem, setProblem] = useState('');

  const isRunning = status?.status === 'running' || loading;
  const isDone = status && status.status !== 'running';
  const canRun = clientName.trim() !== '' && !isRunning;

  const handleRun = () => {
    if (!canRun) return;
    void run(clientName, squad, problem);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-page)' }}>
      {/* Painel esquerdo — configuração */}
      <div
        style={{
          width: 220,
          flexShrink: 0,
          background: 'var(--bg-card)',
          borderRight: '1px solid var(--border)',
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <p style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-disabled)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
          Configurar Execução
        </p>

        {/* Cliente */}
        <div>
          <label style={{ fontSize: 10, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Cliente</label>
          <select
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontSize: 12,
              padding: '6px 8px',
              cursor: 'pointer',
            }}
          >
            <option value="">Selecionar...</option>
            {projects.map((p) => (
              <option key={p.projectId} value={p.clientName}>{p.clientName}</option>
            ))}
            <option value="Recapadora Modelo Ltda.">Recapadora Modelo Ltda.</option>
          </select>
        </div>

        {/* Squad */}
        <div>
          <label style={{ fontSize: 10, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Squad</label>
          <select
            value={squad}
            onChange={(e) => setSquad(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontSize: 12,
              padding: '6px 8px',
              cursor: 'pointer',
            }}
          >
            <option value="implantacao-industrial">Implantação Industrial</option>
            <option value="comercial-b2b">Comercial B2B</option>
          </select>
        </div>

        {/* Problema */}
        <div>
          <label style={{ fontSize: 10, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
            Contexto / Problema (opcional)
          </label>
          <textarea
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="Ex: controle financeiro deficiente, caixa negativo..."
            rows={4}
            style={{
              width: '100%',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontSize: 11,
              padding: '6px 8px',
              resize: 'vertical',
              fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Botão */}
        <div style={{ marginTop: 'auto' }}>
          <button
            onClick={handleRun}
            disabled={!canRun}
            style={{
              width: '100%',
              padding: '9px',
              background: canRun ? 'var(--brand)' : 'var(--bg-elevated)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              color: canRun ? '#fff' : 'var(--text-disabled)',
              fontWeight: 700,
              fontSize: 13,
              cursor: canRun ? 'pointer' : 'not-allowed',
            }}
          >
            {isRunning ? '⏳ Executando...' : '▶ Executar'}
          </button>
        </div>
      </div>

      {/* Painel direito — progresso */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Progresso em Tempo Real</h2>
          {isRunning && (
            <span style={{ fontSize: 10, background: 'var(--brand-dim)', color: 'var(--brand-text)', border: '1px solid var(--brand-dim-border)', borderRadius: 'var(--radius-full)', padding: '2px 8px', fontWeight: 600 }}>
              Em execução
            </span>
          )}
          {isDone && status?.status === 'approved' && (
            <span style={{ fontSize: 10, background: 'var(--success-dim)', color: 'var(--success)', border: '1px solid var(--success-border)', borderRadius: 'var(--radius-full)', padding: '2px 8px', fontWeight: 600 }}>
              ✓ Concluído
            </span>
          )}
          {isDone && status?.status === 'blocked' && (
            <span style={{ fontSize: 10, background: 'var(--danger-dim)', color: 'var(--danger)', border: '1px solid var(--danger-border)', borderRadius: 'var(--radius-full)', padding: '2px 8px', fontWeight: 600 }}>
              Bloqueado
            </span>
          )}
        </div>

        {error && (
          <div style={{ background: 'var(--danger-dim)', border: '1px solid var(--danger-border)', borderRadius: 'var(--radius-md)', padding: '10px 14px', color: 'var(--danger)', fontSize: 12 }}>
            {error}
          </div>
        )}

        {!status && !loading && !error && (
          <div style={{ color: 'var(--text-disabled)', fontSize: 13, paddingTop: 40, textAlign: 'center' }}>
            <p style={{ fontSize: 32, marginBottom: 8 }}>🚀</p>
            <p>Configure e execute um pipeline para ver o progresso aqui.</p>
          </div>
        )}

        {/* Steps */}
        {status?.steps && status.steps.length > 0 && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '14px 16px' }}>
            {status.steps.map((step, i) => (
              <StepRow key={step.agentId} step={step} index={i} />
            ))}
          </div>
        )}

        {/* Resultado final */}
        {isDone && (
          <div
            style={{
              background: status?.status === 'blocked' ? 'var(--danger-dim)' : 'var(--success-dim)',
              border: `1px solid ${status?.status === 'blocked' ? 'var(--danger-border)' : 'var(--success-border)'}`,
              borderRadius: 'var(--radius-lg)',
              padding: '16px 20px',
            }}
          >
            <p style={{ fontSize: 14, fontWeight: 700, color: status?.status === 'blocked' ? 'var(--danger)' : 'var(--success)', marginBottom: 10 }}>
              {status?.status === 'blocked' ? '🔴 Pipeline Bloqueado' : '✓ Pipeline Concluído'}
            </p>
            {status?.nextSteps && status.nextSteps.length > 0 && (
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12 }}>
                {status.nextSteps.map((s, i) => (
                  <li key={i} style={{ fontSize: 12, color: 'var(--text-secondary)' }}>• {s}</li>
                ))}
              </ul>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => navigate(`/relatorio`)}
                style={{
                  padding: '7px 14px',
                  background: 'var(--brand)',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                📊 Ver Relatório →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Verificar TypeScript**

```bash
cd src/frontend && npx tsc --noEmit
```

Esperado: sem erros.

- [ ] **Step 4: Verificar no browser**

```bash
cd src/frontend && npm run dev
```

Abrir http://localhost:5173/executar — painel esquerdo com form (cliente, squad, problema, botão), painel direito com estado inicial "Configure e execute". Selecionar um cliente deve habilitar o botão.

- [ ] **Step 5: Commit**

```bash
git add src/frontend/src/hooks/useExecution.ts src/frontend/src/pages/ExecutarPage.tsx
git commit -m "feat: implement ExecutarPage with config panel and real-time polling"
```

---

## Task 10: Verificação final e TypeScript check

**Files:** todos os arquivos modificados

- [ ] **Step 1: TypeScript check completo**

```bash
cd src/frontend && npx tsc --noEmit
```

Esperado: 0 erros. Se houver erros, corrija antes de continuar.

- [ ] **Step 2: Testar todas as rotas no browser**

```bash
cd src/frontend && npm run dev
```

Cheklist de rotas:
- [ ] http://localhost:5173/ → redireciona para `/consultor`
- [ ] http://localhost:5173/consultor → sidebar global + lista de projetos + detalhe com pipeline
- [ ] http://localhost:5173/cliente/teste → sem sidebar + header gradiente + pipeline + agentes + riscos
- [ ] http://localhost:5173/admin → sidebar interna com 4 seções
- [ ] http://localhost:5173/relatorio → split view com sumário navegável
- [ ] http://localhost:5173/executar → split com form + área de progresso

- [ ] **Step 3: Build de produção**

```bash
cd src/frontend && npm run build
```

Esperado: build sem erros em `dist/`.

- [ ] **Step 4: Commit final**

```bash
git add src/frontend/
git commit -m "feat: complete frontend revision — dark premium design system across all 5 pages"
```
