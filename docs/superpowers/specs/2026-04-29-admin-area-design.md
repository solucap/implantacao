# Design Spec — Área Admin (`/admin`) — Solucap Plan

**Data:** 2026-04-29
**Autor:** Josimar Duarte do Nascimento — Solucap Sistemas
**Status:** Aprovado para implementação

---

## Visão Geral

Adiciona a rota `/admin` ao frontend React existente em `src/frontend/`, expondo uma interface de observabilidade interna para o Solucap Plan — plataforma de orquestração multi-agente baseada em squads. A área admin é **somente leitura**: não executa pipelines, não edita squads e não gerencia autenticação. Consome quatro novos endpoints REST do backend NestJS na porta 3002, prefixados em `/admin`.

A área admin é destinada à equipe interna da Solucap para monitorar squads, regras do rules engine, execuções registradas no Supabase e configurações de ambiente ativas.

---

## Arquitetura

### Visão geral dos arquivos

```
src/
  app.module.ts                          # MODIFICADO — registra AdminModule
  modules/
    admin/
      admin.module.ts                    # NOVO
      admin.controller.ts                # NOVO — rotas GET /admin/*
      admin.service.ts                   # NOVO — lógica de leitura de dados

src/frontend/src/
  App.tsx                                # MODIFICADO — adiciona rota /admin
  pages/
    AdminPage.tsx                        # NOVO — container da área admin
  components/
    admin/
      AdminSidebar.tsx                   # NOVO — navegação lateral (220px)
      SquadList.tsx                      # NOVO — lista de squads na sidebar
      SquadDetail.tsx                    # NOVO — detalhe do squad selecionado
      RulesList.tsx                      # NOVO — tabela de regras do rules engine
      ExecutionsList.tsx                 # NOVO — timeline de execuções
      ConfigPanel.tsx                    # NOVO — variáveis de ambiente e MCPs
  hooks/
    useSquads.ts                         # NOVO — fetch de GET /admin/squads
    useRules.ts                          # NOVO — fetch de GET /admin/rules
    useExecutions.ts                     # NOVO — fetch de GET /admin/executions
    useConfig.ts                         # NOVO — fetch de GET /admin/config
  tokens.css                             # EXISTENTE — sem modificações
```

### Stack e restrições

- **React 18 + TypeScript + Vite** — sem dependências de UI externas
- **CSS puro** usando exclusivamente os tokens de `tokens.css`
- Roteamento via `react-router-dom` já instalado
- Sem gerenciador de estado global — cada hook encapsula seu próprio estado (`loading`, `error`, `data`)
- Sem WebSocket — todos os dados são carregados por fetch HTTP sob demanda
- Backend: **NestJS na porta 3002** — Vite proxy repassa `/admin/*` para `http://localhost:3002`

---

## Layout

### Estrutura visual

```
┌──────────────────────────────────────────────────────────────┐
│  AdminSidebar (220px, fixo)  │  Painel de detalhe (flex: 1)  │
│  ─────────────────────────   │                               │
│  ● Squads & Agentes          │  Conteúdo da seção ativa      │
│  ○ Regras                    │  (SquadDetail / RulesList /   │
│  ○ Execuções                 │   ExecutionsList / ConfigPanel)│
│  ○ Configurações             │                               │
└──────────────────────────────────────────────────────────────┘
```

- A sidebar tem `width: 220px`, `flex-shrink: 0`, `height: 100vh`, `overflow-y: auto`
- Borda direita: `1px solid var(--color-border)`
- Fundo: `var(--color-surface-page)` (#141414)
- Item ativo: fundo `var(--color-brand-dim)`, texto `var(--color-brand)`, borda esquerda `2px solid var(--color-brand)`
- Item inativo: texto `var(--color-text-secondary)`, hover com fundo `var(--color-surface-hover)`
- O painel direito ocupa `flex: 1`, `overflow-y: auto`, fundo `var(--color-surface-page)`

### Seção ativa padrão

Ao acessar `/admin`, a seção **Squads & Agentes** é renderizada por padrão e o primeiro squad da lista é pré-selecionado automaticamente caso a lista não esteja vazia.

### Integração em `App.tsx`

```tsx
import AdminPage from './pages/AdminPage';

// Dentro de <Routes>:
<Route path="/admin" element={<AdminPage />} />
```

---

## Design Tokens utilizados

Todos os valores visuais provêm exclusivamente de `tokens.css`. Nenhum valor hardcoded de cor ou espaçamento é permitido nos novos componentes.

| Token                        | Uso principal na área admin                             |
|------------------------------|---------------------------------------------------------|
| `--color-surface-page`       | Fundo geral, fundo da sidebar                           |
| `--color-surface-card`       | Cards de stats, linhas de tabela alternadas             |
| `--color-surface-hover`      | Hover em itens da sidebar e linhas clicáveis            |
| `--color-border`             | Dividers, bordas de cards e tabelas                     |
| `--color-text-primary`       | Títulos, valores de destaque                            |
| `--color-text-secondary`     | Labels, nomes de seção na sidebar                       |
| `--color-text-muted`         | Metadados, timestamps, IDs secundários                  |
| `--color-brand`              | Item ativo da sidebar, badges "PASS", valores positivos |
| `--color-brand-dim`          | Fundo do item ativo na sidebar                          |
| `--color-status-running`     | Badge status "running" / "working"                      |
| `--color-status-approved`    | Badge status "done" / "approved"                        |
| `--color-status-blocked`     | Badge status "blocked" / ação "BLOCK"                   |
| `--color-status-idle`        | Badge status "idle" / agentes inativos                  |
| `--spacing-2` a `--spacing-8`| Padding e gap de todos os componentes                   |
| `--radius-sm` / `--radius-md`| Border-radius de badges e cards                         |

---

## Seção 1 — Squads & Agentes

### Comportamento

O painel direito adota o padrão **Master/Detail**:
- À esquerda (dentro do painel de detalhe): `SquadList` — lista vertical de squads carregados
- À direita: `SquadDetail` — detalhes do squad selecionado

Quando nenhum squad está selecionado, exibe mensagem de estado vazio: "Selecione um squad para ver os detalhes".

### `SquadList`

- Exibe um item por squad com: nome (`squad.name`), código (`squad.code`), ícone (`squad.icon`) e badge de status do `state.json`
- Item selecionado: fundo `var(--color-surface-card)`, borda esquerda `2px solid var(--color-brand)`
- Badge de status usa as cores de `--color-status-*` conforme o valor de `state.status`
- Largura fixa: 200px dentro do painel de detalhe (distinta dos 220px da `AdminSidebar` principal), `border-right: 1px solid var(--color-border)`, `overflow-y: auto`

### `SquadDetail`

Dividido em duas áreas:

**1. Stats do squad (3 cards horizontais):**

| Card                  | Fonte                                  |
|-----------------------|----------------------------------------|
| Total de agentes      | `agents.length` do response            |
| Execuções registradas | `executionCount` do response           |
| Último run            | `lastRunAt` formatado como data/hora   |

Cada card: fundo `var(--color-surface-card)`, `border-radius: var(--radius-md)`, `padding: var(--spacing-4)`.

**2. Grid de agentes:**

Tabela com colunas: **Nome**, **Role**, **Status**, **Tags**.

- `name`: nome legível do agente (ex: "CI/CD Architect")
- `role`: campo `id` do agente no `state.json` (ex: "ci-cd-architect")
- `status`: badge colorido conforme `--color-status-*`
- `tags`: chips inline com as tags do `squad.yaml`; exibe até 3 chips; se houver mais de 3 tags, exibe os 3 primeiros e um chip adicional `+N` (onde N é o número de tags restantes); fundo `var(--color-brand-dim)`, texto `var(--color-brand)`, `border-radius: var(--radius-full)`, `padding: 2px var(--spacing-2)`

### Hook `useSquads`

```ts
interface SquadAgent {
  id: string;
  name: string;
  icon: string;
  status: string;
  stepIndex: number;
  message: string;
}

interface Squad {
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
  // null quando state.json não existe para o squad
  state: {
    status: string;
    step: { current: number; total: number; label: string };
    startedAt: string;
    updatedAt: string;
  } | null;
}

// Retorno do hook
{ squads: Squad[]; loading: boolean; error: string | null; refetch: () => void }
```

O hook realiza `GET /admin/squads` e segue o padrão de `useProjects.ts`: `useCallback` + `useEffect`.

---

## Seção 2 — Regras

### Comportamento

Exibe todas as regras conhecidas pelo rules engine. A leitura é estática: o backend instrospecciona a lógica de `RulesEngineService` e retorna as regras catalogadas junto com o contador de disparos históricos consultado no Supabase (tabela `agent_outputs`, campo `raw_rules`).

### `RulesList`

Tabela com colunas: **Rule ID**, **Ação**, **Critério**, **Vezes disparada**.

- **Rule ID**: código da regra (ex: `01-01`), estilo `font-family: monospace`
- **Ação**: badge colorido
  - `BLOCK` → cor `var(--color-status-blocked)`
  - `REQUIRE_TRAINING` → cor `var(--color-status-running)` (azul)
  - `PASS` → cor `var(--color-brand)` (verde)
- **Critério**: texto descritivo da condição da regra (ex: `pipeline_status = "blocked"`)
- **Vezes disparada**: número inteiro; valor `0` exibido com `var(--color-text-muted)`

Linhas alternadas: linhas pares com `var(--color-surface-card)`, ímpares com `var(--color-surface-page)`.

### Hook `useRules`

```ts
interface Rule {
  ruleId: string;
  action: 'BLOCK' | 'REQUIRE_TRAINING' | 'PASS';
  criterion: string;
  triggerCount: number;
}

// Retorno do hook
{ rules: Rule[]; loading: boolean; error: string | null }
```

---

## Seção 3 — Execuções

### Comportamento

Lista todas as execuções de pipeline registradas no Supabase, do mais recente ao mais antigo. Ao clicar em uma execução, expande um painel inline com as saídas dos agentes daquela execução.

### `ExecutionsList`

**Lista de execuções** (componente pai):

Cada item exibe:
- ID resumido (primeiros 8 caracteres do UUID), estilo monospace, cor `var(--color-text-muted)`
- Nome do cliente (`client_name`)
- Squad (`squad`)
- Badge de status: `running` → `--color-status-running`, `done`/`approved` → `--color-status-approved`, `blocked` → `--color-status-blocked`, `failed` → `--color-status-blocked`, `idle` → `--color-status-idle`
- Duração: calculada como diferença entre `started_at` e `finished_at`; exibida como `Xm Ys`; se `finished_at` for nulo, exibe "em execução"
- Data/hora de início formatada como `DD/MM/YYYY HH:mm`

**Painel de saídas (expansível inline):**

Ao clicar em uma execução, exibe abaixo dela a lista de `agent_outputs` daquela execução:
- Nome do agente (`agent_id`)
- Saída em markdown renderizada como `<pre>` com `white-space: pre-wrap` e fundo `var(--color-surface-card)`
- JSON output colapsado por padrão, expansível com botão "Ver JSON"

### Hook `useExecutions`

```ts
interface AgentOutput {
  id: string;
  agentId: string;
  markdownOutput: string;
  jsonOutput: Record<string, unknown>;
  rawRules: string;
  createdAt: string;
}

interface Execution {
  id: string;
  clientName: string;
  squad: string;
  status: string;
  startedAt: string;
  finishedAt: string | null;
  projectId: string | null;
  outputs: AgentOutput[];
}

// Retorno do hook
{ executions: Execution[]; loading: boolean; error: string | null }
```

---

## Seção 4 — Configurações

### Comportamento

Painel informativo, estritamente read-only. Exibe variáveis de ambiente não-secretas ativas no processo Node.js e os MCPs catalogados em `mcps/*.mcp.yaml`.

### `ConfigPanel`

Dividido em dois blocos:

**Bloco 1 — Variáveis de ambiente:**

Tabela com colunas: **Variável**, **Valor**.

Valores de variáveis cujo nome contém `SECRET`, `KEY`, `TOKEN`, `PASSWORD` ou `PASS` são mascarados como `••••••••` pelo backend antes de retornar. O frontend exibe o valor como recebido, sem lógica de mascaramento adicional.

Estilo da tabela: linhas alternadas (mesmo padrão de `RulesList`), nome da variável em monospace.

**Bloco 2 — MCPs configurados:**

Cards em grid (2 colunas, gap `var(--spacing-4)`). Cada card exibe:
- Ícone (`icon`) renderizado como texto (nome do ícone) — sem dependência de biblioteca de ícones
- Nome do MCP (`name`)
- Descrição (`description`)
- Categoria (`category`)
- Lista de ferramentas (`tools[].name`) como chips

Card: fundo `var(--color-surface-card)`, `border-radius: var(--radius-md)`, `padding: var(--spacing-4)`, borda `1px solid var(--color-border)`.

### Hook `useConfig`

```ts
interface EnvVar {
  key: string;
  value: string; // secrets já mascarados pelo backend
}

interface McpTool {
  name: string;
  description: string;
}

interface Mcp {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  tools: McpTool[];
}

interface AdminConfig {
  env: EnvVar[];
  mcps: Mcp[];
}

// Retorno do hook
{ config: AdminConfig | null; loading: boolean; error: string | null }
```

---

## API — Endpoints Backend

Todos os endpoints são prefixados com `/admin`, declarados no `AdminController` com `@Controller('admin')`. Não há autenticação nesta versão.

---

### `GET /admin/squads`

Lê todos os squads do filesystem percorrendo o glob `squads/*/*/squad.yaml`, onde o primeiro nível é o namespace do usuário (ex: `@thulio`) e o segundo nível é o slug do squad (ex: `devops-squad`). Lê o respectivo `squads/*/*/state.json` para cada squad. Agrega `executionCount` e `lastRunAt` consultando a tabela `pipeline_executions` no Supabase filtrada por `squad = squad.code`.

**Response `200 OK`:**

```json
[
  {
    "code": "devops-squad",
    "name": "DevOps Squad",
    "description": "Infrastructure strategy, CI/CD...",
    "icon": "server",
    "version": "1.0.0",
    "category": "development",
    "tags": ["devops", "infrastructure", "ci-cd"],
    "executionCount": 3,
    "lastRunAt": "2026-04-23T00:02:00Z",
    "state": {
      "status": "running",
      "step": { "current": 2, "total": 5, "label": "Specialist analysis" },
      "startedAt": "2026-04-23T00:00:00Z",
      "updatedAt": "2026-04-23T00:02:00Z"
    },
    "agents": [
      {
        "id": "devops-chief",
        "name": "DevOps Chief",
        "icon": "server",
        "status": "done",
        "stepIndex": 1,
        "message": "Diagnóstico concluído."
      }
    ]
  }
]
```

Se `state.json` não existir para um squad, o campo `state` retorna `null` e `agents` retorna `[]`.

---

### `GET /admin/rules`

Retorna as regras catalogadas estaticamente a partir da lógica de `RulesEngineService` (`src/core/rules-engine/rules-engine.service.ts`). Para cada regra, consulta o Supabase contando quantas linhas de `agent_outputs` contêm o `ruleId` no campo `raw_rules`.

**Response `200 OK`:**

```json
[
  {
    "ruleId": "01-01",
    "action": "BLOCK",
    "criterion": "pipeline_status = \"blocked\"",
    "triggerCount": 5
  },
  {
    "ruleId": "01-02",
    "action": "REQUIRE_TRAINING",
    "criterion": "physical_inventory_required = true",
    "triggerCount": 2
  },
  {
    "ruleId": "01-03",
    "action": "BLOCK",
    "criterion": "go-live é bloqueado quando pipeline_status = \"blocked\"",
    "triggerCount": 1
  }
]
```

O catálogo de regras é mantido como array constante dentro de `AdminService`. Cada entrada tem: `ruleId`, `action`, `criterion`. O `triggerCount` é calculado em runtime via Supabase.

---

### `GET /admin/executions`

Consulta as tabelas `pipeline_executions` e `agent_outputs` no Supabase. Retorna todas as execuções ordenadas por `started_at DESC`, com as saídas dos agentes aninhadas.

**Response `200 OK`:**

```json
[
  {
    "id": "c3d4e5f6-...",
    "clientName": "Empresa ABC",
    "squad": "implantacao",
    "status": "blocked",
    "startedAt": "2026-04-28T14:00:00Z",
    "finishedAt": "2026-04-28T14:03:22Z",
    "projectId": "proj-001",
    "outputs": [
      {
        "id": "a1b2c3d4-...",
        "agentId": "agent_diagnostico",
        "markdownOutput": "Diagnóstico inicial do cliente Empresa ABC",
        "jsonOutput": { "risco": "alto", "prioridade": "financeiro" },
        "rawRules": "RULE 01-01: IF risco = alto THEN action = BLOCK",
        "createdAt": "2026-04-28T14:01:10Z"
      }
    ]
  }
]
```

Mapeamento de colunas Supabase → campos do response:

| Supabase (`pipeline_executions`) | Response JSON  |
|----------------------------------|----------------|
| `id`                             | `id`           |
| `client_name`                    | `clientName`   |
| `squad`                          | `squad`        |
| `status`                         | `status`       |
| `started_at`                     | `startedAt`    |
| `finished_at`                    | `finishedAt`   |
| `project_id`                     | `projectId`    |

| Supabase (`agent_outputs`)   | Response JSON      |
|------------------------------|--------------------|
| `id`                         | `id`               |
| `agent_id`                   | `agentId`          |
| `markdown_output`            | `markdownOutput`   |
| `json_output`                | `jsonOutput`       |
| `raw_rules`                  | `rawRules`         |
| `created_at`                 | `createdAt`        |

---

### `GET /admin/config`

Retorna variáveis de ambiente do processo Node.js (lidas de `process.env`) com mascaramento de valores sensíveis, e o catálogo de MCPs lido de `mcps/*.mcp.yaml`.

**Regra de mascaramento:** qualquer variável cujo nome contenha (case-insensitive) `SECRET`, `KEY`, `TOKEN`, `PASSWORD` ou `PASS` tem seu valor substituído pela string `"••••••••"` antes de serializar a resposta.

**Response `200 OK`:**

```json
{
  "env": [
    { "key": "NODE_ENV", "value": "development" },
    { "key": "PORT", "value": "3002" },
    { "key": "SUPABASE_URL", "value": "https://xxxx.supabase.co" },
    { "key": "SUPABASE_KEY", "value": "••••••••" }
  ],
  "mcps": [
    {
      "id": "figma",
      "name": "Figma",
      "description": "Design files, components, and style inspection",
      "category": "design",
      "icon": "figma",
      "tools": [
        { "name": "get_file", "description": "Get a Figma file and its contents" },
        { "name": "get_components", "description": "Get components from a Figma file" },
        { "name": "get_styles", "description": "Get styles defined in a Figma file" }
      ]
    }
  ]
}
```

Variáveis internas do Node.js sem relevância para o contexto da aplicação (ex: `npm_*`, `_`) são filtradas pelo `AdminService` antes de retornar.

---

## Módulo Backend — `AdminModule`

### `admin.module.ts`

```ts
@Module({
  imports: [SupabaseModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
```

### `admin.controller.ts`

Quatro métodos `@Get`:

| Método       | Rota              | Delega para                    |
|--------------|-------------------|--------------------------------|
| `getSquads`  | `GET /admin/squads`      | `adminService.getSquads()`     |
| `getRules`   | `GET /admin/rules`       | `adminService.getRules()`      |
| `getExecutions` | `GET /admin/executions` | `adminService.getExecutions()` |
| `getConfig`  | `GET /admin/config`      | `adminService.getConfig()`     |

Todos os métodos retornam `Promise<any>` e propagam erros sem tratamento adicional nesta versão (NestJS converte exceções não tratadas em `500 Internal Server Error`).

### `admin.service.ts`

Responsabilidades por método:

- **`getSquads()`**: percorre `squads/**` com `glob` ou `fs.readdirSync` recursivo, lê `squad.yaml` e `state.json` para cada squad encontrado, consulta Supabase para `executionCount` e `lastRunAt` agrupados por `squad`
- **`getRules()`**: mantém array constante com as três regras declaradas em `RulesEngineService`; para cada regra, conta no Supabase quantos `agent_outputs` têm `raw_rules ILIKE '%RULE <ruleId>%'`
- **`getExecutions()`**: query Supabase `pipeline_executions` com join em `agent_outputs` usando `execution_id`; ordena por `started_at DESC`
- **`getConfig()`**: lê `process.env`, aplica mascaramento, filtra variáveis internas; lê arquivos `mcps/*.mcp.yaml` com `fs.readdirSync` + `js-yaml`. **Atenção:** `js-yaml` não está nas dependências atuais do backend — deve ser adicionado via `npm install js-yaml` e `npm install -D @types/js-yaml` antes da implementação.

### Registro em `app.module.ts`

```ts
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SupabaseModule,
    ImplantationModule,
    AdminModule,          // <-- adicionar aqui
  ],
})
export class AppModule {}
```

---

## Comportamento de estados de carregamento e erro

Todos os hooks seguem o contrato:

```ts
{ data, loading: boolean, error: string | null, refetch?: () => void }
```

Cada seção da área admin trata os estados da seguinte forma:

| Estado         | Renderização                                                                            |
|----------------|-----------------------------------------------------------------------------------------|
| `loading: true`| Texto "Carregando..." centralizado, cor `var(--color-text-muted)`, tamanho 13px         |
| `error !== null`| Texto "Erro: \<mensagem\>" centralizado, cor `var(--color-status-blocked)`, tamanho 13px |
| Lista vazia    | Texto descritivo da seção (ex: "Nenhum squad encontrado"), cor `var(--color-text-muted)` |

---

## Fora do escopo

Os itens a seguir estão explicitamente excluídos desta especificação e não devem ser implementados:

- **Edição de squads**: criação, atualização ou remoção de squads e agentes via UI
- **Autenticação e autorização**: a rota `/admin` não requer login nesta versão
- **Execução de pipelines via UI**: nenhum botão de acionamento de pipeline na área admin
- **WebSocket / atualizações em tempo real**: todos os dados são carregados sob demanda via HTTP
- **Paginação**: os endpoints retornam todos os registros disponíveis sem cursor ou offset
- **Filtros e busca**: as seções exibem dados completos sem campo de busca
- **Exportação de dados**: nenhuma funcionalidade de download (CSV, JSON, etc.)
- **Dark/light mode toggle**: a área admin usa exclusivamente o dark theme dos tokens existentes
- **Métricas agregadas globais** (ex: total geral de execuções no header): fora do escopo desta versão
