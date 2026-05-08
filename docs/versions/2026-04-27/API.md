# API — Solucap Plan

## Descrição

O Solucap Plan não expõe uma API REST convencional. A interface de operação é o **Claude Code CLI** via skill ExpxAgents. Os "endpoints" do sistema são os **comandos CLI** e as **ferramentas MCP** disponíveis para os agentes durante execução.

O servidor local (porta 3001) serve o dashboard visual (Pixi.js) e suporte a WebSocket para acompanhamento em tempo real das execuções.

---

## Estrutura

### Interface de Comandos (CLI)

Todos os comandos são acionados via Claude Code com o prefixo `/expxagents`:

| Comando | Ação | Agente Carregado |
|---|---|---|
| `/expxagents` | Exibe menu principal | — |
| `/expxagents create [descrição]` | Projeta novo squad | Solution Architect |
| `/expxagents run <caminho>` | Executa pipeline do squad | Runner |
| `/expxagents list` | Lista todos os squads | — |
| `/expxagents edit <nome>` | Edita squad existente | Solution Architect |
| `/expxagents delete <nome>` | Remove squad (com confirmação) | — |
| `/expxagents skills` | Gerencia skills e MCPs | Skills Engine |
| `/expxagents install <nome>` | Instala skill do catálogo | Skills Engine |
| `/expxagents uninstall <nome>` | Remove skill instalada | Skills Engine |
| `/expxagents sync-templates [squad]` | Sincroniza templates Pencil → Markdown | — |
| `/expxagents dashboard` | Inicia servidor e abre dashboard | — |
| `/expxagents virtual-office` | Abre escritório virtual no browser | — |
| `/expxagents help` | Exibe ajuda | — |

### Servidor Local

| Configuração | Valor |
|---|---|
| Porta | `3001` (configurável via `PORT`) |
| Autenticação | JWT (`JWT_SECRET` no `.env`) |
| CORS | `http://localhost:3001` |
| Timeout de bridge | 300.000ms (5 minutos) |
| Protocolo tempo real | WebSocket |
| Dashboard | Pixi.js (React SPA) |

---

## Conteúdo

### Ferramentas MCP Disponíveis para Agentes

Durante a execução de pipelines, os agentes têm acesso às seguintes ferramentas via MCP:

#### GitHub MCP

| Ferramenta | Descrição |
|---|---|
| `create_pull_request` | Cria pull request no repositório |
| `list_issues` | Lista issues do projeto |
| `create_issue` | Cria nova issue |
| `search_code` | Busca código no repositório |
| `get_file_contents` | Lê conteúdo de arquivo do repo |

#### PostgreSQL MCP

| Ferramenta | Descrição |
|---|---|
| `query` | Executa query SQL |
| `list_tables` | Lista tabelas do banco |
| `describe_table` | Descreve schema de uma tabela |

#### Slack MCP

| Ferramenta | Descrição |
|---|---|
| `send_message` | Envia mensagem em canal |
| `list_channels` | Lista canais disponíveis |
| `create_channel` | Cria novo canal |

#### Notion MCP

| Ferramenta | Descrição |
|---|---|
| `create_page` | Cria página no Notion |
| `query_database` | Consulta database do Notion |
| `update_page` | Atualiza página existente |

#### Linear MCP

| Ferramenta | Descrição |
|---|---|
| `create_issue` | Cria issue no Linear |
| `update_issue` | Atualiza issue existente |
| `list_issues` | Lista issues do projeto |

#### Figma MCP

| Ferramenta | Descrição |
|---|---|
| `get_file` | Obtém arquivo de design |
| `get_components` | Lista componentes do arquivo |
| `get_styles` | Lista estilos definidos |

#### Vercel MCP

| Ferramenta | Descrição |
|---|---|
| `list_deployments` | Lista deploys do projeto |
| `list_projects` | Lista projetos Vercel |

#### Sentry MCP

| Ferramenta | Descrição |
|---|---|
| `list_issues` | Lista erros rastreados |
| `get_issue` | Detalha um erro específico |

### Skills Nativas dos Agentes

Além dos MCPs, agentes podem declarar skills nativas no frontmatter:

```yaml
skills:
  - web_search    # Busca na web
  - web_fetch     # Faz fetch de URL
```

### Fluxo de Dados entre Etapas

O mecanismo `deliverFrom` no `squad.yaml` define como o output de uma etapa alimenta a próxima:

```yaml
pipeline:
  - step: diagnostico
    agent: diagnostico
    # Sem deliverFrom → recebe input direto do usuário

  - step: planejador
    agent: planejador
    deliverFrom: diagnostico   # Recebe output de "diagnostico"

  - step: treinamento
    agent: treinamento
    deliverFrom: planejador    # Recebe output de "planejador"
```

Os arquivos de output são gerados em `output/v[N]/step-0N.md` e lidos automaticamente pelo runner na etapa seguinte.

---

## Responsável pelo Projeto

- **Nome:** Josimar Duarte do Nascimento
- **Papel:** Arquiteto e Desenvolvedor do sistema Solucap Plan
- **Empresa:** Solucap Sistemas
