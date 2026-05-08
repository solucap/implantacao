# Admin Area Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar a rota /admin ao frontend React com 4 seções (Squads, Regras, Execuções, Config) e 4 endpoints GET /admin/* no backend NestJS.

**Architecture:** Novo AdminModule NestJS com AdminService que lê filesystem (squad.yaml, state.json, mcps/*.mcp.yaml) e Supabase. Frontend com AdminPage usando Sidebar + painel de detalhe, 4 hooks independentes, CSS puro com tokens existentes.

**Tech Stack:** React 18, TypeScript, Vite, React Router DOM, NestJS, Supabase, js-yaml, CSS puro

---

## Task 1: Backend — instalar js-yaml e criar AdminModule

### Arquivos envolvidos

- `src/modules/admin/admin.module.ts` — NOVO
- `src/modules/admin/admin.service.ts` — NOVO
- `src/modules/admin/admin.controller.ts` — NOVO
- `src/app.module.ts` — MODIFICADO
- `src/frontend/vite.config.ts` — MODIFICADO

### Passos

- [ ] Instalar dependências dentro de `src/`:

```bash
cd src && npm install js-yaml && npm install -D @types/js-yaml
```

Saída esperada: `added N packages` sem erros.

- [ ] Criar `src/modules/admin/admin.module.ts`:

```ts
import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { SupabaseModule } from '../../infra/database/supabase.module';

@Module({
  imports: [SupabaseModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
```

- [ ] Criar `src/modules/admin/admin.service.ts` (stubs iniciais):

```ts
import { Injectable } from '@nestjs/common';
import { SupabaseClientService } from '../../infra/database/supabase.client';

@Injectable()
export class AdminService {
  constructor(private readonly supabase: SupabaseClientService) {}

  async getSquads(): Promise<any[]> {
    return [];
  }

  async getRules(): Promise<any[]> {
    return [];
  }

  async getExecutions(): Promise<any[]> {
    return [];
  }

  async getConfig(): Promise<any> {
    return { env: [], mcps: [] };
  }
}
```

- [ ] Criar `src/modules/admin/admin.controller.ts`:

```ts
import { Controller, Get } from '@nestjs/common';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('squads')
  async getSquads(): Promise<any> {
    return this.adminService.getSquads();
  }

  @Get('rules')
  async getRules(): Promise<any> {
    return this.adminService.getRules();
  }

  @Get('executions')
  async getExecutions(): Promise<any> {
    return this.adminService.getExecutions();
  }

  @Get('config')
  async getConfig(): Promise<any> {
    return this.adminService.getConfig();
  }
}
```

- [ ] Modificar `src/app.module.ts` para registrar AdminModule:

```ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseModule } from './infra/database/supabase.module';
import { ImplantationModule } from './modules/implantation/implantation.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SupabaseModule,
    ImplantationModule,
    AdminModule,
  ],
})
export class AppModule {}
```

- [ ] Modificar `src/frontend/vite.config.ts` para adicionar proxy `/admin`:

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
      '/admin': {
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

- [ ] Reiniciar o servidor NestJS e testar:

```bash
curl http://localhost:3002/admin/squads
```

Saída esperada: `[]`

- [ ] Commit:

```bash
git add src/modules/admin/ src/app.module.ts src/frontend/vite.config.ts src/package.json src/package-lock.json
git commit -m "feat: add AdminModule scaffold with 4 stub endpoints"
```

---

## Task 2: Backend — GET /admin/squads

### Arquivos envolvidos

- `src/modules/admin/admin.service.ts` — MODIFICADO

### Implementação completa de `getSquads()`

- [ ] Substituir o método stub `getSquads()` em `src/modules/admin/admin.service.ts` com a implementação completa abaixo. Mantenha o restante do arquivo (imports, classe, outros stubs) intacto:

```ts
import { Injectable } from '@nestjs/common';
import { SupabaseClientService } from '../../infra/database/supabase.client';
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

// Coloque estas interfaces no topo do arquivo, antes do @Injectable

interface SquadYaml {
  code: string;
  name: string;
  description: string;
  icon: string;
  version: string;
  category: string;
  tags: string[];
  agents: Array<{
    id: string;
    name: string;
    icon: string;
    tags?: string[];
  }>;
}

interface StateJson {
  status: string;
  step: { current: number; total: number; label: string };
  startedAt: string;
  updatedAt: string;
  agents?: Array<{
    id: string;
    status: string;
    stepIndex: number;
    message: string;
  }>;
}

interface SquadResponse {
  code: string;
  name: string;
  description: string;
  icon: string;
  version: string;
  category: string;
  tags: string[];
  agents: Array<{
    id: string;
    name: string;
    icon: string;
    status: string;
    stepIndex: number;
    message: string;
  }>;
  executionCount: number;
  lastRunAt: string | null;
  state: {
    status: string;
    step: { current: number; total: number; label: string };
    startedAt: string;
    updatedAt: string;
  } | null;
}
```

Implementação completa do serviço com `getSquads()`:

```ts
@Injectable()
export class AdminService {
  constructor(private readonly supabase: SupabaseClientService) {}

  async getSquads(): Promise<SquadResponse[]> {
    // Resolve squads/ relative to the project root (two levels up from src/modules/admin/)
    const squadsRoot = path.resolve(__dirname, '../../../../squads');

    if (!fs.existsSync(squadsRoot)) {
      return [];
    }

    // Collect all squad.yaml paths: squads/<namespace>/<slug>/squad.yaml
    const squadYamlPaths: string[] = [];
    const namespaces = fs.readdirSync(squadsRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    for (const ns of namespaces) {
      const nsPath = path.join(squadsRoot, ns);
      const slugs = fs.readdirSync(nsPath, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name);
      for (const slug of slugs) {
        const yamlPath = path.join(nsPath, slug, 'squad.yaml');
        if (fs.existsSync(yamlPath)) {
          squadYamlPaths.push(yamlPath);
        }
      }
    }

    if (squadYamlPaths.length === 0) {
      return [];
    }

    // Query Supabase for execution stats grouped by squad code
    const { data: execStats } = await this.supabase.db
      .from('pipeline_executions')
      .select('squad, started_at')
      .order('started_at', { ascending: false });

    const statsByCode = new Map<string, { count: number; lastRunAt: string | null }>();
    for (const row of (execStats ?? []) as Array<{ squad: string; started_at: string }>) {
      const existing = statsByCode.get(row.squad);
      if (!existing) {
        statsByCode.set(row.squad, { count: 1, lastRunAt: row.started_at });
      } else {
        existing.count += 1;
      }
    }

    const results: SquadResponse[] = [];

    for (const yamlPath of squadYamlPaths) {
      const raw = fs.readFileSync(yamlPath, 'utf-8');
      const squadYaml = yaml.load(raw) as SquadYaml;

      const squadDir = path.dirname(yamlPath);
      const statePath = path.join(squadDir, 'state.json');

      let state: SquadResponse['state'] = null;
      let agents: SquadResponse['agents'] = [];

      if (fs.existsSync(statePath)) {
        const stateRaw = fs.readFileSync(statePath, 'utf-8');
        const stateJson = JSON.parse(stateRaw) as StateJson;

        state = {
          status: stateJson.status,
          step: stateJson.step,
          startedAt: stateJson.startedAt,
          updatedAt: stateJson.updatedAt,
        };

        // Merge agent definitions from squad.yaml with runtime status from state.json
        const agentStatusMap = new Map<string, { status: string; stepIndex: number; message: string }>();
        for (const a of stateJson.agents ?? []) {
          agentStatusMap.set(a.id, { status: a.status, stepIndex: a.stepIndex, message: a.message });
        }

        agents = (squadYaml.agents ?? []).map((agentDef) => {
          const runtime = agentStatusMap.get(agentDef.id);
          return {
            id: agentDef.id,
            name: agentDef.name,
            icon: agentDef.icon,
            status: runtime?.status ?? 'idle',
            stepIndex: runtime?.stepIndex ?? 0,
            message: runtime?.message ?? '',
          };
        });
      } else {
        // No state.json — agents listed with idle status
        agents = (squadYaml.agents ?? []).map((agentDef) => ({
          id: agentDef.id,
          name: agentDef.name,
          icon: agentDef.icon,
          status: 'idle',
          stepIndex: 0,
          message: '',
        }));
      }

      const stats = statsByCode.get(squadYaml.code) ?? { count: 0, lastRunAt: null };

      results.push({
        code: squadYaml.code,
        name: squadYaml.name,
        description: squadYaml.description,
        icon: squadYaml.icon,
        version: squadYaml.version,
        category: squadYaml.category,
        tags: squadYaml.tags ?? [],
        agents,
        executionCount: stats.count,
        lastRunAt: stats.lastRunAt,
        state,
      });
    }

    return results;
  }

  async getRules(): Promise<any[]> {
    return [];
  }

  async getExecutions(): Promise<any[]> {
    return [];
  }

  async getConfig(): Promise<any> {
    return { env: [], mcps: [] };
  }
}
```

- [ ] Reiniciar backend e testar:

```bash
curl http://localhost:3002/admin/squads
```

Saída esperada: array JSON com os squads encontrados (ou `[]` se `squads/` não existir ainda).

- [ ] Commit:

```bash
git add src/modules/admin/admin.service.ts
git commit -m "feat(admin): implement GET /admin/squads with filesystem + Supabase"
```

---

## Task 3: Backend — GET /admin/rules

### Arquivos envolvidos

- `src/modules/admin/admin.service.ts` — MODIFICADO
- `src/core/rules-engine/rules-engine.service.ts` — LIDO (sem modificações)

### Contexto — regras reais do RulesEngineService

O `RulesEngineService` em `src/core/rules-engine/rules-engine.service.ts` avalia três padrões de regra no campo `rawRules`:

| ruleId  | action             | criterion                                              |
|---------|--------------------|--------------------------------------------------------|
| `01-01` | `BLOCK`            | `pipeline_status = "blocked"`                          |
| `01-02` | `REQUIRE_TRAINING` | `physical_inventory_required = true`                   |
| `01-03` | `BLOCK`            | `go-live é bloqueado quando pipeline_status = "blocked"` |

O catálogo é mantido como constante estática dentro de `AdminService`.

### Implementação completa de `getRules()`

- [ ] Adicionar a interface `RuleCatalogEntry` no topo de `src/modules/admin/admin.service.ts` (junto com as outras interfaces):

```ts
interface RuleCatalogEntry {
  ruleId: string;
  action: 'BLOCK' | 'REQUIRE_TRAINING' | 'PASS';
  criterion: string;
}

interface RuleResponse {
  ruleId: string;
  action: 'BLOCK' | 'REQUIRE_TRAINING' | 'PASS';
  criterion: string;
  triggerCount: number;
}
```

- [ ] Adicionar a constante do catálogo dentro da classe `AdminService` (como propriedade privada estática ou campo de classe), e substituir o stub `getRules()`:

```ts
private readonly RULE_CATALOG: RuleCatalogEntry[] = [
  {
    ruleId: '01-01',
    action: 'BLOCK',
    criterion: 'pipeline_status = "blocked"',
  },
  {
    ruleId: '01-02',
    action: 'REQUIRE_TRAINING',
    criterion: 'physical_inventory_required = true',
  },
  {
    ruleId: '01-03',
    action: 'BLOCK',
    criterion: 'go-live é bloqueado quando pipeline_status = "blocked"',
  },
];

async getRules(): Promise<RuleResponse[]> {
  const results: RuleResponse[] = [];

  for (const rule of this.RULE_CATALOG) {
    // Count agent_outputs rows where raw_rules contains the rule ID
    const { count } = await this.supabase.db
      .from('agent_outputs')
      .select('id', { count: 'exact', head: true })
      .ilike('raw_rules', `%RULE ${rule.ruleId}%`);

    results.push({
      ruleId: rule.ruleId,
      action: rule.action,
      criterion: rule.criterion,
      triggerCount: count ?? 0,
    });
  }

  return results;
}
```

- [ ] Reiniciar backend e testar:

```bash
curl http://localhost:3002/admin/rules
```

Saída esperada:

```json
[
  { "ruleId": "01-01", "action": "BLOCK", "criterion": "pipeline_status = \"blocked\"", "triggerCount": 0 },
  { "ruleId": "01-02", "action": "REQUIRE_TRAINING", "criterion": "physical_inventory_required = true", "triggerCount": 0 },
  { "ruleId": "01-03", "action": "BLOCK", "criterion": "go-live é bloqueado quando pipeline_status = \"blocked\"", "triggerCount": 0 }
]
```

Os `triggerCount` serão maiores que 0 se já houver dados no Supabase.

- [ ] Commit:

```bash
git add src/modules/admin/admin.service.ts
git commit -m "feat(admin): implement GET /admin/rules with Supabase trigger counts"
```

---

## Task 4: Backend — GET /admin/executions

### Arquivos envolvidos

- `src/modules/admin/admin.service.ts` — MODIFICADO

### Implementação completa de `getExecutions()`

- [ ] Adicionar as interfaces de response no topo de `src/modules/admin/admin.service.ts`:

```ts
interface AgentOutputRow {
  id: string;
  agent_id: string;
  markdown_output: string;
  json_output: Record<string, unknown>;
  raw_rules: string;
  created_at: string;
}

interface ExecutionRow {
  id: string;
  client_name: string;
  squad: string;
  status: string;
  started_at: string;
  finished_at: string | null;
  project_id: string | null;
  agent_outputs: AgentOutputRow[];
}

interface AgentOutputResponse {
  id: string;
  agentId: string;
  markdownOutput: string;
  jsonOutput: Record<string, unknown>;
  rawRules: string;
  createdAt: string;
}

interface ExecutionResponse {
  id: string;
  clientName: string;
  squad: string;
  status: string;
  startedAt: string;
  finishedAt: string | null;
  projectId: string | null;
  outputs: AgentOutputResponse[];
}
```

- [ ] Substituir o stub `getExecutions()`:

```ts
async getExecutions(): Promise<ExecutionResponse[]> {
  const { data, error } = await this.supabase.db
    .from('pipeline_executions')
    .select(`
      id,
      client_name,
      squad,
      status,
      started_at,
      finished_at,
      project_id,
      agent_outputs (
        id,
        agent_id,
        markdown_output,
        json_output,
        raw_rules,
        created_at
      )
    `)
    .order('started_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as ExecutionRow[]).map((row) => ({
    id: row.id,
    clientName: row.client_name,
    squad: row.squad,
    status: row.status,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    projectId: row.project_id,
    outputs: (row.agent_outputs ?? []).map((o) => ({
      id: o.id,
      agentId: o.agent_id,
      markdownOutput: o.markdown_output,
      jsonOutput: o.json_output,
      rawRules: o.raw_rules,
      createdAt: o.created_at,
    })),
  }));
}
```

- [ ] Reiniciar backend e testar:

```bash
curl http://localhost:3002/admin/executions
```

Saída esperada: array JSON com execuções e seus `outputs` aninhados, ordenados por `startedAt` decrescente (ou `[]` se não houver dados).

- [ ] Commit:

```bash
git add src/modules/admin/admin.service.ts
git commit -m "feat(admin): implement GET /admin/executions with nested agent_outputs"
```

---

## Task 5: Backend — GET /admin/config

### Arquivos envolvidos

- `src/modules/admin/admin.service.ts` — MODIFICADO

### Implementação completa de `getConfig()`

- [ ] Adicionar as interfaces no topo de `src/modules/admin/admin.service.ts`:

```ts
interface EnvVarResponse {
  key: string;
  value: string;
}

interface McpToolResponse {
  name: string;
  description: string;
}

interface McpResponse {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  tools: McpToolResponse[];
}

interface ConfigResponse {
  env: EnvVarResponse[];
  mcps: McpResponse[];
}

interface McpYaml {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  tools: Array<{ name: string; description: string }>;
}
```

- [ ] Substituir o stub `getConfig()`:

```ts
async getConfig(): Promise<ConfigResponse> {
  // Sensitive key patterns — case-insensitive check on variable name
  const SENSITIVE_PATTERNS = ['SECRET', 'KEY', 'TOKEN', 'PASSWORD', 'PASS'];
  const MASKED_VALUE = '••••••••';

  // Internal Node/npm prefixes to filter out
  const FILTERED_PREFIXES = ['npm_', 'NVM_', 'YARN_'];
  const FILTERED_EXACT = ['_', 'SHLVL', 'OLDPWD', 'PWD', 'INIT_CWD'];

  const env: EnvVarResponse[] = Object.entries(process.env)
    .filter(([key]) => {
      if (FILTERED_EXACT.includes(key)) return false;
      if (FILTERED_PREFIXES.some((prefix) => key.startsWith(prefix))) return false;
      return true;
    })
    .map(([key, value]) => {
      const upperKey = key.toUpperCase();
      const isSensitive = SENSITIVE_PATTERNS.some((pattern) => upperKey.includes(pattern));
      return {
        key,
        value: isSensitive ? MASKED_VALUE : (value ?? ''),
      };
    })
    .sort((a, b) => a.key.localeCompare(b.key));

  // Read mcps/*.mcp.yaml relative to project root
  const mcpsDir = path.resolve(__dirname, '../../../../mcps');
  const mcps: McpResponse[] = [];

  if (fs.existsSync(mcpsDir)) {
    const mcpFiles = fs.readdirSync(mcpsDir)
      .filter((f) => f.endsWith('.mcp.yaml'));

    for (const file of mcpFiles) {
      const raw = fs.readFileSync(path.join(mcpsDir, file), 'utf-8');
      const parsed = yaml.load(raw) as McpYaml;
      mcps.push({
        id: parsed.id,
        name: parsed.name,
        description: parsed.description,
        category: parsed.category,
        icon: parsed.icon,
        tools: (parsed.tools ?? []).map((t) => ({
          name: t.name,
          description: t.description,
        })),
      });
    }
  }

  return { env, mcps };
}
```

- [ ] Reiniciar backend e testar:

```bash
curl http://localhost:3002/admin/config
```

Saída esperada: objeto JSON com `env` (array de `{key, value}` com secrets mascarados) e `mcps` (array de MCPs lidos de `mcps/*.mcp.yaml`, ou `[]`).

Verificar que variáveis como `SUPABASE_KEY` aparecem com valor `••••••••`.

- [ ] Commit:

```bash
git add src/modules/admin/admin.service.ts
git commit -m "feat(admin): implement GET /admin/config with env masking and MCP yaml parsing"
```

---

## Task 6: Frontend — hooks (useSquads, useRules, useExecutions, useConfig)

### Arquivos a criar

- `src/frontend/src/hooks/useSquads.ts`
- `src/frontend/src/hooks/useRules.ts`
- `src/frontend/src/hooks/useExecutions.ts`
- `src/frontend/src/hooks/useConfig.ts`

Todos seguem o padrão exato de `useProjects.ts`: `useCallback` + `useEffect`, `useState` triplo (`data`, `loading`, `error`).

### Criar `src/frontend/src/hooks/useSquads.ts`

- [ ] Criar o arquivo com o seguinte conteúdo:

```ts
import { useCallback, useEffect, useState } from 'react';

export interface SquadAgent {
  id: string;
  name: string;
  icon: string;
  status: string;
  stepIndex: number;
  message: string;
}

export interface Squad {
  code: string;
  name: string;
  description: string;
  icon: string;
  version: string;
  category: string;
  tags: string[];
  agents: SquadAgent[];
  executionCount: number;
  lastRunAt: string | null;
  state: {
    status: string;
    step: { current: number; total: number; label: string };
    startedAt: string;
    updatedAt: string;
  } | null;
}

export function useSquads() {
  const [squads, setSquads] = useState<Squad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await window.fetch('/admin/squads');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: Squad[] = await res.json();
      setSquads(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetch(); }, [fetch]);

  return { squads, loading, error, refetch: fetch };
}
```

### Criar `src/frontend/src/hooks/useRules.ts`

- [ ] Criar o arquivo com o seguinte conteúdo:

```ts
import { useCallback, useEffect, useState } from 'react';

export interface Rule {
  ruleId: string;
  action: 'BLOCK' | 'REQUIRE_TRAINING' | 'PASS';
  criterion: string;
  triggerCount: number;
}

export function useRules() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await window.fetch('/admin/rules');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: Rule[] = await res.json();
      setRules(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetch(); }, [fetch]);

  return { rules, loading, error };
}
```

### Criar `src/frontend/src/hooks/useExecutions.ts`

- [ ] Criar o arquivo com o seguinte conteúdo:

```ts
import { useCallback, useEffect, useState } from 'react';

export interface AgentOutput {
  id: string;
  agentId: string;
  markdownOutput: string;
  jsonOutput: Record<string, unknown>;
  rawRules: string;
  createdAt: string;
}

export interface Execution {
  id: string;
  clientName: string;
  squad: string;
  status: string;
  startedAt: string;
  finishedAt: string | null;
  projectId: string | null;
  outputs: AgentOutput[];
}

export function useExecutions() {
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await window.fetch('/admin/executions');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: Execution[] = await res.json();
      setExecutions(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetch(); }, [fetch]);

  return { executions, loading, error };
}
```

### Criar `src/frontend/src/hooks/useConfig.ts`

- [ ] Criar o arquivo com o seguinte conteúdo:

```ts
import { useCallback, useEffect, useState } from 'react';

export interface EnvVar {
  key: string;
  value: string;
}

export interface McpTool {
  name: string;
  description: string;
}

export interface Mcp {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  tools: McpTool[];
}

export interface AdminConfig {
  env: EnvVar[];
  mcps: Mcp[];
}

export function useConfig() {
  const [config, setConfig] = useState<AdminConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await window.fetch('/admin/config');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: AdminConfig = await res.json();
      setConfig(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetch(); }, [fetch]);

  return { config, loading, error };
}
```

- [ ] Commit:

```bash
git add src/frontend/src/hooks/useSquads.ts src/frontend/src/hooks/useRules.ts src/frontend/src/hooks/useExecutions.ts src/frontend/src/hooks/useConfig.ts
git commit -m "feat(admin): add 4 data hooks (useSquads, useRules, useExecutions, useConfig)"
```

---

## Task 7: Frontend — AdminSidebar + AdminPage scaffold

### Arquivos a criar/modificar

- `src/frontend/src/components/admin/AdminSidebar.tsx` — NOVO
- `src/frontend/src/pages/AdminPage.tsx` — NOVO
- `src/frontend/src/App.tsx` — MODIFICADO

### Criar `src/frontend/src/components/admin/AdminSidebar.tsx`

- [ ] Criar o arquivo com o seguinte conteúdo:

```tsx
export type AdminSection = 'squads' | 'rules' | 'executions' | 'config';

interface NavItem {
  id: AdminSection;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'squads', label: 'Squads & Agentes' },
  { id: 'rules', label: 'Regras' },
  { id: 'executions', label: 'Execuções' },
  { id: 'config', label: 'Configurações' },
];

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
}

export default function AdminSidebar({ activeSection, onSelectSection }: AdminSidebarProps) {
  return (
    <nav
      style={{
        width: 220,
        flexShrink: 0,
        height: '100vh',
        overflowY: 'auto',
        borderRight: '1px solid var(--color-border)',
        background: 'var(--color-surface-page)',
        display: 'flex',
        flexDirection: 'column',
        paddingTop: 'var(--spacing-4)',
      }}
    >
      <p
        style={{
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--color-text-muted)',
          padding: '0 var(--spacing-4) var(--spacing-2)',
        }}
      >
        Admin
      </p>

      {NAV_ITEMS.map((item) => {
        const isActive = item.id === activeSection;
        return (
          <button
            key={item.id}
            onClick={() => onSelectSection(item.id)}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'left',
              padding: 'var(--spacing-2) var(--spacing-4)',
              background: isActive ? 'var(--color-brand-dim)' : 'transparent',
              color: isActive ? 'var(--color-brand)' : 'var(--color-text-secondary)',
              borderLeft: isActive ? '2px solid var(--color-brand)' : '2px solid transparent',
              border: 'none',
              borderLeftWidth: 2,
              borderLeftStyle: 'solid',
              borderLeftColor: isActive ? 'var(--color-brand)' : 'transparent',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: isActive ? 600 : 400,
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-surface-hover)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
              }
            }}
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
```

### Criar `src/frontend/src/pages/AdminPage.tsx`

- [ ] Criar o arquivo com o seguinte conteúdo (os painéis de detalhe serão importados nas Tasks 8–11; use placeholders `<p>` temporários):

```tsx
import { useState } from 'react';
import AdminSidebar, { AdminSection } from '../components/admin/AdminSidebar';

export default function AdminPage() {
  const [activeSection, setActiveSection] = useState<AdminSection>('squads');

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--color-surface-page)' }}>
      <AdminSidebar activeSection={activeSection} onSelectSection={setActiveSection} />

      <main
        style={{
          flex: 1,
          overflowY: 'auto',
          background: 'var(--color-surface-page)',
          padding: 'var(--spacing-6)',
        }}
      >
        {activeSection === 'squads' && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Squads — em implementação (Task 8)</p>
        )}
        {activeSection === 'rules' && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Regras — em implementação (Task 9)</p>
        )}
        {activeSection === 'executions' && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Execuções — em implementação (Task 10)</p>
        )}
        {activeSection === 'config' && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Config — em implementação (Task 11)</p>
        )}
      </main>
    </div>
  );
}
```

### Modificar `src/frontend/src/App.tsx`

- [ ] Substituir o conteúdo de `src/frontend/src/App.tsx`:

```tsx
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ConsultorPage from './pages/ConsultorPage';
import ClientePage from './pages/ClientePage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/consultor" replace />} />
        <Route path="/consultor" element={<ConsultorPage />} />
        <Route path="/cliente/:projectId" element={<ClientePage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] Testar navegando para `http://localhost:5173/admin` — deve exibir a sidebar com 4 itens de navegação e o painel direito com texto de placeholder.

- [ ] Commit:

```bash
git add src/frontend/src/components/admin/AdminSidebar.tsx src/frontend/src/pages/AdminPage.tsx src/frontend/src/App.tsx
git commit -m "feat(admin): add AdminSidebar, AdminPage scaffold and /admin route"
```

---

## Task 8: Frontend — SquadList + SquadDetail

### Arquivos a criar

- `src/frontend/src/components/admin/SquadList.tsx`
- `src/frontend/src/components/admin/SquadDetail.tsx`

E modificar `src/frontend/src/pages/AdminPage.tsx` para usar os componentes reais.

### Criar `src/frontend/src/components/admin/SquadList.tsx`

- [ ] Criar o arquivo com o seguinte conteúdo:

```tsx
import { Squad } from '../../hooks/useSquads';

const STATUS_COLORS: Record<string, string> = {
  running: 'var(--color-status-running)',
  done: 'var(--color-status-approved)',
  approved: 'var(--color-status-approved)',
  blocked: 'var(--color-status-blocked)',
  idle: 'var(--color-status-idle)',
};

function getStatusColor(status: string): string {
  return STATUS_COLORS[status] ?? 'var(--color-status-idle)';
}

interface SquadListProps {
  squads: Squad[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
}

export default function SquadList({ squads, selectedCode, onSelect }: SquadListProps) {
  if (squads.length === 0) {
    return (
      <div
        style={{
          width: 200,
          flexShrink: 0,
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'var(--spacing-4)',
        }}
      >
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13, textAlign: 'center' }}>
          Nenhum squad encontrado
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 200,
        flexShrink: 0,
        borderRight: '1px solid var(--color-border)',
        overflowY: 'auto',
        height: '100%',
      }}
    >
      {squads.map((squad) => {
        const isSelected = squad.code === selectedCode;
        const stateStatus = squad.state?.status ?? 'idle';
        const color = getStatusColor(stateStatus);

        return (
          <button
            key={squad.code}
            onClick={() => onSelect(squad.code)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              width: '100%',
              textAlign: 'left',
              padding: 'var(--spacing-3) var(--spacing-4)',
              background: isSelected ? 'var(--color-surface-card)' : 'transparent',
              borderLeft: isSelected ? '2px solid var(--color-brand)' : '2px solid transparent',
              border: 'none',
              borderLeftWidth: 2,
              borderLeftStyle: 'solid',
              borderLeftColor: isSelected ? 'var(--color-brand)' : 'transparent',
              cursor: 'pointer',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 14 }}>{squad.icon}</span>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--color-text-primary)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {squad.name}
              </span>
            </span>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>
              {squad.code}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 11,
                color,
                fontWeight: 500,
              }}
            >
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: color,
                  flexShrink: 0,
                }}
              />
              {stateStatus}
            </span>
          </button>
        );
      })}
    </div>
  );
}
```

### Criar `src/frontend/src/components/admin/SquadDetail.tsx`

- [ ] Criar o arquivo com o seguinte conteúdo:

```tsx
import { Squad, SquadAgent } from '../../hooks/useSquads';

const STATUS_COLORS: Record<string, string> = {
  running: 'var(--color-status-running)',
  done: 'var(--color-status-approved)',
  approved: 'var(--color-status-approved)',
  blocked: 'var(--color-status-blocked)',
  idle: 'var(--color-status-idle)',
};

function getStatusColor(status: string): string {
  return STATUS_COLORS[status] ?? 'var(--color-status-idle)';
}

function formatDate(isoStr: string | null): string {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface TagChipsProps {
  tags: string[];
}

function TagChips({ tags }: TagChipsProps) {
  const MAX_VISIBLE = 3;
  const visible = tags.slice(0, MAX_VISIBLE);
  const overflow = tags.length - MAX_VISIBLE;

  return (
    <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
      {visible.map((tag) => (
        <span
          key={tag}
          style={{
            background: 'var(--color-brand-dim)',
            color: 'var(--color-brand)',
            borderRadius: 'var(--radius-full)',
            padding: '2px var(--spacing-2)',
            fontSize: 11,
            fontWeight: 500,
          }}
        >
          {tag}
        </span>
      ))}
      {overflow > 0 && (
        <span
          style={{
            background: 'var(--color-brand-dim)',
            color: 'var(--color-brand)',
            borderRadius: 'var(--radius-full)',
            padding: '2px var(--spacing-2)',
            fontSize: 11,
            fontWeight: 500,
          }}
        >
          +{overflow}
        </span>
      )}
    </span>
  );
}

interface AgentRowProps {
  agent: SquadAgent;
  squadTags: string[];
}

function AgentRow({ agent, squadTags }: AgentRowProps) {
  const color = getStatusColor(agent.status);
  return (
    <tr>
      <td
        style={{
          padding: 'var(--spacing-2) var(--spacing-4)',
          color: 'var(--color-text-primary)',
          fontSize: 13,
        }}
      >
        {agent.name}
      </td>
      <td
        style={{
          padding: 'var(--spacing-2) var(--spacing-4)',
          color: 'var(--color-text-muted)',
          fontSize: 12,
          fontFamily: 'monospace',
        }}
      >
        {agent.id}
      </td>
      <td style={{ padding: 'var(--spacing-2) var(--spacing-4)' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 11,
            color,
            fontWeight: 600,
            background: `${color}22`,
            border: `1px solid ${color}44`,
            borderRadius: 'var(--radius-full)',
            padding: '2px 8px',
          }}
        >
          <span
            style={{
              width: 5,
              height: 5,
              borderRadius: '50%',
              background: color,
              flexShrink: 0,
            }}
          />
          {agent.status}
        </span>
      </td>
      <td style={{ padding: 'var(--spacing-2) var(--spacing-4)' }}>
        <TagChips tags={squadTags} />
      </td>
    </tr>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
}

function StatCard({ label, value }: StatCardProps) {
  return (
    <div
      style={{
        background: 'var(--color-surface-card)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--spacing-4)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-2)',
        flex: 1,
      }}
    >
      <span style={{ fontSize: 11, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </span>
      <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-text-primary)' }}>
        {value}
      </span>
    </div>
  );
}

interface SquadDetailProps {
  squad: Squad;
}

export default function SquadDetail({ squad }: SquadDetailProps) {
  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--spacing-6)' }}>
      {/* Header */}
      <div style={{ marginBottom: 'var(--spacing-6)' }}>
        <h2
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-2)',
            fontSize: 20,
            fontWeight: 700,
            color: 'var(--color-text-primary)',
            margin: 0,
          }}
        >
          <span>{squad.icon}</span>
          {squad.name}
        </h2>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: 'var(--spacing-2) 0 0' }}>
          {squad.description}
        </p>
      </div>

      {/* Stats cards */}
      <div style={{ display: 'flex', gap: 'var(--spacing-4)', marginBottom: 'var(--spacing-6)' }}>
        <StatCard label="Total de agentes" value={squad.agents.length} />
        <StatCard label="Execuções registradas" value={squad.executionCount} />
        <StatCard label="Último run" value={formatDate(squad.lastRunAt)} />
      </div>

      {/* Agents table */}
      <div
        style={{
          background: 'var(--color-surface-card)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          overflow: 'hidden',
        }}
      >
        <p
          style={{
            fontSize: 12,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--color-text-muted)',
            padding: 'var(--spacing-3) var(--spacing-4)',
            borderBottom: '1px solid var(--color-border)',
            margin: 0,
          }}
        >
          Agentes
        </p>
        {squad.agents.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13, padding: 'var(--spacing-4)', margin: 0 }}>
            Nenhum agente registrado.
          </p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Nome', 'Role', 'Status', 'Tags'].map((col) => (
                  <th
                    key={col}
                    style={{
                      textAlign: 'left',
                      padding: 'var(--spacing-2) var(--spacing-4)',
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--color-text-muted)',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {squad.agents.map((agent, idx) => (
                <tr
                  key={agent.id}
                  style={{
                    background: idx % 2 === 0 ? 'transparent' : 'var(--color-surface-card)',
                  }}
                >
                  <td style={{ padding: 'var(--spacing-2) var(--spacing-4)', color: 'var(--color-text-primary)', fontSize: 13 }}>
                    {agent.name}
                  </td>
                  <td style={{ padding: 'var(--spacing-2) var(--spacing-4)', color: 'var(--color-text-muted)', fontSize: 12, fontFamily: 'monospace' }}>
                    {agent.id}
                  </td>
                  <td style={{ padding: 'var(--spacing-2) var(--spacing-4)' }}>
                    {(() => {
                      const color = getStatusColor(agent.status);
                      return (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 11,
                            color,
                            fontWeight: 600,
                            background: `${color}22`,
                            border: `1px solid ${color}44`,
                            borderRadius: 'var(--radius-full)',
                            padding: '2px 8px',
                          }}
                        >
                          <span style={{ width: 5, height: 5, borderRadius: '50%', background: color, flexShrink: 0 }} />
                          {agent.status}
                        </span>
                      );
                    })()}
                  </td>
                  <td style={{ padding: 'var(--spacing-2) var(--spacing-4)' }}>
                    <TagChips tags={squad.tags} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
```

### Atualizar `src/frontend/src/pages/AdminPage.tsx` — seção squads

- [ ] Substituir o conteúdo de `src/frontend/src/pages/AdminPage.tsx` pela versão com `SquadList` e `SquadDetail` integrados (os outros painéis permanecem como placeholder até Tasks 9–11):

```tsx
import { useEffect, useState } from 'react';
import AdminSidebar, { AdminSection } from '../components/admin/AdminSidebar';
import SquadList from '../components/admin/SquadList';
import SquadDetail from '../components/admin/SquadDetail';
import { useSquads } from '../hooks/useSquads';

export default function AdminPage() {
  const [activeSection, setActiveSection] = useState<AdminSection>('squads');
  const { squads, loading: squadsLoading, error: squadsError } = useSquads();
  const [selectedSquadCode, setSelectedSquadCode] = useState<string | null>(null);

  // Pre-select first squad when list loads
  useEffect(() => {
    if (squads.length > 0 && selectedSquadCode === null) {
      setSelectedSquadCode(squads[0].code);
    }
  }, [squads, selectedSquadCode]);

  const selectedSquad = squads.find((s) => s.code === selectedSquadCode) ?? null;

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--color-surface-page)' }}>
      <AdminSidebar activeSection={activeSection} onSelectSection={setActiveSection} />

      <main
        style={{
          flex: 1,
          overflowY: activeSection !== 'squads' ? 'auto' : 'hidden',
          background: 'var(--color-surface-page)',
          display: 'flex',
          flexDirection: activeSection === 'squads' ? 'row' : 'column',
        }}
      >
        {activeSection === 'squads' && (
          <>
            {squadsLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</p>
              </div>
            ) : squadsError ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <p style={{ color: 'var(--color-status-blocked)', fontSize: 13 }}>Erro: {squadsError}</p>
              </div>
            ) : (
              <>
                <SquadList
                  squads={squads}
                  selectedCode={selectedSquadCode}
                  onSelect={setSelectedSquadCode}
                />
                {selectedSquad ? (
                  <SquadDetail squad={selectedSquad} />
                ) : (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
                      Selecione um squad para ver os detalhes
                    </p>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {activeSection === 'rules' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Regras — em implementação (Task 9)</p>
          </div>
        )}

        {activeSection === 'executions' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Execuções — em implementação (Task 10)</p>
          </div>
        )}

        {activeSection === 'config' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Config — em implementação (Task 11)</p>
          </div>
        )}
      </main>
    </div>
  );
}
```

- [ ] Commit:

```bash
git add src/frontend/src/components/admin/SquadList.tsx src/frontend/src/components/admin/SquadDetail.tsx src/frontend/src/pages/AdminPage.tsx
git commit -m "feat(admin): add SquadList and SquadDetail components, wire into AdminPage"
```

---

## Task 9: Frontend — RulesList

### Arquivos a criar

- `src/frontend/src/components/admin/RulesList.tsx`

E atualizar `src/frontend/src/pages/AdminPage.tsx` para usar o componente real.

### Criar `src/frontend/src/components/admin/RulesList.tsx`

- [ ] Criar o arquivo com o seguinte conteúdo:

```tsx
import { useRules, Rule } from '../../hooks/useRules';

const ACTION_COLORS: Record<string, string> = {
  BLOCK: 'var(--color-status-blocked)',
  REQUIRE_TRAINING: 'var(--color-status-running)',
  PASS: 'var(--color-brand)',
};

function getActionColor(action: string): string {
  return ACTION_COLORS[action] ?? 'var(--color-text-muted)';
}

export default function RulesList() {
  const { rules, loading, error } = useRules();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-8)' }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-8)' }}>
        <p style={{ color: 'var(--color-status-blocked)', fontSize: 13 }}>Erro: {error}</p>
      </div>
    );
  }

  if (rules.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-8)' }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Nenhuma regra encontrada.</p>
      </div>
    );
  }

  return (
    <div>
      <h2
        style={{
          fontSize: 16,
          fontWeight: 700,
          color: 'var(--color-text-primary)',
          marginBottom: 'var(--spacing-4)',
        }}
      >
        Regras do Rules Engine
      </h2>

      <div
        style={{
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface-card)' }}>
              {['Rule ID', 'Ação', 'Critério', 'Vezes disparada'].map((col) => (
                <th
                  key={col}
                  style={{
                    textAlign: 'left',
                    padding: 'var(--spacing-3) var(--spacing-4)',
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--color-text-muted)',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rules.map((rule: Rule, idx: number) => {
              const actionColor = getActionColor(rule.action);
              return (
                <tr
                  key={rule.ruleId}
                  style={{
                    background: idx % 2 === 0 ? 'var(--color-surface-page)' : 'var(--color-surface-card)',
                  }}
                >
                  <td
                    style={{
                      padding: 'var(--spacing-3) var(--spacing-4)',
                      fontSize: 13,
                      fontFamily: 'monospace',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {rule.ruleId}
                  </td>
                  <td style={{ padding: 'var(--spacing-3) var(--spacing-4)' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 11,
                        fontWeight: 700,
                        color: actionColor,
                        background: `${actionColor}22`,
                        border: `1px solid ${actionColor}44`,
                        borderRadius: 'var(--radius-full)',
                        padding: '2px 8px',
                      }}
                    >
                      {rule.action}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: 'var(--spacing-3) var(--spacing-4)',
                      fontSize: 13,
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {rule.criterion}
                  </td>
                  <td
                    style={{
                      padding: 'var(--spacing-3) var(--spacing-4)',
                      fontSize: 13,
                      color: rule.triggerCount === 0
                        ? 'var(--color-text-muted)'
                        : 'var(--color-text-primary)',
                      fontWeight: rule.triggerCount > 0 ? 600 : 400,
                    }}
                  >
                    {rule.triggerCount}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

### Atualizar `src/frontend/src/pages/AdminPage.tsx` — seção rules

- [ ] Adicionar o import de `RulesList` e substituir o placeholder da seção `rules` pelo componente real. O arquivo completo atualizado:

```tsx
import { useEffect, useState } from 'react';
import AdminSidebar, { AdminSection } from '../components/admin/AdminSidebar';
import SquadList from '../components/admin/SquadList';
import SquadDetail from '../components/admin/SquadDetail';
import RulesList from '../components/admin/RulesList';
import { useSquads } from '../hooks/useSquads';

export default function AdminPage() {
  const [activeSection, setActiveSection] = useState<AdminSection>('squads');
  const { squads, loading: squadsLoading, error: squadsError } = useSquads();
  const [selectedSquadCode, setSelectedSquadCode] = useState<string | null>(null);

  useEffect(() => {
    if (squads.length > 0 && selectedSquadCode === null) {
      setSelectedSquadCode(squads[0].code);
    }
  }, [squads, selectedSquadCode]);

  const selectedSquad = squads.find((s) => s.code === selectedSquadCode) ?? null;

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--color-surface-page)' }}>
      <AdminSidebar activeSection={activeSection} onSelectSection={setActiveSection} />

      <main
        style={{
          flex: 1,
          overflowY: activeSection !== 'squads' ? 'auto' : 'hidden',
          background: 'var(--color-surface-page)',
          display: 'flex',
          flexDirection: activeSection === 'squads' ? 'row' : 'column',
        }}
      >
        {activeSection === 'squads' && (
          <>
            {squadsLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</p>
              </div>
            ) : squadsError ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <p style={{ color: 'var(--color-status-blocked)', fontSize: 13 }}>Erro: {squadsError}</p>
              </div>
            ) : (
              <>
                <SquadList
                  squads={squads}
                  selectedCode={selectedSquadCode}
                  onSelect={setSelectedSquadCode}
                />
                {selectedSquad ? (
                  <SquadDetail squad={selectedSquad} />
                ) : (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
                      Selecione um squad para ver os detalhes
                    </p>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {activeSection === 'rules' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <RulesList />
          </div>
        )}

        {activeSection === 'executions' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Execuções — em implementação (Task 10)</p>
          </div>
        )}

        {activeSection === 'config' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Config — em implementação (Task 11)</p>
          </div>
        )}
      </main>
    </div>
  );
}
```

- [ ] Commit:

```bash
git add src/frontend/src/components/admin/RulesList.tsx src/frontend/src/pages/AdminPage.tsx
git commit -m "feat(admin): add RulesList component, wire into AdminPage"
```

---

## Task 10: Frontend — ExecutionsList

### Arquivos a criar

- `src/frontend/src/components/admin/ExecutionsList.tsx`

E atualizar `src/frontend/src/pages/AdminPage.tsx` para usar o componente real.

### Criar `src/frontend/src/components/admin/ExecutionsList.tsx`

- [ ] Criar o arquivo com o seguinte conteúdo:

```tsx
import { useState } from 'react';
import { useExecutions, Execution, AgentOutput } from '../../hooks/useExecutions';

const STATUS_COLORS: Record<string, string> = {
  running: 'var(--color-status-running)',
  done: 'var(--color-status-approved)',
  approved: 'var(--color-status-approved)',
  blocked: 'var(--color-status-blocked)',
  failed: 'var(--color-status-blocked)',
  idle: 'var(--color-status-idle)',
};

function getStatusColor(status: string): string {
  return STATUS_COLORS[status] ?? 'var(--color-status-idle)';
}

function formatDateTime(isoStr: string): string {
  const d = new Date(isoStr);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

function formatDuration(startedAt: string, finishedAt: string | null): string {
  if (!finishedAt) return 'em execução';
  const startMs = new Date(startedAt).getTime();
  const endMs = new Date(finishedAt).getTime();
  const diffSec = Math.max(0, Math.floor((endMs - startMs) / 1000));
  const minutes = Math.floor(diffSec / 60);
  const seconds = diffSec % 60;
  return `${minutes}m ${seconds}s`;
}

interface AgentOutputPanelProps {
  output: AgentOutput;
}

function AgentOutputPanel({ output }: AgentOutputPanelProps) {
  const [jsonExpanded, setJsonExpanded] = useState(false);

  return (
    <div
      style={{
        borderBottom: '1px solid var(--color-border)',
        padding: 'var(--spacing-3) var(--spacing-4)',
      }}
    >
      <p
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: 'var(--color-text-secondary)',
          marginBottom: 'var(--spacing-2)',
          fontFamily: 'monospace',
        }}
      >
        {output.agentId}
      </p>

      {output.markdownOutput && (
        <pre
          style={{
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontSize: 12,
            color: 'var(--color-text-primary)',
            background: 'var(--color-surface-card)',
            borderRadius: 'var(--radius-sm)',
            padding: 'var(--spacing-3)',
            margin: '0 0 var(--spacing-2)',
          }}
        >
          {output.markdownOutput}
        </pre>
      )}

      <button
        onClick={() => setJsonExpanded((prev) => !prev)}
        style={{
          background: 'transparent',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--color-text-secondary)',
          fontSize: 11,
          cursor: 'pointer',
          padding: '2px var(--spacing-2)',
          marginBottom: jsonExpanded ? 'var(--spacing-2)' : 0,
        }}
      >
        {jsonExpanded ? 'Ocultar JSON' : 'Ver JSON'}
      </button>

      {jsonExpanded && (
        <pre
          style={{
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontSize: 11,
            color: 'var(--color-text-muted)',
            background: 'var(--color-surface-card)',
            borderRadius: 'var(--radius-sm)',
            padding: 'var(--spacing-3)',
            margin: 0,
          }}
        >
          {JSON.stringify(output.jsonOutput, null, 2)}
        </pre>
      )}
    </div>
  );
}

interface ExecutionRowProps {
  execution: Execution;
  isExpanded: boolean;
  onToggle: () => void;
}

function ExecutionRow({ execution, isExpanded, onToggle }: ExecutionRowProps) {
  const statusColor = getStatusColor(execution.status);

  return (
    <>
      <tr
        style={{ cursor: 'pointer' }}
        onClick={onToggle}
      >
        <td
          style={{
            padding: 'var(--spacing-3) var(--spacing-4)',
            fontSize: 12,
            fontFamily: 'monospace',
            color: 'var(--color-text-muted)',
          }}
        >
          {execution.id.slice(0, 8)}
        </td>
        <td style={{ padding: 'var(--spacing-3) var(--spacing-4)', fontSize: 13, color: 'var(--color-text-primary)' }}>
          {execution.clientName}
        </td>
        <td
          style={{
            padding: 'var(--spacing-3) var(--spacing-4)',
            fontSize: 12,
            fontFamily: 'monospace',
            color: 'var(--color-text-secondary)',
          }}
        >
          {execution.squad}
        </td>
        <td style={{ padding: 'var(--spacing-3) var(--spacing-4)' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11,
              fontWeight: 600,
              color: statusColor,
              background: `${statusColor}22`,
              border: `1px solid ${statusColor}44`,
              borderRadius: 'var(--radius-full)',
              padding: '2px 8px',
            }}
          >
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: statusColor, flexShrink: 0 }} />
            {execution.status}
          </span>
        </td>
        <td style={{ padding: 'var(--spacing-3) var(--spacing-4)', fontSize: 12, color: 'var(--color-text-secondary)' }}>
          {formatDuration(execution.startedAt, execution.finishedAt)}
        </td>
        <td style={{ padding: 'var(--spacing-3) var(--spacing-4)', fontSize: 12, color: 'var(--color-text-muted)' }}>
          {formatDateTime(execution.startedAt)}
        </td>
        <td style={{ padding: 'var(--spacing-3) var(--spacing-4)', fontSize: 11, color: 'var(--color-text-muted)' }}>
          {isExpanded ? '▲' : '▼'}
        </td>
      </tr>

      {isExpanded && (
        <tr>
          <td
            colSpan={7}
            style={{
              padding: 0,
              background: 'var(--color-surface-card)',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            {execution.outputs.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', fontSize: 12, padding: 'var(--spacing-4)', margin: 0 }}>
                Nenhuma saída de agente registrada.
              </p>
            ) : (
              execution.outputs.map((output) => (
                <AgentOutputPanel key={output.id} output={output} />
              ))
            )}
          </td>
        </tr>
      )}
    </>
  );
}

export default function ExecutionsList() {
  const { executions, loading, error } = useExecutions();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-8)' }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-8)' }}>
        <p style={{ color: 'var(--color-status-blocked)', fontSize: 13 }}>Erro: {error}</p>
      </div>
    );
  }

  if (executions.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-8)' }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Nenhuma execução registrada.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 'var(--spacing-4)' }}>
        Execuções
      </h2>

      <div
        style={{
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface-card)' }}>
              {['ID', 'Cliente', 'Squad', 'Status', 'Duração', 'Início', ''].map((col, i) => (
                <th
                  key={i}
                  style={{
                    textAlign: 'left',
                    padding: 'var(--spacing-3) var(--spacing-4)',
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--color-text-muted)',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {executions.map((execution) => (
              <ExecutionRow
                key={execution.id}
                execution={execution}
                isExpanded={expandedId === execution.id}
                onToggle={() => setExpandedId((prev) => (prev === execution.id ? null : execution.id))}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

### Atualizar `src/frontend/src/pages/AdminPage.tsx` — seção executions

- [ ] Adicionar o import de `ExecutionsList` e substituir o placeholder da seção `executions`. O arquivo completo atualizado:

```tsx
import { useEffect, useState } from 'react';
import AdminSidebar, { AdminSection } from '../components/admin/AdminSidebar';
import SquadList from '../components/admin/SquadList';
import SquadDetail from '../components/admin/SquadDetail';
import RulesList from '../components/admin/RulesList';
import ExecutionsList from '../components/admin/ExecutionsList';
import { useSquads } from '../hooks/useSquads';

export default function AdminPage() {
  const [activeSection, setActiveSection] = useState<AdminSection>('squads');
  const { squads, loading: squadsLoading, error: squadsError } = useSquads();
  const [selectedSquadCode, setSelectedSquadCode] = useState<string | null>(null);

  useEffect(() => {
    if (squads.length > 0 && selectedSquadCode === null) {
      setSelectedSquadCode(squads[0].code);
    }
  }, [squads, selectedSquadCode]);

  const selectedSquad = squads.find((s) => s.code === selectedSquadCode) ?? null;

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--color-surface-page)' }}>
      <AdminSidebar activeSection={activeSection} onSelectSection={setActiveSection} />

      <main
        style={{
          flex: 1,
          overflowY: activeSection !== 'squads' ? 'auto' : 'hidden',
          background: 'var(--color-surface-page)',
          display: 'flex',
          flexDirection: activeSection === 'squads' ? 'row' : 'column',
        }}
      >
        {activeSection === 'squads' && (
          <>
            {squadsLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</p>
              </div>
            ) : squadsError ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <p style={{ color: 'var(--color-status-blocked)', fontSize: 13 }}>Erro: {squadsError}</p>
              </div>
            ) : (
              <>
                <SquadList
                  squads={squads}
                  selectedCode={selectedSquadCode}
                  onSelect={setSelectedSquadCode}
                />
                {selectedSquad ? (
                  <SquadDetail squad={selectedSquad} />
                ) : (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
                      Selecione um squad para ver os detalhes
                    </p>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {activeSection === 'rules' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <RulesList />
          </div>
        )}

        {activeSection === 'executions' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <ExecutionsList />
          </div>
        )}

        {activeSection === 'config' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Config — em implementação (Task 11)</p>
          </div>
        )}
      </main>
    </div>
  );
}
```

- [ ] Commit:

```bash
git add src/frontend/src/components/admin/ExecutionsList.tsx src/frontend/src/pages/AdminPage.tsx
git commit -m "feat(admin): add ExecutionsList with expandable agent outputs, wire into AdminPage"
```

---

## Task 11: Frontend — ConfigPanel + build verification

### Arquivos a criar

- `src/frontend/src/components/admin/ConfigPanel.tsx`

E atualizar `src/frontend/src/pages/AdminPage.tsx` com a versão final completa.

### Criar `src/frontend/src/components/admin/ConfigPanel.tsx`

- [ ] Criar o arquivo com o seguinte conteúdo:

```tsx
import { useConfig, EnvVar, Mcp } from '../../hooks/useConfig';

interface EnvTableProps {
  envVars: EnvVar[];
}

function EnvTable({ envVars }: EnvTableProps) {
  return (
    <div
      style={{
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        marginBottom: 'var(--spacing-6)',
      }}
    >
      <p
        style={{
          fontSize: 12,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: 'var(--color-text-muted)',
          padding: 'var(--spacing-3) var(--spacing-4)',
          borderBottom: '1px solid var(--color-border)',
          margin: 0,
          background: 'var(--color-surface-card)',
        }}
      >
        Variáveis de Ambiente
      </p>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: 'var(--color-surface-card)' }}>
            {['Variável', 'Valor'].map((col) => (
              <th
                key={col}
                style={{
                  textAlign: 'left',
                  padding: 'var(--spacing-2) var(--spacing-4)',
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--color-text-muted)',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {envVars.map((envVar: EnvVar, idx: number) => (
            <tr
              key={envVar.key}
              style={{
                background: idx % 2 === 0 ? 'var(--color-surface-page)' : 'var(--color-surface-card)',
              }}
            >
              <td
                style={{
                  padding: 'var(--spacing-2) var(--spacing-4)',
                  fontSize: 12,
                  fontFamily: 'monospace',
                  color: 'var(--color-text-primary)',
                }}
              >
                {envVar.key}
              </td>
              <td
                style={{
                  padding: 'var(--spacing-2) var(--spacing-4)',
                  fontSize: 12,
                  fontFamily: 'monospace',
                  color: envVar.value === '••••••••'
                    ? 'var(--color-text-muted)'
                    : 'var(--color-text-secondary)',
                }}
              >
                {envVar.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface McpCardProps {
  mcp: Mcp;
}

function McpCard({ mcp }: McpCardProps) {
  return (
    <div
      style={{
        background: 'var(--color-surface-card)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--spacing-4)',
        border: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-2)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
        <span style={{ fontSize: 18 }}>{mcp.icon}</span>
        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)' }}>
          {mcp.name}
        </span>
        <span
          style={{
            fontSize: 11,
            color: 'var(--color-brand)',
            background: 'var(--color-brand-dim)',
            borderRadius: 'var(--radius-full)',
            padding: '1px var(--spacing-2)',
            marginLeft: 'auto',
          }}
        >
          {mcp.category}
        </span>
      </div>

      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: 0 }}>
        {mcp.description}
      </p>

      {mcp.tools.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 'var(--spacing-2)' }}>
          {mcp.tools.map((tool) => (
            <span
              key={tool.name}
              title={tool.description}
              style={{
                fontSize: 11,
                fontFamily: 'monospace',
                color: 'var(--color-text-muted)',
                background: 'var(--color-surface-page)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                padding: '1px var(--spacing-2)',
              }}
            >
              {tool.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ConfigPanel() {
  const { config, loading, error } = useConfig();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-8)' }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-8)' }}>
        <p style={{ color: 'var(--color-status-blocked)', fontSize: 13 }}>Erro: {error}</p>
      </div>
    );
  }

  if (!config) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-8)' }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Nenhuma configuração disponível.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 'var(--spacing-6)' }}>
        Configurações
      </h2>

      <EnvTable envVars={config.env} />

      <div>
        <p
          style={{
            fontSize: 12,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--color-text-muted)',
            marginBottom: 'var(--spacing-4)',
          }}
        >
          MCPs Configurados ({config.mcps.length})
        </p>

        {config.mcps.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>
            Nenhum MCP encontrado em mcps/*.mcp.yaml.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 'var(--spacing-4)',
            }}
          >
            {config.mcps.map((mcp) => (
              <McpCard key={mcp.id} mcp={mcp} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

### Atualizar `src/frontend/src/pages/AdminPage.tsx` — versão final completa

- [ ] Substituir o conteúdo de `src/frontend/src/pages/AdminPage.tsx` com a versão final (todos os 4 componentes integrados):

```tsx
import { useEffect, useState } from 'react';
import AdminSidebar, { AdminSection } from '../components/admin/AdminSidebar';
import SquadList from '../components/admin/SquadList';
import SquadDetail from '../components/admin/SquadDetail';
import RulesList from '../components/admin/RulesList';
import ExecutionsList from '../components/admin/ExecutionsList';
import ConfigPanel from '../components/admin/ConfigPanel';
import { useSquads } from '../hooks/useSquads';

export default function AdminPage() {
  const [activeSection, setActiveSection] = useState<AdminSection>('squads');
  const { squads, loading: squadsLoading, error: squadsError } = useSquads();
  const [selectedSquadCode, setSelectedSquadCode] = useState<string | null>(null);

  useEffect(() => {
    if (squads.length > 0 && selectedSquadCode === null) {
      setSelectedSquadCode(squads[0].code);
    }
  }, [squads, selectedSquadCode]);

  const selectedSquad = squads.find((s) => s.code === selectedSquadCode) ?? null;

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--color-surface-page)' }}>
      <AdminSidebar activeSection={activeSection} onSelectSection={setActiveSection} />

      <main
        style={{
          flex: 1,
          overflowY: activeSection !== 'squads' ? 'auto' : 'hidden',
          background: 'var(--color-surface-page)',
          display: 'flex',
          flexDirection: activeSection === 'squads' ? 'row' : 'column',
        }}
      >
        {activeSection === 'squads' && (
          <>
            {squadsLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Carregando...</p>
              </div>
            ) : squadsError ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <p style={{ color: 'var(--color-status-blocked)', fontSize: 13 }}>Erro: {squadsError}</p>
              </div>
            ) : (
              <>
                <SquadList
                  squads={squads}
                  selectedCode={selectedSquadCode}
                  onSelect={setSelectedSquadCode}
                />
                {selectedSquad ? (
                  <SquadDetail squad={selectedSquad} />
                ) : (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
                      Selecione um squad para ver os detalhes
                    </p>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {activeSection === 'rules' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <RulesList />
          </div>
        )}

        {activeSection === 'executions' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <ExecutionsList />
          </div>
        )}

        {activeSection === 'config' && (
          <div style={{ padding: 'var(--spacing-6)' }}>
            <ConfigPanel />
          </div>
        )}
      </main>
    </div>
  );
}
```

### Build verification

- [ ] Executar o build do frontend para verificar erros TypeScript:

```bash
cd src/frontend && npm run build
```

Saída esperada: `vite vX.X.X building for production...` seguido de `dist/index.html` sem erros de TypeScript. Se houver erros, corrija-os antes do commit.

- [ ] Commit final:

```bash
git add src/frontend/src/components/admin/ConfigPanel.tsx src/frontend/src/pages/AdminPage.tsx
git commit -m "feat(admin): add ConfigPanel, complete AdminPage, verify TypeScript build"
```

---

## Self-Review

### 1. Spec Coverage

| Requisito da spec                                              | Task coberta |
|----------------------------------------------------------------|--------------|
| Rota `/admin` no frontend React                                | Task 7       |
| AdminModule NestJS registrado em AppModule                     | Task 1       |
| `GET /admin/squads` — filesystem + Supabase                    | Task 2       |
| `GET /admin/rules` — catálogo estático + triggerCount Supabase | Task 3       |
| `GET /admin/executions` — pipeline_executions JOIN agent_outputs | Task 4     |
| `GET /admin/config` — env mascarado + mcps/*.mcp.yaml          | Task 5       |
| Proxy Vite `/admin` → `localhost:3002`                         | Task 1       |
| js-yaml instalado antes de usar                                | Task 1       |
| `AdminSidebar` 220px, tokens de cor corretos                   | Task 7       |
| Seção padrão "Squads & Agentes", primeiro squad pré-selecionado | Task 8      |
| `SquadList` 200px, Master/Detail                               | Task 8       |
| `SquadDetail` 3 stat cards + tabela de agentes                 | Task 8       |
| Tags: máximo 3 chips + chip `+N`                               | Task 8       |
| `RulesList` tabela com BLOCK/REQUIRE_TRAINING/PASS colorido    | Task 9       |
| Linhas alternadas (pares/ímpares) em RulesList                 | Task 9       |
| `ExecutionsList` com expand inline dos agent_outputs           | Task 10      |
| JSON output colapsado com botão "Ver JSON"                     | Task 10      |
| Duração calculada como `Xm Ys`                                 | Task 10      |
| `ConfigPanel` tabela env + grid 2 colunas de MCPs              | Task 11      |
| Mascaramento de secrets no backend                             | Task 5       |
| Filtro de variáveis npm_* internas                             | Task 5       |
| CSS puro com tokens, zero dependências UI externas             | Tasks 7–11   |
| Hooks: `useSquads`, `useRules`, `useExecutions`, `useConfig`   | Task 6       |
| Padrão `useCallback` + `useEffect` igual ao `useProjects.ts`   | Task 6       |
| Estados loading/error/vazio em todas as seções                 | Tasks 8–11   |

### 2. Placeholder Scan

Nenhum `TBD`, `TODO` ou comentário de código incompleto presente nos snippets de implementação. Todos os métodos têm implementação completa. Os placeholders temporários em `AdminPage.tsx` (Tasks 7–10) são substituídos na task seguinte, e a Task 11 entrega o arquivo final sem nenhum placeholder.

### 3. Type Consistency

| Tipo                  | Definido em           | Usado em                                    |
|-----------------------|-----------------------|---------------------------------------------|
| `Squad`               | `useSquads.ts`        | `SquadList.tsx`, `SquadDetail.tsx`, `AdminPage.tsx` |
| `SquadAgent`          | `useSquads.ts`        | `SquadDetail.tsx`                           |
| `Rule`                | `useRules.ts`         | `RulesList.tsx`                             |
| `Execution`           | `useExecutions.ts`    | `ExecutionsList.tsx`                        |
| `AgentOutput`         | `useExecutions.ts`    | `ExecutionsList.tsx`                        |
| `AdminConfig`         | `useConfig.ts`        | `ConfigPanel.tsx`                           |
| `EnvVar`              | `useConfig.ts`        | `ConfigPanel.tsx`                           |
| `Mcp`                 | `useConfig.ts`        | `ConfigPanel.tsx`                           |
| `McpTool`             | `useConfig.ts`        | `ConfigPanel.tsx`                           |
| `AdminSection`        | `AdminSidebar.tsx`    | `AdminPage.tsx`                             |
| `SquadYaml`           | `admin.service.ts`    | `admin.service.ts` (internal)               |
| `StateJson`           | `admin.service.ts`    | `admin.service.ts` (internal)               |
| `SquadResponse`       | `admin.service.ts`    | `admin.service.ts` (internal return type)   |
| `RuleCatalogEntry`    | `admin.service.ts`    | `admin.service.ts` (internal)               |
| `RuleResponse`        | `admin.service.ts`    | `admin.service.ts` (internal return type)   |
| `AgentOutputRow`      | `admin.service.ts`    | `admin.service.ts` (internal)               |
| `ExecutionRow`        | `admin.service.ts`    | `admin.service.ts` (internal)               |
| `AgentOutputResponse` | `admin.service.ts`    | `admin.service.ts` (internal return type)   |
| `ExecutionResponse`   | `admin.service.ts`    | `admin.service.ts` (internal return type)   |
| `EnvVarResponse`      | `admin.service.ts`    | `admin.service.ts` (internal return type)   |
| `McpToolResponse`     | `admin.service.ts`    | `admin.service.ts` (internal return type)   |
| `McpResponse`         | `admin.service.ts`    | `admin.service.ts` (internal return type)   |
| `McpYaml`             | `admin.service.ts`    | `admin.service.ts` (internal)               |
| `ConfigResponse`      | `admin.service.ts`    | `admin.service.ts` (internal return type)   |

Todos os nomes são consistentes entre definição e uso. Os tipos exportados dos hooks (`Squad`, `SquadAgent`, `Rule`, `Execution`, `AgentOutput`, `AdminConfig`, `EnvVar`, `Mcp`, `McpTool`) correspondem exatamente aos usados nos componentes que os importam.
