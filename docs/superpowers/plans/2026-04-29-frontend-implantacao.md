# Frontend Implantação Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a React 18 + TypeScript + Vite frontend in src/frontend/ with two views: /consultor (Master/Detail) and /cliente/:projectId (single page), consuming the NestJS REST API on port 3002.

**Architecture:** Vite dev server proxies API calls to NestJS on port 3002. Frontend is served as static files by NestJS in production. Two separate page views with shared components and design tokens.

**Tech Stack:** React 18, TypeScript, Vite, React Router DOM, CSS pure with design tokens

---

## Task 1 — Backend: GET /implantation/projects endpoint

**Files modified:**
- `src/modules/implantation/implantation.controller.ts`

**What it does:** Queries `pipeline_executions`, groups by `project_id`, returns the latest execution per project with client name and status.

- [ ] Add the `@Get('projects')` method to `ImplantationController`:

```typescript
// Add after the existing @Get('history/:projectId') method

@Get('projects')
async projects() {
  console.log('📋 Listando todos os projetos');

  const { data, error } = await this.supabase.db
    .from('pipeline_executions')
    .select('project_id, client_name, status, started_at, finished_at, next_steps')
    .order('started_at', { ascending: false });

  if (error) {
    console.error('❌ Erro ao buscar projetos:', error.message);
    throw new Error(error.message);
  }

  // Group by project_id, keep only the latest execution per project
  const projectMap = new Map<string, any>();
  for (const row of data as any[]) {
    if (!row.project_id) continue;
    if (!projectMap.has(row.project_id)) {
      projectMap.set(row.project_id, {
        projectId: row.project_id,
        clientName: row.client_name ?? 'Desconhecido',
        status: row.status,
        lastRunAt: row.started_at,
        nextSteps: row.next_steps ?? [],
      });
    }
  }

  return Array.from(projectMap.values());
}
```

- [ ] Verify the full updated file compiles: `npx ts-node --transpile-only src/modules/implantation/implantation.controller.ts` (or just restart the dev server and confirm no TypeScript errors)
- [ ] Test the endpoint manually: `curl http://localhost:3002/implantation/projects`
- [ ] Commit: `git add src/modules/implantation/implantation.controller.ts && git commit -m "feat(implantation): add GET /implantation/projects endpoint"`

---

## Task 2 — Frontend scaffold

**Files created:**
- `src/frontend/package.json`
- `src/frontend/vite.config.ts`
- `src/frontend/tsconfig.json`
- `src/frontend/index.html`
- `src/frontend/src/main.tsx`
- `src/frontend/src/tokens.css`

- [ ] Create `src/frontend/package.json`:

```json
{
  "name": "solucap-frontend",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.23.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.4.5",
    "vite": "^5.2.12"
  }
}
```

- [ ] Create `src/frontend/vite.config.ts`:

```typescript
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
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
```

- [ ] Create `src/frontend/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

- [ ] Create `src/frontend/index.html`:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Solucap — Implantação</title>
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🚀</text></svg>" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] Create `src/frontend/src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './tokens.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] Create `src/frontend/src/tokens.css`:

```css
:root {
  /* Status */
  --color-status-running:  #3B82F6;
  --color-status-approved: #00B37E;
  --color-status-blocked:  #EF4444;
  --color-status-idle:     #6B7280;

  /* Surfaces */
  --color-surface-page:    #141414;
  --color-surface-card:    #1C1C1C;
  --color-surface-hover:   #222222;

  /* Text */
  --color-text-primary:    #F4F4F4;
  --color-text-secondary:  #9CA3AF;
  --color-text-muted:      #6B7280;

  /* Brand */
  --color-brand:           #00B37E;
  --color-brand-dim:       #00B37E22;

  /* Borders */
  --color-border:          #2a2a2a;

  /* Spacing */
  --spacing-2: 8px;
  --spacing-4: 16px;
  --spacing-6: 24px;
  --spacing-8: 32px;

  /* Radius */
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
  background-color: var(--color-surface-page);
  color: var(--color-text-primary);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 14px;
  line-height: 1.5;
}
```

- [ ] Install dependencies: `cd src/frontend && npm install`
- [ ] Commit: `git add src/frontend/ && git commit -m "feat(frontend): scaffold Vite + React 18 + TypeScript project"`

---

## Task 3 — App router + StatusBadge

**Files created:**
- `src/frontend/src/App.tsx`
- `src/frontend/src/components/StatusBadge.tsx`

- [ ] Create `src/frontend/src/App.tsx`:

```tsx
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ConsultorPage from './pages/ConsultorPage';
import ClientePage from './pages/ClientePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/consultor" replace />} />
        <Route path="/consultor" element={<ConsultorPage />} />
        <Route path="/cliente/:projectId" element={<ClientePage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] Create `src/frontend/src/components/StatusBadge.tsx`:

```tsx
type Status = 'running' | 'approved' | 'blocked' | 'idle' | string;

interface StatusBadgeProps {
  status: Status;
  /** When true, uses business language instead of technical terms */
  businessLanguage?: boolean;
}

const LABELS: Record<string, string> = {
  running: 'Em andamento',
  approved: 'Etapa concluída',
  blocked: 'Atenção necessária',
  idle: 'Aguardando',
};

const COLORS: Record<string, string> = {
  running: 'var(--color-status-running)',
  approved: 'var(--color-status-approved)',
  blocked: 'var(--color-status-blocked)',
  idle: 'var(--color-status-idle)',
};

export default function StatusBadge({ status, businessLanguage = false }: StatusBadgeProps) {
  const color = COLORS[status] ?? 'var(--color-status-idle)';
  const label = businessLanguage
    ? (LABELS[status] ?? status)
    : status;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '3px 10px',
        borderRadius: 'var(--radius-full)',
        fontSize: 12,
        fontWeight: 600,
        color,
        background: `${color}22`,
        border: `1px solid ${color}44`,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: color,
          flexShrink: 0,
        }}
      />
      {label}
    </span>
  );
}
```

- [ ] Commit: `git add src/frontend/src/App.tsx src/frontend/src/components/StatusBadge.tsx && git commit -m "feat(frontend): add App router and StatusBadge component"`

---

## Task 4 — Hooks

**Files created:**
- `src/frontend/src/hooks/useProjects.ts`
- `src/frontend/src/hooks/useHistory.ts`
- `src/frontend/src/hooks/usePipeline.ts`

- [ ] Create `src/frontend/src/hooks/useProjects.ts`:

```typescript
import { useCallback, useEffect, useState } from 'react';

export interface Project {
  projectId: string;
  clientName: string;
  status: string;
  lastRunAt: string;
  nextSteps: string[];
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await window.fetch('/implantation/projects');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: Project[] = await res.json();
      setProjects(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetch(); }, [fetch]);

  return { projects, loading, error, refetch: fetch };
}
```

- [ ] Create `src/frontend/src/hooks/useHistory.ts`:

```typescript
import { useCallback, useEffect, useState } from 'react';

export interface HistoryEntry {
  executionId: string;
  status: string;
  started_at: string;
  nextSteps: string[];
}

export function useHistory(projectId: string | undefined) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await window.fetch(`/implantation/history/${encodeURIComponent(projectId)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: HistoryEntry[] = await res.json();
      setHistory(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { void fetch(); }, [fetch]);

  return { history, loading, error, refetch: fetch };
}
```

- [ ] Create `src/frontend/src/hooks/usePipeline.ts`:

```typescript
import { useState } from 'react';

interface RunPayload {
  projectId: string;
  input: { cliente: string };
}

interface RunResult {
  status: string;
  executionId: string;
  actions: string[];
  nextSteps: string[];
}

export function usePipeline() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (payload: RunPayload): Promise<RunResult | null> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/implantation/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: RunResult = await res.json();
      return data;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { run, loading, error };
}
```

- [ ] Commit: `git add src/frontend/src/hooks/ && git commit -m "feat(frontend): add useProjects, useHistory, usePipeline hooks"`

---

## Task 5 — StepModal component

**Files created:**
- `src/frontend/src/components/StepModal.tsx`

- [ ] Create `src/frontend/src/components/StepModal.tsx`:

```tsx
import { useEffect } from 'react';

export interface StepModalProps {
  step: {
    title: string;
    category: string;
    description: string;
    checklist: string[];
    resources: Array<{ type: 'video' | 'pdf' | 'schedule'; label: string; url?: string }>;
  };
  onClose: () => void;
}

const CATEGORY_ICONS: Record<string, string> = {
  financeiro: '💰',
  operacional: '⚙️',
  comercial: '📈',
  treinamento: '🎓',
};

const RESOURCE_ICONS: Record<string, string> = {
  video: '🎬',
  pdf: '📄',
  schedule: '📅',
};

export default function StepModal({ step, onClose }: StepModalProps) {
  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const categoryIcon = CATEGORY_ICONS[step.category.toLowerCase()] ?? '📋';

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 'var(--spacing-4)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--color-surface-card)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--spacing-8)',
          width: '100%',
          maxWidth: 520,
          maxHeight: '85vh',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--spacing-6)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--color-brand)',
                background: 'var(--color-brand-dim)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                width: 'fit-content',
              }}
            >
              {categoryIcon} {step.category}
            </span>
            <h2 style={{ color: 'var(--color-text-primary)', fontSize: 18, fontWeight: 700 }}>
              {step.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-text-muted)',
              fontSize: 20,
              cursor: 'pointer',
              padding: 4,
              lineHeight: 1,
              flexShrink: 0,
            }}
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>

        {/* Description */}
        <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          {step.description}
        </p>

        {/* Checklist */}
        {step.checklist.length > 0 && (
          <div>
            <h3 style={{ color: 'var(--color-text-primary)', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              O que você vai aprender / fazer
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {step.checklist.map((item, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, color: 'var(--color-text-secondary)' }}>
                  <span style={{ color: 'var(--color-brand)', flexShrink: 0 }}>✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Resources */}
        {step.resources.length > 0 && (
          <div>
            <h3 style={{ color: 'var(--color-text-primary)', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Materiais de apoio
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {step.resources.map((r, i) => (
                <a
                  key={i}
                  href={r.url ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    background: 'var(--color-surface-hover)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--color-text-primary)',
                    textDecoration: 'none',
                    fontSize: 13,
                    transition: 'border-color 0.15s',
                  }}
                >
                  <span>{RESOURCE_ICONS[r.type] ?? '📎'}</span>
                  {r.label}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 'var(--spacing-4)', justifyContent: 'flex-end', marginTop: 'auto', paddingTop: 'var(--spacing-4)', borderTop: '1px solid var(--color-border)' }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 20px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: 'none',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            Fechar
          </button>
          <button
            style={{
              padding: '8px 20px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: 'var(--color-brand)',
              color: '#fff',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Acessar trilha completa
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] Commit: `git add src/frontend/src/components/StepModal.tsx && git commit -m "feat(frontend): add StepModal component"`

---

## Task 6 — ConsultorPage components

**Files created:**
- `src/frontend/src/components/ProjectList.tsx`
- `src/frontend/src/components/ProjectDetail.tsx`
- `src/frontend/src/pages/ConsultorPage.tsx`

- [ ] Create `src/frontend/src/components/ProjectList.tsx`:

```tsx
import { useState } from 'react';
import { Project } from '../hooks/useProjects';
import StatusBadge from './StatusBadge';

interface ProjectListProps {
  projects: Project[];
  selectedId: string | null;
  onSelect: (projectId: string) => void;
}

function relativeTime(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return `há ${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `há ${hrs}h`;
  return `há ${Math.floor(hrs / 24)}d`;
}

export default function ProjectList({ projects, selectedId, onSelect }: ProjectListProps) {
  const [search, setSearch] = useState('');

  const filtered = projects.filter((p) =>
    p.clientName.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <aside
      style={{
        width: 280,
        flexShrink: 0,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid var(--color-border)',
        background: 'var(--color-surface-page)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: 'var(--spacing-6) var(--spacing-4) var(--spacing-4)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
          Solucap — Consultor
        </p>
        <input
          type="text"
          placeholder="Buscar cliente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            background: 'var(--color-surface-card)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-text-primary)',
            fontSize: 13,
            outline: 'none',
          }}
        />
      </div>

      {/* List */}
      <ul style={{ listStyle: 'none', overflowY: 'auto', flex: 1 }}>
        {filtered.length === 0 && (
          <li style={{ padding: 'var(--spacing-6)', color: 'var(--color-text-muted)', textAlign: 'center', fontSize: 13 }}>
            Nenhum projeto encontrado
          </li>
        )}
        {filtered.map((p) => {
          const isActive = p.projectId === selectedId;
          return (
            <li key={p.projectId}>
              <button
                onClick={() => onSelect(p.projectId)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  background: isActive ? 'var(--color-surface-hover)' : 'none',
                  border: 'none',
                  borderLeft: isActive ? '3px solid var(--color-brand)' : '3px solid transparent',
                  padding: '12px 16px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  transition: 'background 0.1s',
                }}
              >
                <span style={{ color: 'var(--color-text-primary)', fontWeight: 600, fontSize: 13 }}>
                  {p.clientName}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <StatusBadge status={p.status} />
                  <span style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>
                    {relativeTime(p.lastRunAt)}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
```

- [ ] Create `src/frontend/src/components/ProjectDetail.tsx`:

```tsx
import { useState } from 'react';
import { Project } from '../hooks/useProjects';
import { useHistory } from '../hooks/useHistory';
import { usePipeline } from '../hooks/usePipeline';
import StatusBadge from './StatusBadge';
import StepModal, { StepModalProps } from './StepModal';

interface ProjectDetailProps {
  project: Project;
  onRefresh: () => void;
}

function buildStepModal(stepTitle: string): StepModalProps['step'] {
  const categoryMap: Record<string, string> = {
    'financeiro': 'Financeiro',
    'operacional': 'Operacional',
    'comercial': 'Comercial',
  };

  const category = Object.keys(categoryMap).find((k) =>
    stepTitle.toLowerCase().includes(k),
  ) ?? 'Operacional';

  return {
    title: stepTitle,
    category: categoryMap[category] ?? category,
    description: `Esta ação é necessária para avançar na implantação. Siga os passos abaixo para concluir com sucesso.`,
    checklist: [
      'Entender o contexto e objetivo desta etapa',
      'Executar as atividades descritas',
      'Validar com o consultor Solucap',
    ],
    resources: [
      { type: 'video', label: 'Vídeo explicativo', url: '#' },
      { type: 'schedule', label: 'Agendar com consultor', url: '#' },
    ],
  };
}

export default function ProjectDetail({ project, onRefresh }: ProjectDetailProps) {
  const { history, loading: histLoading, refetch: refetchHistory } = useHistory(project.projectId);
  const { run, loading: runLoading } = usePipeline();
  const [activeStep, setActiveStep] = useState<StepModalProps['step'] | null>(null);

  const totalExecutions = history.length;
  const blockedCount = history.filter((h) => h.status === 'blocked').length;
  const riskLevel = blockedCount > 2 ? 'Alto' : blockedCount > 0 ? 'Médio' : 'Baixo';
  const pendingActions = project.nextSteps.length;

  const handleNewRun = async () => {
    await run({ projectId: project.projectId, input: { cliente: project.clientName } });
    onRefresh();
    void refetchHistory();
  };

  return (
    <div
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: 'var(--spacing-8)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-6)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text-primary)' }}>
            {project.clientName}
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginTop: 4 }}>
            ID: {project.projectId}
          </p>
        </div>
        <StatusBadge status={project.status} />
      </div>

      {/* Status Card */}
      <div
        style={{
          background: 'var(--color-surface-card)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--spacing-6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--spacing-4)',
        }}
      >
        <div>
          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
            Status atual
          </p>
          <StatusBadge status={project.status} businessLanguage />
          {project.status === 'blocked' && (
            <p style={{ marginTop: 8, color: 'var(--color-text-secondary)', fontSize: 13 }}>
              Regra disparada: risco alto identificado no diagnóstico.
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-4)' }}>
          <button
            onClick={handleNewRun}
            disabled={runLoading}
            style={{
              padding: '8px 16px',
              background: 'var(--color-brand)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              color: '#fff',
              fontWeight: 600,
              fontSize: 13,
              cursor: runLoading ? 'not-allowed' : 'pointer',
              opacity: runLoading ? 0.6 : 1,
            }}
          >
            {runLoading ? 'Executando...' : 'Nova Execução'}
          </button>
          <a
            href={`/cliente/${project.projectId}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '8px 16px',
              background: 'none',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text-secondary)',
              fontSize: 13,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            Ver detalhes (cliente)
          </a>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-4)' }}>
        {[
          { label: 'Total execuções', value: totalExecutions },
          { label: 'Nível de risco', value: riskLevel },
          { label: 'Ações pendentes', value: pendingActions },
        ].map((stat) => (
          <div
            key={stat.label}
            style={{
              background: 'var(--color-surface-card)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--spacing-4) var(--spacing-6)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <p style={{ fontSize: 11, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {stat.label}
            </p>
            <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-text-primary)' }}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Next Steps */}
      {project.nextSteps.length > 0 && (
        <div>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
            Próximas ações
          </h2>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {project.nextSteps.map((step, i) => (
              <li key={i}>
                <button
                  onClick={() => setActiveStep(buildStepModal(step))}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    background: 'var(--color-surface-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '12px 16px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: 'var(--color-text-primary)',
                    fontSize: 13,
                    transition: 'background 0.15s',
                  }}
                >
                  <span>{step}</span>
                  <span style={{ color: 'var(--color-text-muted)' }}>›</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* History */}
      <div>
        <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
          Histórico
        </h2>
        {histLoading ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</p>
        ) : history.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Nenhuma execução registrada.</p>
        ) : (
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {history.map((entry, i) => (
              <li
                key={entry.executionId}
                style={{
                  background: 'var(--color-surface-card)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '10px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span style={{ color: 'var(--color-text-muted)', fontSize: 12, width: 20, textAlign: 'right' }}>
                  {i + 1}
                </span>
                <StatusBadge status={entry.status} />
                <span style={{ color: 'var(--color-text-secondary)', fontSize: 12, flex: 1 }}>
                  {new Date(entry.started_at).toLocaleString('pt-BR')}
                </span>
                <span style={{ color: 'var(--color-text-muted)', fontSize: 11, fontFamily: 'monospace' }}>
                  #{entry.executionId.slice(0, 8)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* StepModal */}
      {activeStep && (
        <StepModal step={activeStep} onClose={() => setActiveStep(null)} />
      )}
    </div>
  );
}
```

- [ ] Create `src/frontend/src/pages/ConsultorPage.tsx`:

```tsx
import { useState } from 'react';
import { useProjects } from '../hooks/useProjects';
import ProjectList from '../components/ProjectList';
import ProjectDetail from '../components/ProjectDetail';

export default function ConsultorPage() {
  const { projects, loading, error, refetch } = useProjects();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedProject = projects.find((p) => p.projectId === selectedId) ?? null;

  const handleSelect = (projectId: string) => {
    setSelectedId(projectId);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {loading ? (
        <div style={{ width: 280, flexShrink: 0, borderRight: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</p>
        </div>
      ) : error ? (
        <div style={{ width: 280, flexShrink: 0, borderRight: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <p style={{ color: 'var(--color-status-blocked)', fontSize: 13, textAlign: 'center' }}>Erro: {error}</p>
        </div>
      ) : (
        <ProjectList projects={projects} selectedId={selectedId} onSelect={handleSelect} />
      )}

      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {selectedProject ? (
          <ProjectDetail project={selectedProject} onRefresh={refetch} />
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
            <p style={{ fontSize: 32 }}>👈</p>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
              Selecione um projeto para ver os detalhes
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
```

- [ ] Commit: `git add src/frontend/src/components/ProjectList.tsx src/frontend/src/components/ProjectDetail.tsx src/frontend/src/pages/ConsultorPage.tsx && git commit -m "feat(frontend): add ConsultorPage with Master/Detail layout"`

---

## Task 7 — Cliente components

**Files created:**
- `src/frontend/src/components/ProgressTrack.tsx`
- `src/frontend/src/components/NextStepsList.tsx`
- `src/frontend/src/components/TrilhaConhecimento.tsx`
- `src/frontend/src/pages/ClientePage.tsx`

- [ ] Create `src/frontend/src/components/ProgressTrack.tsx`:

```tsx
interface Step {
  label: string;
  status: 'done' | 'current' | 'pending' | 'golive';
}

interface ProgressTrackProps {
  steps: Step[];
  percentage: number;
}

const STATUS_COLOR: Record<Step['status'], string> = {
  done: 'var(--color-status-approved)',
  current: 'var(--color-brand)',
  pending: 'var(--color-text-muted)',
  golive: '#A855F7',
};

const STATUS_ICON: Record<Step['status'], string> = {
  done: '✓',
  current: '●',
  pending: '○',
  golive: '🚀',
};

export default function ProgressTrack({ steps, percentage }: ProgressTrackProps) {
  return (
    <div
      style={{
        background: 'var(--color-surface-card)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--spacing-6)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-4)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>
          Progresso da Implantação
        </p>
        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-brand)' }}>
          {percentage}%
        </p>
      </div>

      {/* Progress bar */}
      <div
        style={{
          height: 8,
          background: 'var(--color-surface-hover)',
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${percentage}%`,
            background: 'var(--color-brand)',
            borderRadius: 'var(--radius-full)',
            transition: 'width 0.4s ease',
          }}
        />
      </div>

      {/* Steps track */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0, marginTop: 8 }}>
        {steps.map((step, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, position: 'relative' }}>
            {/* Connector line */}
            {i < steps.length - 1 && (
              <div
                style={{
                  position: 'absolute',
                  top: 12,
                  left: '50%',
                  width: '100%',
                  height: 2,
                  background: step.status === 'done' ? 'var(--color-brand)' : 'var(--color-border)',
                  zIndex: 0,
                }}
              />
            )}
            {/* Circle */}
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                background: step.status === 'done' || step.status === 'current' ? STATUS_COLOR[step.status] : 'var(--color-surface-hover)',
                border: `2px solid ${STATUS_COLOR[step.status]}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 700,
                color: step.status === 'done' || step.status === 'current' ? '#fff' : STATUS_COLOR[step.status],
                zIndex: 1,
                position: 'relative',
              }}
            >
              {STATUS_ICON[step.status]}
            </div>
            <p
              style={{
                fontSize: 11,
                color: step.status === 'pending' ? 'var(--color-text-muted)' : 'var(--color-text-secondary)',
                textAlign: 'center',
                lineHeight: 1.3,
              }}
            >
              {step.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] Create `src/frontend/src/components/NextStepsList.tsx`:

```tsx
import { useState } from 'react';
import StepModal, { StepModalProps } from './StepModal';

interface NextStepsListProps {
  steps: string[];
}

function buildStepModal(stepTitle: string): StepModalProps['step'] {
  const lc = stepTitle.toLowerCase();
  const category =
    lc.includes('financeiro') ? 'Financeiro' :
    lc.includes('operacional') || lc.includes('produção') || lc.includes('ordem') ? 'Operacional' :
    lc.includes('comercial') || lc.includes('vendas') || lc.includes('preço') ? 'Comercial' :
    'Treinamento';

  return {
    title: stepTitle,
    category,
    description: `Esta ação faz parte da sua implantação Solucap. Conclua as atividades abaixo para avançar para a próxima etapa.`,
    checklist: [
      'Ler o material de apoio indicado',
      'Praticar com os dados da empresa',
      'Confirmar conclusão com o consultor',
    ],
    resources: [
      { type: 'video', label: 'Assistir vídeo explicativo', url: '#' },
      { type: 'pdf', label: 'Baixar guia passo a passo', url: '#' },
      { type: 'schedule', label: 'Agendar suporte com consultor', url: '#' },
    ],
  };
}

export default function NextStepsList({ steps }: NextStepsListProps) {
  const [activeStep, setActiveStep] = useState<StepModalProps['step'] | null>(null);

  if (steps.length === 0) {
    return (
      <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>
        Nenhuma ação pendente no momento.
      </p>
    );
  }

  return (
    <>
      <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {steps.map((step, i) => (
          <li key={i}>
            <button
              onClick={() => setActiveStep(buildStepModal(step))}
              style={{
                width: '100%',
                textAlign: 'left',
                background: 'var(--color-surface-card)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: '14px 16px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                color: 'var(--color-text-primary)',
                fontSize: 14,
                transition: 'background 0.15s, border-color 0.15s',
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  background: 'var(--color-brand-dim)',
                  border: '1px solid var(--color-brand)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--color-brand)',
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </span>
              <span style={{ flex: 1 }}>{step}</span>
              <span style={{ color: 'var(--color-text-muted)', fontSize: 16 }}>›</span>
            </button>
          </li>
        ))}
      </ol>
      {activeStep && <StepModal step={activeStep} onClose={() => setActiveStep(null)} />}
    </>
  );
}
```

- [ ] Create `src/frontend/src/components/TrilhaConhecimento.tsx`:

```tsx
interface TrilhaItem {
  id: string;
  name: string;
  type: 'video' | 'leitura' | 'exercicio';
  estimatedMinutes: number;
  status: 'done' | 'active' | 'locked';
}

interface TrilhaConhecimentoProps {
  items: TrilhaItem[];
}

const TYPE_ICON: Record<TrilhaItem['type'], string> = {
  video: '🎬',
  leitura: '📄',
  exercicio: '📋',
};

const TYPE_LABEL: Record<TrilhaItem['type'], string> = {
  video: 'Vídeo',
  leitura: 'Leitura',
  exercicio: 'Exercício',
};

const STATUS_ICON: Record<TrilhaItem['status'], string> = {
  done: '✅',
  active: '▶',
  locked: '🔒',
};

const STATUS_LABEL: Record<TrilhaItem['status'], string> = {
  done: 'Concluído',
  active: 'Em andamento',
  locked: 'Bloqueado',
};

const STATUS_COLOR: Record<TrilhaItem['status'], string> = {
  done: 'var(--color-status-approved)',
  active: 'var(--color-brand)',
  locked: 'var(--color-text-muted)',
};

export default function TrilhaConhecimento({ items }: TrilhaConhecimentoProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.map((item) => {
        const isLocked = item.status === 'locked';
        return (
          <div
            key={item.id}
            style={{
              background: 'var(--color-surface-card)',
              border: `1px solid ${isLocked ? 'var(--color-border)' : STATUS_COLOR[item.status] + '44'}`,
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              opacity: isLocked ? 0.45 : 1,
              cursor: isLocked ? 'not-allowed' : 'pointer',
              transition: 'opacity 0.15s',
            }}
          >
            {/* Status icon */}
            <span style={{ fontSize: 20, flexShrink: 0 }}>{STATUS_ICON[item.status]}</span>

            {/* Content */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: isLocked ? 'var(--color-text-muted)' : 'var(--color-text-primary)' }}>
                {item.name}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                  {TYPE_ICON[item.type]} {TYPE_LABEL[item.type]}
                </span>
                <span style={{ color: 'var(--color-border)' }}>·</span>
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                  {item.estimatedMinutes} min
                </span>
              </div>
            </div>

            {/* Status badge */}
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: STATUS_COLOR[item.status],
                background: STATUS_COLOR[item.status] + '22',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                whiteSpace: 'nowrap',
              }}
            >
              {STATUS_LABEL[item.status]}
            </span>
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] Create `src/frontend/src/pages/ClientePage.tsx`:

```tsx
import { useParams } from 'react-router-dom';
import { useHistory } from '../hooks/useHistory';
import StatusBadge from '../components/StatusBadge';
import ProgressTrack from '../components/ProgressTrack';
import NextStepsList from '../components/NextStepsList';
import TrilhaConhecimento from '../components/TrilhaConhecimento';

// Static mock data for the knowledge trail (out of scope to connect real data in this version)
const MOCK_TRILHA = [
  { id: '1', name: 'Introdução ao Solucap', type: 'video' as const, estimatedMinutes: 10, status: 'done' as const },
  { id: '2', name: 'Configuração inicial do sistema', type: 'leitura' as const, estimatedMinutes: 15, status: 'done' as const },
  { id: '3', name: 'Módulo financeiro — visão geral', type: 'video' as const, estimatedMinutes: 20, status: 'active' as const },
  { id: '4', name: 'Plano de contas', type: 'exercicio' as const, estimatedMinutes: 30, status: 'locked' as const },
  { id: '5', name: 'Fechamento mensal', type: 'video' as const, estimatedMinutes: 25, status: 'locked' as const },
  { id: '6', name: 'Relatórios e indicadores', type: 'leitura' as const, estimatedMinutes: 20, status: 'locked' as const },
];

const IMPLANTATION_STEPS = [
  { label: 'Diagnóstico', status: 'done' as const },
  { label: 'Configuração', status: 'current' as const },
  { label: 'Treinamento', status: 'pending' as const },
  { label: 'Validação', status: 'pending' as const },
  { label: 'Go-live', status: 'golive' as const },
];

function translateStatus(status: string): string {
  const map: Record<string, string> = {
    running: 'Em andamento',
    approved: 'Etapa concluída',
    blocked: 'Atenção necessária',
    idle: 'Aguardando',
  };
  return map[status] ?? status;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ClientePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { history, loading, error } = useHistory(projectId);

  const latest = history[0] ?? null;
  const clientName = `Projeto ${projectId}`;
  const nextSteps = latest?.nextSteps ?? [];
  const percentage = 35; // In a real scenario, computed from history

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--color-surface-page)',
        display: 'flex',
        justifyContent: 'center',
        padding: 'var(--spacing-8) var(--spacing-4)',
      }}
    >
      <div style={{ width: '100%', maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>

        {loading && (
          <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: 40 }}>
            Carregando...
          </p>
        )}

        {error && (
          <div style={{ background: '#EF444422', border: '1px solid #EF4444', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-6)', color: '#EF4444' }}>
            Não foi possível carregar os dados. Tente novamente mais tarde.
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Hero */}
            <div
              style={{
                background: 'var(--color-surface-card)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--spacing-8)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--spacing-4)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--spacing-4)', flexWrap: 'wrap' }}>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                    Sua implantação Solucap
                  </p>
                  <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-text-primary)' }}>
                    {clientName}
                  </h1>
                </div>
                {latest && <StatusBadge status={latest.status} businessLanguage />}
              </div>
              {latest && (
                <p style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>
                  Última atualização: {formatDate(latest.started_at)}
                </p>
              )}
            </div>

            {/* Blocked alert */}
            {latest?.status === 'blocked' && (
              <div
                style={{
                  background: '#EF444411',
                  border: '1px solid #EF444444',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--spacing-6)',
                  display: 'flex',
                  gap: 'var(--spacing-4)',
                  alignItems: 'flex-start',
                }}
              >
                <span style={{ fontSize: 20, flexShrink: 0 }}>⚠️</span>
                <div>
                  <p style={{ color: '#EF4444', fontWeight: 600, marginBottom: 4 }}>Atenção necessária</p>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: 13, lineHeight: 1.6 }}>
                    Identificamos um ponto de atenção no seu processo de implantação. Por favor, revise as próximas ações abaixo ou entre em contato com seu consultor Solucap.
                  </p>
                </div>
              </div>
            )}

            {/* Progress */}
            <ProgressTrack steps={IMPLANTATION_STEPS} percentage={percentage} />

            {/* Next Steps */}
            <div>
              <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                Próximas ações
              </h2>
              <NextStepsList steps={nextSteps} />
            </div>

            {/* Trilha de conhecimento */}
            <div>
              <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                Trilha de conhecimento
              </h2>
              <TrilhaConhecimento items={MOCK_TRILHA} />
            </div>

            {/* Simplified history */}
            <div>
              <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                Histórico
              </h2>
              {history.length === 0 ? (
                <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Nenhuma atividade registrada ainda.</p>
              ) : (
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {history.map((entry, i) => (
                    <li
                      key={entry.executionId}
                      style={{
                        background: 'var(--color-surface-card)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '12px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                      }}
                    >
                      <span style={{ color: 'var(--color-text-muted)', fontSize: 12, width: 20, textAlign: 'right', flexShrink: 0 }}>
                        {i + 1}
                      </span>
                      <span style={{ flex: 1, color: 'var(--color-text-secondary)', fontSize: 13 }}>
                        {translateStatus(entry.status)} — {formatDate(entry.started_at)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
```

- [ ] Commit: `git add src/frontend/src/components/ProgressTrack.tsx src/frontend/src/components/NextStepsList.tsx src/frontend/src/components/TrilhaConhecimento.tsx src/frontend/src/pages/ClientePage.tsx && git commit -m "feat(frontend): add ClientePage and all client-facing components"`

---

## Task 8 — NestJS static files serving

**Files modified:**
- `src/main.ts`
- `src/frontend/package.json` (build script already included in Task 2)

- [ ] Read the current `src/main.ts` to understand existing bootstrap code before editing.

- [ ] Add static file serving to `src/main.ts`. Locate the `bootstrap()` function and add the following **after** `app.useGlobalPipes(...)` (or just before `await app.listen(...)`) — add the import at the top and the static middleware in the body:

```typescript
// Add to imports at top of file:
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

// Change NestFactory.create signature to use NestExpressApplication:
const app = await NestFactory.create<NestExpressApplication>(AppModule);

// Add before app.listen():
const frontendDist = join(__dirname, '..', 'src', 'frontend', 'dist');
app.useStaticAssets(frontendDist, { prefix: '/' });
```

Full updated `src/main.ts` example (preserve any existing configuration):

```typescript
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors();

  const frontendDist = join(__dirname, '..', 'src', 'frontend', 'dist');
  app.useStaticAssets(frontendDist, { prefix: '/' });

  await app.listen(3002);
  console.log('🚀 Solucap Plan running on http://localhost:3002');
}

void bootstrap();
```

> **Note:** Keep all existing configuration in `src/main.ts` (CORS, pipes, interceptors, etc). Only add the `NestExpressApplication` generic and the `useStaticAssets` call. Do not remove anything already there.

- [ ] Build the frontend: `cd src/frontend && npm run build`

- [ ] Verify the build output exists: `ls src/frontend/dist/`

- [ ] Restart NestJS and open `http://localhost:3002` — should serve the frontend. API calls to `/implantation/*` go to the same NestJS process.

- [ ] Test end-to-end:
  - `http://localhost:3002/` redirects to `/consultor`
  - `http://localhost:3002/consultor` shows the Master/Detail view
  - `http://localhost:3002/cliente/<any-project-id>` shows the client view
  - `http://localhost:3002/implantation/projects` returns JSON

- [ ] Commit: `git add src/main.ts && git commit -m "feat(main): serve frontend static files from NestJS on port 3002"`

---

## Dev workflow (summary)

```bash
# Terminal 1 — NestJS backend
npm run start:dev

# Terminal 2 — Vite dev server (with proxy to port 3002)
cd src/frontend
npm run dev
# Access frontend at http://localhost:5173
```

For production:

```bash
cd src/frontend && npm run build
# Then start NestJS — frontend served at http://localhost:3002
npm run start:prod
```
