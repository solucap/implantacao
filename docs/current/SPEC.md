# Especificação Técnica — Solucap Plan

## Descrição

O **Solucap Plan** é uma plataforma de orquestração multi-agente construída sobre o framework **ExpxAgents**. O sistema não possui código-fonte convencional: toda a lógica de negócio é definida em arquivos YAML e Markdown, executados pelo Claude AI via Claude Code CLI.

O objetivo central é automatizar e padronizar a geração de documentação e artefatos de implantação de sistemas da Solucap Sistemas em clientes do setor de recapagem de pneus.

---

## Estrutura

### 1. Visão Geral do Sistema

**Paradigma:** Configuração-driven (sem código compilado)  
**Motor de IA:** Claude AI (Anthropic), acionado via Claude Code  
**Linguagem dos usuários:** Português do Brasil (pt-BR)  
**Usuário principal:** Josimar — Solucap Sistemas  

### 2. Camadas do Sistema

```
┌─────────────────────────────────────────┐
│             Interface (CLI)              │
│     Claude Code + ExpxAgents Skill      │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│          Framework ExpxAgents            │
│  runner.pipeline · solution-architect   │
│  skills.engine · visual-squad-guide     │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│               Squads                    │
│  Implantação Manager (principal)        │
│  DevOps · Design · Research             │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│           Agentes (89 total)            │
│  16 setores de negócio                  │
│  Definidos em .agent.md                 │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│         Integrações MCP (9)             │
│  GitHub · PostgreSQL · Slack · Notion   │
│  Figma · Vercel · Sentry · Linear       │
└─────────────────────────────────────────┘
```

### 3. Módulos Funcionais

#### 3.1 Framework Core (`_expxagents/core/`)

| Componente | Arquivo | Função |
|---|---|---|
| Runner | `runner.pipeline.md` | Executa pipelines passo a passo, gerencia `state.json` e checkpoints |
| Solution Architect | `solution-architect.agent.md` | Projeta novos squads e pipelines |
| Skills Engine | `skills.engine.md` | Gerencia ciclo de vida de skills (MCP, scripts, prompts) |
| Visual Squad Guide | `visual-squad-guide.md` | Integração com dashboard Pixi.js |
| Insight Hunter | `prompts/insight-hunter.prompt.md` | Automação de pesquisa e análise de mercado |

#### 3.2 Catálogo de Agentes (`agents/`)

89 agentes em 16 setores. Cada agente é um arquivo `.agent.md` com frontmatter YAML e instruções em Markdown.

**Formato de definição:**
```yaml
---
id: agent-id
name: Nome do Agente
icon: emoji-identifier
sector: nome-do-setor
skills: [web_search, web_fetch]
---

## Role
## Calibration
## Core Competencies
## Instructions
## Anti-Patterns
```

**Setores e contagem:**

| Setor | Agentes |
|---|---|
| Development | 18 |
| Marketing | 8 |
| Board | 6 |
| Accounting | 6 |
| HR | 6 |
| Implantation | 5 |
| Commercial | 5 |
| Customer Success | 5 |
| Support | 5 |
| RnD | 5 |
| Compliance | 4 |
| Administrative | 4 |
| Finance | 4 |
| Legal | 4 |
| Training | 4 |

#### 3.3 Squads (`squads/`)

Squads são equipes de agentes configuradas para executar objetivos específicos via pipeline.

**Squads ativos:**

| Squad | Caminho | Agentes | Status |
|---|---|---|---|
| Implantação Manager | `squads/implantacao/gestao/atividades/implantacao-manager/` | 7 | Concluído (v1) |
| DevOps Squad | `squads/@thulio/devops-squad/` | 8 | Ativo |
| Design Squad | `squads/@community/design-squad/` | 7 | Ativo |
| Research Squad | `squads/@thulio/research-squad/` | 8 | Ativo |
| Frontend Design Squad | `squads/@viggo/frontend-design-squad/` | 11 | Ativo |

#### 3.4 Squad Principal: Implantação Manager

Pipeline de 7 etapas para gestão completa de implantação em clientes:

| Etapa | Agente | Persona | Entregável |
|---|---|---|---|
| 01 | gestor-projeto | Rodrigo Mendes | Abertura do projeto e escopo |
| 02 | diagnostico | Marcos Oliveira | Diagnóstico técnico e situação atual |
| 03 | planejador | Fernanda Costa | Plano mestre e cronograma |
| — | CHECKPOINT | — | Aprovação humana obrigatória |
| 04 | treinamento | Priscila Alves | Plano de treinamento e capacitação |
| 05 | migracao | Bruno Santos | Plano de migração de dados |
| 06 | golive | Cláudia Ferreira | Checklist de go-live |
| 07 | monitor | Tiago Ramos | Relatório de status |

---

## Conteúdo

### Regras de Negócio

1. **Execução sequencial:** Cada etapa do pipeline é executada em ordem. O output de cada etapa é o input da próxima via `deliverFrom`.
2. **Checkpoint obrigatório:** Entre a etapa 3 (planejador) e a etapa 4 (treinamento) há um checkpoint que exige aprovação humana antes de prosseguir.
3. **Versionamento de outputs:** Cada execução gera outputs em `output/v[N]/`, onde N incrementa a cada nova rodada.
4. **Persistência de estado:** O arquivo `state.json` registra progresso, status de cada agente e timestamps de execução.
5. **Contexto de empresa:** Todos os agentes carregam `_expxagents/_memory/company.md` para personalizar respostas com o perfil da Solucap.
6. **Memória de squad:** Cada squad mantém `_memory/memories.md` com aprendizados e padrões identificados em execuções anteriores.
7. **Lock de execução:** `squads/squad-lock.json` previne execuções concorrentes do mesmo squad.
8. **Nomes proibidos:** Os nomes "Leticia" e "Rafael" são banidos de qualquer persona, agente ou conteúdo gerado.

### Contexto Corporativo

**Empresa:** Solucap Sistemas  
**Setor:** Software industrial para recapagem de pneus  
**Presença:** Mais de 20 estados brasileiros  
**Produto:** Plataforma de gestão completa para borracharias (produção, finanças, vendas)  
**Tom:** Profissional, consultivo, orientado a solução

### Histórico de Execução

| Versão | Data | Cliente (teste) | Status |
|---|---|---|---|
| v1 | 23/04/2026 | Recapadora Modelo Ltda. | ✅ Concluído — 7 etapas + checkpoint aprovado |

---

## Responsável pelo Projeto

- **Nome:** Josimar Duarte do Nascimento
- **Papel:** Arquiteto e Desenvolvedor do sistema Solucap Plan
- **Empresa:** Solucap Sistemas
