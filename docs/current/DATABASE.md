# Banco de Dados — Solucap Plan

## Descrição

O Solucap Plan não utiliza banco de dados relacional próprio. O armazenamento de estado e contexto é feito via **arquivos JSON e Markdown no sistema de arquivos local**. A integração com PostgreSQL existe via MCP, podendo ser utilizada pelos agentes durante execuções para consultar bases de dados de clientes.

---

## Estrutura

### Modelo de Dados em Arquivo

O sistema utiliza três categorias de armazenamento:

| Categoria | Formato | Localização | Propósito |
|---|---|---|---|
| Estado de execução | JSON | `squads/[path]/state.json` | Progresso do pipeline |
| Contexto e memória | Markdown | `*/_memory/*.md` | Aprendizados e perfis |
| Outputs gerados | Markdown / HTML | `squads/[path]/output/v[N]/` | Artefatos produzidos |
| Lock de concorrência | JSON | `squads/squad-lock.json` | Controle de execução |

---

## Conteúdo

### Schema: state.json

Persiste o estado de execução de cada squad. Atualizado em tempo real pelo runner.

```json
{
  "squad": "string — identificador do squad",
  "status": "enum: pending | running | completed | failed",
  "step": {
    "current": "number — etapa atual (1-based)",
    "total": "number — total de etapas"
  },
  "agents": [
    {
      "id": "string — id do agente",
      "name": "string — nome da persona",
      "status": "enum: pending | running | done | failed",
      "stepIndex": "number — índice da etapa",
      "startedAt": "ISO 8601 datetime",
      "completedAt": "ISO 8601 datetime"
    }
  ],
  "startedAt": "ISO 8601 datetime",
  "updatedAt": "ISO 8601 datetime"
}
```

**Exemplo real (Implantação Manager v1 — 23/04/2026):**
```json
{
  "squad": "atividades-implantacao-manager",
  "status": "completed",
  "step": { "current": 7, "total": 7 },
  "agents": [
    { "id": "gestor-projeto", "name": "Rodrigo Mendes", "status": "done", "stepIndex": 1 },
    { "id": "diagnostico", "name": "Marcos Oliveira", "status": "done", "stepIndex": 2 },
    { "id": "planejador", "name": "Fernanda Costa", "status": "done", "stepIndex": 3 },
    { "id": "treinamento", "name": "Priscila Alves", "status": "done", "stepIndex": 4 },
    { "id": "migracao", "name": "Bruno Santos", "status": "done", "stepIndex": 5 },
    { "id": "golive", "name": "Cláudia Ferreira", "status": "done", "stepIndex": 6 },
    { "id": "monitor", "name": "Tiago Ramos", "status": "done", "stepIndex": 7 }
  ],
  "startedAt": "2026-04-23T00:00:00Z",
  "updatedAt": "2026-04-23T00:07:00Z"
}
```

### Schema: squad-lock.json

Mutex para prevenir execuções concorrentes do mesmo squad.

```json
{
  "locked": "boolean",
  "squad": "string — squad que detém o lock",
  "lockedAt": "ISO 8601 datetime",
  "pid": "number — process ID opcional"
}
```

### Schema: memories.md

Arquivo Markdown estruturado que armazena aprendizados acumulados entre execuções.

**Estrutura padrão:**
```markdown
# Memórias do Squad [Nome]

## Histórico de Execuções
| Versão | Data | Cliente | Status |
|---|---|---|---|
| v1 | DD/MM/AAAA | Nome do Cliente | ✅ Concluído |

## Padrões Identificados
- [Padrão recorrente observado nas execuções]

## Clientes Atendidos
| Cliente | Segmento | Data Go-live | Status |
|---|---|---|---|

## Lições Aprendidas
- [Insights para melhorar execuções futuras]
```

**Exemplo real (Implantação Manager `_memory/memories.md`):**
- v1 executado em 23/04/2026 — Recapadora Modelo Ltda. (teste)
- Padrão identificado: dados em Excel são comuns; configuração NF-e é prioritária
- Checkpoint aprovado sem revisão na primeira execução

### Schema: company.md

Contexto corporativo injetado em todos os agentes durante execução.

**Campos:**
- Nome da empresa
- Setor de atuação
- Descrição do produto
- Presença geográfica
- Tom de comunicação
- Proposta de valor

### Integração PostgreSQL via MCP

O MCP PostgreSQL permite que agentes consultem bancos externos durante execução. A conexão é configurada via variável de ambiente `POSTGRESQL_URL`.

**Ferramentas disponíveis:**
- `query` — Executa SQL arbitrário (SELECT, INSERT, UPDATE)
- `list_tables` — Lista todas as tabelas do banco conectado
- `describe_table` — Retorna schema de uma tabela (colunas, tipos, constraints)

**Uso típico pelos agentes:**
- Diagnóstico de base de dados do cliente durante implantação
- Validação de estrutura de tabelas para planejamento de migração
- Consulta de dados para relatórios de status

---

## Integração Supabase (Backend NestJS)

O backend NestJS usa **Supabase** como camada de persistência para histórico interno de execuções. Esta integração é separada e complementar ao PostgreSQL via MCP — cada uma tem propósito distinto:

| Mecanismo | Propósito |
|---|---|
| **PostgreSQL via MCP** | Diagnóstico e consulta de bancos de dados de clientes |
| **Supabase** | Histórico interno de execuções de pipeline e outputs dos agentes |

### Configuração

Variáveis de ambiente necessárias em `src/.env`:

```
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_KEY=<service_role_key>
```

### Tabelas Utilizadas

| Tabela | Usado por | Propósito |
|---|---|---|
| `pipeline_executions` | `admin.service.ts`, `runner.service.ts` | Histórico de execuções com squad, status e timestamps |
| `agent_outputs` | `runner.service.ts` | Outputs individuais de cada agente por execução |
| `rule_evaluations` | `runner.service.ts` | Resultado das avaliações de regras durante o pipeline |

> **Nota:** As tabelas acima podem não existir no banco ainda. O backend retorna `[]` graciosamente se a tabela não existir — sem erro 500.

### Módulo NestJS

O `SupabaseModule` é global (`@Global()`) — disponível em toda a aplicação sem imports explícitos. O client é acessado via injeção de dependência:

```typescript
constructor(private supabase: SupabaseClientService) {}

// Exemplo de consulta
const { data } = await this.supabase.db
  .from('pipeline_executions')
  .select('squad, started_at')
  .order('started_at', { ascending: false });
```

### Versionamento de Outputs

Cada execução completa de squad gera uma versão numerada:

```
output/
  v1/          ← Primeira execução
    step-01.md
    step-02.md
    ...
    step-07.md
    relatorio-implantacao.html
  v2/          ← Segunda execução (se houver)
    step-01.md
    ...
```

O `.gitignore` exclui os diretórios de output (`output/`, `state.json`) do controle de versão.

---

## Responsável pelo Projeto

- **Nome:** Josimar Duarte do Nascimento
- **Papel:** Arquiteto e Desenvolvedor do sistema Solucap Plan
- **Empresa:** Solucap Sistemas
