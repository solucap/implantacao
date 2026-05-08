# MCP — Solucap Plan

## Descrição

O Solucap Plan utiliza o **Model Context Protocol (MCP)** para integrar ferramentas externas diretamente ao fluxo de execução dos agentes. Cada MCP é definido em um arquivo `.mcp.yaml` no diretório `mcps/` e expõe ferramentas que os agentes podem invocar durante pipelines.

**Total de MCPs configurados:** 9  
**Catálogo:** `mcps/_catalog.yaml`

---

## Estrutura

### Categorias de Integração

| Categoria | MCPs |
|---|---|
| Development | GitHub, PostgreSQL |
| Communication | Slack |
| Project Management | Linear |
| Knowledge | Notion |
| Design | Figma, Pencil |
| Infrastructure | Vercel |
| Monitoring | Sentry |

---

## Conteúdo

### 1. GitHub MCP

**Auth:** `GITHUB_TOKEN` | **Arquivo:** `mcps/github.mcp.yaml`

| Ferramenta | Descrição |
|---|---|
| `create_pull_request` | Cria pull request no repositório |
| `list_issues` | Lista issues com filtros |
| `create_issue` | Cria nova issue |
| `search_code` | Busca código no repositório |
| `get_file_contents` | Lê conteúdo de arquivo do repo |

### 2. PostgreSQL MCP

**Auth:** `POSTGRESQL_URL` | **Arquivo:** `mcps/postgresql.mcp.yaml`

| Ferramenta | Descrição |
|---|---|
| `query` | Executa query SQL |
| `list_tables` | Lista tabelas do banco |
| `describe_table` | Retorna schema de uma tabela |

### 3. Slack MCP

**Auth:** `SLACK_BOT_TOKEN` | **Arquivo:** `mcps/slack.mcp.yaml`

| Ferramenta | Descrição |
|---|---|
| `send_message` | Envia mensagem em canal ou DM |
| `list_channels` | Lista canais disponíveis |
| `create_channel` | Cria novo canal |

### 4. Linear MCP

**Auth:** `LINEAR_API_KEY` | **Arquivo:** `mcps/linear.mcp.yaml`

| Ferramenta | Descrição |
|---|---|
| `create_issue` | Cria issue/tarefa |
| `update_issue` | Atualiza status ou dados |
| `list_issues` | Lista issues com filtros |

### 5. Notion MCP

**Auth:** `NOTION_API_KEY` + `NOTION_DATABASE_ID` | **Arquivo:** `mcps/notion.mcp.yaml`

| Ferramenta | Descrição |
|---|---|
| `create_page` | Cria página no Notion |
| `query_database` | Consulta database estruturado |
| `update_page` | Atualiza página existente |

### 6. Figma MCP

**Auth:** `FIGMA_API_KEY` | **Arquivo:** `mcps/figma.mcp.yaml`

| Ferramenta | Descrição |
|---|---|
| `get_file` | Obtém arquivo de design |
| `get_components` | Lista componentes |
| `get_styles` | Lista estilos definidos |

### 7. Pencil MCP

**Auth:** Extensão VS Code | **Arquivo:** `mcps/pencil.mcp.yaml`

Design visual no VS Code. Arquivos `.pen` sincronizados com specs Markdown via `/expxagents sync-templates`.

### 8. Vercel MCP

**Auth:** `VERCEL_TOKEN` | **Arquivo:** `mcps/vercel.mcp.yaml`

| Ferramenta | Descrição |
|---|---|
| `list_deployments` | Lista deploys do projeto |
| `list_projects` | Lista projetos Vercel |

### 9. Sentry MCP

**Auth:** `SENTRY_AUTH_TOKEN` + `SENTRY_ORG` | **Arquivo:** `mcps/sentry.mcp.yaml`

| Ferramenta | Descrição |
|---|---|
| `list_issues` | Lista erros rastreados |
| `get_issue` | Detalha erro com stack trace |

### Mapeamento Agente ↔ MCP

| Squad | Agente | MCPs Utilizados |
|---|---|---|
| Implantação Manager | gestor-projeto | Linear, Notion |
| Implantação Manager | diagnostico | PostgreSQL |
| Implantação Manager | planejador | Notion, Linear |
| Implantação Manager | migracao | PostgreSQL |
| Implantação Manager | golive | Slack, Sentry |
| Implantação Manager | monitor | Sentry, Slack, Notion |
| DevOps Squad | todos | GitHub, Vercel, Sentry |
| Design Squad | todos | Figma, Pencil |
| Research Squad | todos | web_search, web_fetch |
| Frontend Design Squad | design-chief, ux-architect, screen-generator | stitch-design, taste-design, react-components, shadcn-ui, mcp_context7 |

---

## Responsável pelo Projeto

- **Nome:** Josimar Duarte do Nascimento
- **Papel:** Arquiteto e Desenvolvedor do sistema Solucap Plan
- **Empresa:** Solucap Sistemas
