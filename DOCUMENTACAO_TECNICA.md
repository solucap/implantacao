# Documentação Técnica — Solucap Implantação

> Plataforma de orquestração multi-agente para gestão de implantações de sistemas  
> **Empresa:** Solucap Sistemas | **Data:** Abril 2026

---

## Sumário

1. [Visão Geral](#visão-geral)
2. [Arquitetura](#arquitetura)
3. [Estrutura de Diretórios](#estrutura-de-diretórios)
4. [Framework ExpxAgents](#framework-expxagents)
5. [Catálogo de Agentes](#catálogo-de-agentes)
6. [Squads](#squads)
7. [Integrações MCP](#integrações-mcp)
8. [Configuração do Ambiente](#configuração-do-ambiente)
9. [Pipeline de Implantação](#pipeline-de-implantação)
10. [Boas Práticas e Templates](#boas-práticas-e-templates)

---

## Visão Geral

O projeto **Solucap Implantação** é uma plataforma baseada no framework **ExpxAgents**, que orquestra equipes de agentes de IA especializados para automatizar e padronizar o processo de implantação de sistemas em clientes da Solucap Sistemas.

**Solucap Sistemas** é uma empresa de software industrial voltada para o setor de recapagem de pneus, com presença em mais de 20 estados brasileiros. Sua plataforma cobre produção, finanças e vendas para borracharias e recapagens.

### Objetivos do Projeto

- Padronizar o processo de implantação de sistemas em clientes
- Automatizar geração de planos de projeto, diagnósticos e checklists
- Produzir materiais de treinamento, migração e go-live de forma consistente
- Orquestrar colaboração entre especialistas (agentes) de múltiplas áreas

---

## Arquitetura

```
┌─────────────────────────────────────────────────────────┐
│                     Claude Code CLI                      │
│              (Interface de execução principal)           │
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   Framework ExpxAgents                   │
│  ┌─────────────────┐   ┌──────────────────────────────┐ │
│  │ runner.pipeline  │   │    solution-architect         │ │
│  │ (Orquestrador)   │   │    (Design de squads)        │ │
│  └────────┬────────┘   └──────────────────────────────┘ │
│           │                                              │
│  ┌────────▼────────────────────────────────────────┐    │
│  │                    Squads                        │    │
│  │   Squad de Implantação (7 agentes especializados)│    │
│  └────────┬────────────────────────────────────────┘    │
└───────────┼─────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────────────┐
│                  Integrações MCP                       │
│  GitHub · PostgreSQL · Slack · Linear · Notion        │
│  Figma · Vercel · Sentry · Pencil                     │
└───────────────────────────────────────────────────────┘
```

### Modelo de Execução

O sistema opera de forma **orientada a pipelines**: cada squad define uma sequência de etapas, onde agentes especializados são acionados em ordem para produzir artefatos que compõem o resultado final da implantação.

---

## Estrutura de Diretórios

```
solucap_implantacao/
├── .env                          # Variáveis de ambiente
├── .gitignore
│
├── _expxagents/                  # Núcleo do framework
│   ├── core/
│   │   ├── best-practices/       # +30 templates de output
│   │   ├── onboarding/           # Guias de configuração
│   │   ├── prompts/              # Prompts reutilizáveis
│   │   ├── solution-architect.agent.md
│   │   ├── runner.pipeline.md
│   │   ├── skills.engine.md
│   │   └── visual-squad-guide.md
│   └── _memory/
│       ├── company.md            # Perfil da Solucap
│       └── preferences.md        # Preferências do usuário (pt-BR)
│
├── agents/                       # Catálogo de 89 agentes
│   ├── _catalog.yaml             # Índice mestre
│   ├── accounting/               # 6 agentes
│   ├── administrative/           # 4 agentes
│   ├── board/                    # 6 agentes
│   ├── commercial/               # 5 agentes
│   ├── compliance/               # 4 agentes
│   ├── customer-success/         # 5 agentes
│   ├── development/              # 18 agentes
│   ├── finance/                  # 4 agentes
│   ├── hr/                       # 6 agentes
│   ├── implantation/             # 5 agentes
│   ├── legal/                    # 4 agentes
│   ├── marketing/                # 8 agentes
│   ├── rnd/                      # 5 agentes
│   ├── support/                  # 5 agentes
│   └── training/                 # 4 agentes
│
├── mcps/                         # Integrações MCP
│   ├── _catalog.yaml
│   ├── figma.mcp.yaml
│   ├── github.mcp.yaml
│   ├── linear.mcp.yaml
│   ├── notion.mcp.yaml
│   ├── pencil.mcp.yaml
│   ├── postgresql.mcp.yaml
│   ├── sentry.mcp.yaml
│   ├── slack.mcp.yaml
│   └── vercel.mcp.yaml
│
└── squads/                       # Configurações de squads
    ├── @community/
    │   └── design-squad/         # Squad de design (7 agentes)
    ├── @thulio/
    │   ├── devops-squad/         # Squad DevOps (8 agentes)
    │   └── research-squad/       # Squad de pesquisa (8 agentes)
    ├── implantacao/
    │   └── gestao/atividades/
    │       └── implantacao-manager/  # Squad principal
    ├── _memory/                  # Memória compartilhada entre squads
    └── squad-lock.json
```

---

## Framework ExpxAgents

### O que é

ExpxAgents é uma plataforma de orquestração multi-agente **orientada a configuração**. Não possui código-fonte convencional (JS, Python, Java) — é inteiramente definida por arquivos YAML e Markdown.

### Componentes Principais

| Componente | Arquivo | Responsabilidade |
|---|---|---|
| **Runner** | `runner.pipeline.md` | Executa pipelines, gerencia estado e checkpoints |
| **Solution Architect** | `solution-architect.agent.md` | Projeta novos squads e pipelines |
| **Skills Engine** | `skills.engine.md` | Gerencia o ciclo de vida de habilidades |
| **Visual Squad Guide** | `visual-squad-guide.md` | Integração com outputs visuais (Pixi.js) |
| **Insight Hunter** | `prompts/insight-hunter.prompt.md` | Automação de pesquisa e análise |

### Ciclo de Vida de um Pipeline

```
1. Trigger (usuário ou automação)
        ↓
2. Runner carrega squad.yaml
        ↓
3. Execução sequencial de etapas
   ├── Agente acionado por etapa
   ├── Estado salvo em state.json
   └── Artefatos gerados em output/v[N]/
        ↓
4. Checkpoints de validação
        ↓
5. Entrega dos artefatos finais
```

### Formato de Definição de Agente

Cada agente segue a estrutura:

```markdown
---
id: agent-id
name: Nome do Agente
sector: setor
---

## Role
Definição do papel e especialidade

## Calibration
Tom, estilo de comunicação e personalidade

## Core Competencies
Lista de competências e habilidades

## Instructions
Entradas esperadas, saídas, critérios de qualidade
e anti-padrões a evitar
```

### Comandos CLI

```bash
/expxagents create [descrição]    # Projeta novo squad
/expxagents run <nome>            # Executa squad existente
/expxagents list                  # Lista todos os squads
/expxagents dashboard             # Abre dashboard Pixi.js
/expxagents virtual-office        # Interface de escritório virtual
/expxagents skills                # Gerencia ecossistema de skills
```

---

## Catálogo de Agentes

O projeto contém **89 agentes** organizados em **16 setores de negócio**:

| Setor | Qtd | Agentes Principais |
|---|---|---|
| **Development** | 18 | backend, frontend, QA, DevOps, security, data-engineer |
| **Marketing** | 8 | content-creator, SEO, social-media, email-marketing |
| **Board** | 6 | strategic-advisor, OKR-manager |
| **Accounting** | 6 | accountant, tax-compliance |
| **HR** | 6 | recruiter, onboarding, performance |
| **Commercial** | 5 | SDR, account-executive |
| **Customer Success** | 5 | CSM, churn-prevention |
| **Implantation** | 5 | deployment-manager, migration, go-live |
| **Compliance** | 4 | compliance-officer, privacy |
| **Administrative** | 4 | procurement, document-control |
| **Finance** | 4 | billing, controller, accounts, budget |
| **Legal** | 4 | contract-manager, legal-counsel |
| **Support** | 5 | L1/L2/L3-support, knowledge-base, SLA |
| **Training** | 4 | training-designer, onboarding-coach |
| **RnD** | 5 | market-researcher, prototype-builder |
| **Community** | — | design-ops |

### Agentes do Setor de Implantação

Os agentes centrais para o processo de implantação da Solucap:

| Agente | Função |
|---|---|
| **deployment-manager** | Gerencia o projeto de implantação end-to-end |
| **migration** | Planeja e executa migração de dados |
| **go-live** | Coordena a entrada em produção |
| + outros | Diagnóstico, configuração, treinamento |

---

## Squads

### O que é um Squad

Um squad é uma equipe de agentes configurada para executar um objetivo específico. Cada squad define:

- Lista de agentes participantes
- Pipeline de execução (etapas ordenadas)
- Referências a memória compartilhada
- Artefatos de saída esperados

### Squad Principal: Implantação Manager

**Localização:** `squads/implantacao/gestao/atividades/implantacao-manager/`

**Composto por 7 agentes especializados**, este squad gerencia o ciclo completo de implantação de sistemas em clientes da Solucap.

#### Pipeline de 7 Etapas

| Etapa | Artefato Produzido |
|---|---|
| 1. Abertura de Projeto | Termo de abertura, escopo definido |
| 2. Diagnóstico | Relatório de situação atual do cliente |
| 3. Plano Mestre | Cronograma e plano de projeto completo |
| 4. Plano de Treinamento | Programa de capacitação da equipe |
| 5. Plano de Migração | Estratégia de migração de dados |
| 6. Checklist de Go-live | Lista de verificação para entrada em produção |
| 7. Relatório de Status | Acompanhamento e indicadores do projeto |

**Indicado para:** empresas de software que implantam sistemas em clientes (ERP, SaaS).

### Outros Squads

| Squad | Localização | Agentes | Finalidade |
|---|---|---|---|
| **Design Squad** | `@community/design-squad` | 7 | Operações de design |
| **DevOps Squad** | `@thulio/devops-squad` | 8 | Infraestrutura e CI/CD |
| **Research Squad** | `@thulio/research-squad` | 8 | Pesquisa e inteligência de mercado |

---

## Integrações MCP

O projeto utiliza o **Model Context Protocol (MCP)** para integrar ferramentas externas diretamente ao fluxo dos agentes.

### Integrações Disponíveis

| Integração | Arquivo | Categoria | Uso Principal |
|---|---|---|---|
| **GitHub** | `github.mcp.yaml` | Desenvolvimento | PRs, issues, revisão de código |
| **PostgreSQL** | `postgresql.mcp.yaml` | Dados | Consultas e gestão do banco |
| **Slack** | `slack.mcp.yaml` | Comunicação | Mensagens e notificações da equipe |
| **Linear** | `linear.mcp.yaml` | Projetos | Gestão de tarefas e sprints |
| **Notion** | `notion.mcp.yaml` | Conhecimento | Base de conhecimento e wikis |
| **Figma** | `figma.mcp.yaml` | Design | Arquivos e componentes de design |
| **Vercel** | `vercel.mcp.yaml` | Infraestrutura | Deploys e projetos |
| **Sentry** | `sentry.mcp.yaml` | Monitoramento | Rastreamento de erros |
| **Pencil** | `pencil.mcp.yaml` | Design | Criação visual dentro do VS Code |

### Categorias de Integração

```yaml
categories:
  - development:    [github, postgresql]
  - communication:  [slack]
  - project-management: [linear]
  - knowledge:      [notion]
  - design:         [figma, pencil]
  - infrastructure: [vercel]
  - monitoring:     [sentry]
```

---

## Configuração do Ambiente

### Variáveis de Ambiente (`.env`)

| Variável | Descrição | Valor Padrão |
|---|---|---|
| `JWT_SECRET` | Chave de autenticação JWT | *(definida no .env)* |
| `PORT` | Porta do servidor local | `3001` |
| `CORS_ORIGIN` | Origem permitida para CORS | `http://localhost:3001` |
| `NODE_ENV` | Ambiente de execução | `development` |
| `BRIDGE_TIMEOUT_MS` | Timeout para operações de bridge | `300000` (5 min) |
| `POSTGRESQL_URL` | String de conexão PostgreSQL | *(definida no .env)* |

### Pré-requisitos

- **Claude Code CLI** instalado e configurado
- **Node.js** (para runtime do servidor local)
- **PostgreSQL** acessível via URL configurada
- Tokens de acesso configurados para cada integração MCP utilizada

### Memória do Sistema

O framework mantém dois tipos de memória:

**Memória da Empresa** (`_expxagents/_memory/company.md`):
- Perfil completo da Solucap Sistemas
- Tom de voz, setor, proposta de valor

**Preferências do Usuário** (`_expxagents/_memory/preferences.md`):
- Idioma: Português do Brasil (pt-BR)
- Usuário: Josimar
- Estilo de comunicação e preferências de output

**Memória Compartilhada de Squads** (`squads/_memory/`):
- Estado e contexto compartilhado entre execuções de squads

---

## Pipeline de Implantação

### Fluxo Completo de uma Implantação

```
Cliente solicita implantação
           │
           ▼
┌──────────────────────┐
│   Etapa 1: Abertura  │ → Termo de Abertura de Projeto
│   deployment-manager │
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│  Etapa 2: Diagnóstico│ → Relatório de Diagnóstico
│  (análise do cliente)│
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│  Etapa 3: Plano      │ → Cronograma Mestre
│  Mestre              │
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│  Etapa 4: Treinamento│ → Plano de Capacitação
│  training-designer   │
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│  Etapa 5: Migração   │ → Plano de Migração de Dados
│  migration agent     │
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│  Etapa 6: Go-live    │ → Checklist de Go-live
│  go-live agent       │
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│  Etapa 7: Status     │ → Relatório de Acompanhamento
│  deployment-manager  │
└──────────────────────┘
```

### Gestão de Estado

- Estado persistido em `state.json` por squad
- Outputs versionados em `output/v[N]/`
- Checkpoints de validação entre etapas críticas
- Suporte a retomada de execução interrompida

---

## Boas Práticas e Templates

O diretório `_expxagents/core/best-practices/` contém mais de 30 templates de output padronizados:

| Categoria | Templates Disponíveis |
|---|---|
| **Desenvolvimento** | API documentation, code review, deploy checklist |
| **Conteúdo** | Blog writing, copywriting, LinkedIn articles, Twitter/Instagram/YouTube |
| **Email** | Email marketing, newsletters |
| **Negócio** | Data analysis, landing pages, technical writing |
| **Outros** | Personas, case studies, whitepapers |

Estes templates garantem consistência nos artefatos produzidos pelos agentes independentemente de qual squad os aciona.

---

## Referências Rápidas

| Recurso | Localização |
|---|---|
| Índice de agentes | `agents/_catalog.yaml` |
| Índice de MCPs | `mcps/_catalog.yaml` |
| Squad principal | `squads/implantacao/gestao/atividades/implantacao-manager/` |
| README do squad | `squads/implantacao/gestao/atividades/implantacao-manager/README.md` |
| Perfil da empresa | `_expxagents/_memory/company.md` |
| Core do framework | `_expxagents/core/` |

---

*Documentação gerada em 27/04/2026 — Solucap Sistemas*
