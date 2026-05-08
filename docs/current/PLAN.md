# Plano de Desenvolvimento — Solucap Plan

## Descrição

Plano arquitetural do sistema Solucap Plan baseado na estrutura real implementada. O sistema é 100% configuration-driven — não há código-fonte compilado. Toda a lógica reside em arquivos YAML e Markdown executados pelo Claude AI via Claude Code CLI.

---

## Estrutura

### Camadas Arquiteturais

```
Camada 1 — Interface
  Claude Code CLI + ExpxAgents Skill (.claude/skills/expxagents/SKILL.md)

Camada 2 — Framework Core
  _expxagents/core/
    runner.pipeline.md       → Motor de execução de pipelines
    solution-architect.md    → Design de squads
    skills.engine.md         → Gestão de skills/MCPs
    visual-squad-guide.md    → Dashboard React 18 + TypeScript + Vite

Camada 3 — Contexto e Memória
  _expxagents/_memory/
    company.md               → Perfil Solucap (injetado em todos os agentes)
    preferences.md           → Preferências do usuário (idioma, IDE, estilo)
    marketplace-credentials  → Credenciais de marketplace

Camada 4 — Agentes
  agents/[setor]/[agente].agent.md   → 89 agentes base
  squads/[squad]/agents/[agente].md  → Overrides por squad

Camada 5 — Squads e Pipelines
  squads/[path]/squad.yaml           → Definição do squad
  squads/[path]/state.json           → Estado de execução
  squads/[path]/_memory/memories.md  → Aprendizados acumulados
  squads/[path]/output/v[N]/         → Artefatos gerados

Camada 6 — Integrações
  mcps/[integração].mcp.yaml         → 9 MCPs configurados
```

---

## Conteúdo

### Arquitetura Real do Projeto

#### Estrutura de Arquivos

```
solucap_implantacao/
├── .env                              # JWT_SECRET, PORT=3001, NODE_ENV=development
├── .gitignore                        # Exclui: node_modules, .env, state.json, outputs
├── DOCUMENTACAO_TECNICA.md           # Documentação técnica geral
│
├── _expxagents/                      # Framework core
│   ├── core/
│   │   ├── runner.pipeline.md
│   │   ├── solution-architect.agent.md
│   │   ├── skills.engine.md
│   │   ├── visual-squad-guide.md
│   │   ├── prompts/insight-hunter.prompt.md
│   │   ├── onboarding/design-system-setup.md
│   │   └── best-practices/           # 35+ templates de output
│   └── _memory/
│       ├── company.md
│       ├── preferences.md
│       └── marketplace-credentials.md
│
├── agents/                           # 89 agentes base em 16 setores
│   └── _catalog.yaml
│
├── mcps/                             # 9 integrações MCP
│   └── _catalog.yaml
│
├── squads/
│   ├── squad-lock.json               # Mutex de execução
│   ├── _memory/memories.md           # Memória cross-squad
│   ├── implantacao/gestao/atividades/implantacao-manager/
│   ├── @thulio/devops-squad/
│   ├── @thulio/research-squad/
│   └── @community/design-squad/
│
└── docs/
    ├── changelog.md
    └── current/                      # Documentação técnica viva
```

#### Configuração de Ambiente

| Variável | Valor | Uso |
|---|---|---|
| `JWT_SECRET` | hash 64 chars | Autenticação do servidor local |
| `PORT` | `3001` | Porta do servidor ExpxAgents |
| `CORS_ORIGIN` | `http://localhost:3001` | CORS para dashboard |
| `NODE_ENV` | `development` | Ambiente atual |
| `BRIDGE_TIMEOUT_MS` | `300000` | Timeout de 5 min para operações de bridge |

#### Fluxo de Execução de um Squad

```
1. Usuário executa: /expxagents run <caminho-do-squad>
2. Runner lê squad.yaml → carrega configuração
3. Runner lê company.md → injeta contexto da Solucap
4. Runner lê _memory/memories.md → injeta aprendizados anteriores
5. Para cada step no pipeline:
   a. Atualiza state.json (status: running, stepIndex: N)
   b. Carrega prompt do agente definido no step
   c. Injeta output do step anterior (deliverFrom)
   d. Executa agente (inline ou subagente)
   e. Salva output em output/v[N]/step-0N.md
   f. Atualiza state.json (status: done)
6. Em checkpoint: pausa e aguarda aprovação humana
7. Ao final: state.json → status: completed
```

#### Formato de squad.yaml

```yaml
code: squad-identifier
name: Nome do Squad
description: Descrição do objetivo
version: "1.0"

company: ../../_memory/company.md
preferences: ../../_memory/preferences.md
memory: ./_memory/memories.md

agents:
  - id: agent-id
    name: Nome do Agente
    icon: emoji
    avatar: url-opcional
    prompt: ./agents/agent-file.md

pipeline:
  - step: nome-da-etapa
    agent: agent-id
    deliverFrom: etapa-anterior   # opcional

  - step: checkpoint
    type: checkpoint
    message: "Mensagem de aprovação"

  - step: proxima-etapa
    agent: outro-agent-id
    deliverFrom: etapa-anterior

skills:
  - web_search
  - web_fetch
```

#### Formato de state.json

```json
{
  "squad": "nome-do-squad",
  "status": "completed",
  "step": { "current": 7, "total": 7 },
  "agents": [
    {
      "id": "gestor-projeto",
      "name": "Rodrigo Mendes",
      "status": "done",
      "stepIndex": 1,
      "startedAt": "2026-04-23T00:00:00Z",
      "completedAt": "2026-04-23T00:01:00Z"
    }
  ],
  "startedAt": "2026-04-23T00:00:00Z",
  "updatedAt": "2026-04-23T00:07:00Z"
}
```

### Squads Implementados

#### Implantação Manager (Squad Principal)

**Caminho:** `squads/implantacao/gestao/atividades/implantacao-manager/`  
**Versão atual:** v1 (concluída em 23/04/2026)  
**Agentes:** 7 com personas nomeadas  
**Pipeline:** 7 etapas + 1 checkpoint  

**Artefatos produzidos (output/v1/):**
- `step-01.md` — Abertura de projeto
- `step-02.md` — Diagnóstico
- `step-03.md` — Plano mestre
- `step-04.md` — Plano de treinamento
- `step-05.md` — Plano de migração
- `step-06.md` — Checklist de go-live
- `step-07.md` — Relatório de status
- `relatorio-implantacao.html` — Relatório consolidado em HTML

#### DevOps Squad

**Caminho:** `squads/@thulio/devops-squad/`  
**Agentes:** 8 (devops-chief, ci-cd-architect, container-specialist, kubernetes-architect, cloud-architect, sre-engineer, security-ops, platform-engineer)

#### Design Squad

**Caminho:** `squads/@community/design-squad/`  
**Agentes:** 7 (design-chief, design-system-architect, design-ops-lead, ux-researcher, ui-designer, design-scaling-advisor, handoff-engineer)

#### Research Squad

**Caminho:** `squads/@thulio/research-squad/`  
**Agentes:** 8 (research-chief, market-researcher, competitive-analyst, consumer-analyst, industry-analyst, data-researcher, strategic-advisor, trend-analyst)

---

## Responsável pelo Projeto

- **Nome:** Josimar Duarte do Nascimento
- **Papel:** Arquiteto e Desenvolvedor do sistema Solucap Plan
- **Empresa:** Solucap Sistemas
