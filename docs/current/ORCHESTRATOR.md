# Orquestração — Solucap Plan

## Descrição

O orquestrador do Solucap Plan é o componente **`runner.pipeline.md`**, localizado em `_expxagents/core/`. Ele define o protocolo de execução de pipelines: carregamento de contexto, sequenciamento de agentes, gestão de estado, checkpoints e persistência de outputs.

Não há fila de mensagens (BullMQ ou similar) — a execução é síncrona e sequencial, coordenada diretamente pelo Claude AI através do Claude Code CLI.

---

## Estrutura

### Componentes do Orquestrador

| Componente | Arquivo | Função |
|---|---|---|
| Runner | `_expxagents/core/runner.pipeline.md` | Motor principal de execução |
| Solution Architect | `_expxagents/core/solution-architect.agent.md` | Design e edição de squads |
| Skills Engine | `_expxagents/core/skills.engine.md` | Gestão de MCPs e skills |
| Lock Manager | `squads/squad-lock.json` | Controle de concorrência |
| State Manager | `squads/[path]/state.json` | Persistência de estado |

---

## Conteúdo

### Fluxo de Execução Completo

```
TRIGGER: /expxagents run <caminho-do-squad>
         │
         ▼
1. INICIALIZAÇÃO
   ├── Lê squad.yaml                    → configuração do squad
   ├── Lê _expxagents/_memory/company.md → contexto da Solucap
   ├── Lê squads/[path]/_memory/memories.md → aprendizados anteriores
   ├── Verifica squad-lock.json         → previne execução concorrente
   └── Inicializa state.json            → status: pending
         │
         ▼
2. LOOP DE ETAPAS (para cada step no pipeline)
   ├── Atualiza state.json              → status: running, stepIndex: N
   ├── Carrega prompt do agente         → agents/[agente].md
   ├── Injeta contexto:
   │     - company.md
   │     - memories.md
   │     - output da etapa anterior (deliverFrom)
   ├── Executa agente (inline ou subagente Claude)
   ├── Salva output → output/v[N]/step-0N.md
   └── Atualiza state.json              → status: done
         │
         ▼
3. CHECKPOINT (se definido no pipeline)
   ├── Pausa execução
   ├── Apresenta output atual ao usuário
   ├── Aguarda aprovação ou revisão
   └── Retoma a partir do próximo step
         │
         ▼
4. FINALIZAÇÃO
   ├── Atualiza state.json              → status: completed
   ├── Atualiza _memory/memories.md     → registra aprendizados
   └── Libera squad-lock.json
```

### Definição de Pipeline (squad.yaml)

```yaml
pipeline:
  # Step de agente — execução normal
  - step: diagnostico
    agent: diagnostico
    # deliverFrom: nome-da-etapa-anterior (opcional)

  # Step de checkpoint — aguarda aprovação humana
  - step: aprovacao
    type: checkpoint
    message: "Plano mestre gerado. Aprovar para continuar?"

  # Step com injeção de contexto anterior
  - step: treinamento
    agent: treinamento
    deliverFrom: planejador
```

### Tipos de Step

| Tipo | Comportamento |
|---|---|
| `agent` (padrão) | Executa agente e salva output em Markdown |
| `checkpoint` | Pausa pipeline, exibe output acumulado, aguarda input humano |

### Gestão de Estado (state.json)

O runner atualiza `state.json` em três momentos para cada etapa:

1. **Antes da execução:** `status: running`, timestamp `startedAt`
2. **Após conclusão:** `status: done`, timestamp `completedAt`
3. **Em falha:** `status: failed`, mensagem de erro

O arquivo permite retomada de execução interrompida a partir da última etapa concluída.

### Injeção de Contexto

Em cada etapa, o agente recebe automaticamente:

```
CONTEXTO INJETADO:
├── Perfil da empresa (company.md)
│     → Nome, setor, produto, tom de comunicação
├── Preferências do usuário (preferences.md)
│     → Idioma (pt-BR), IDE, estilo de output
├── Memória do squad (memories.md)
│     → Histórico de execuções, padrões, lições aprendidas
└── Output da etapa anterior (deliverFrom)
      → Markdown completo da etapa referenciada
```

### Tratamento de Falhas

O runner define comportamentos via `on_fail` no squad.yaml:

```yaml
pipeline:
  - step: migracao
    agent: migracao
    on_fail: abort     # Para toda a execução
    # on_fail: skip    # Pula a etapa e continua
    # on_fail: retry   # Tenta novamente (1 vez)
```

Comportamento padrão (sem `on_fail`): **abort** — interrompe o pipeline e registra falha no `state.json`.

### Controle de Concorrência

O arquivo `squads/squad-lock.json` previne execuções simultâneas:

```json
{
  "locked": true,
  "squad": "implantacao-manager",
  "lockedAt": "2026-04-23T00:00:00Z"
}
```

O lock é liberado automaticamente ao final da execução (sucesso ou falha tratada).

### Versionamento de Outputs

Cada execução completa incrementa a versão do diretório de output:

```
output/
  v1/     ← Execução inicial (23/04/2026 — Recapadora Modelo Ltda.)
    step-01.md ... step-07.md
    relatorio-implantacao.html
  v2/     ← Próxima execução
```

### Memória Pós-Execução

Ao concluir, o runner atualiza `_memory/memories.md` com:

- Registro da execução (versão, data, cliente, status)
- Padrões identificados na execução
- Lições aprendidas
- Atualização da tabela de clientes atendidos

### Skills Disponíveis para Agentes

```yaml
skills:
  - web_search     # Busca na web em tempo real
  - web_fetch      # Faz requisição HTTP para URLs externas
```

---

## Features Avançadas do Pipeline

Campos opcionais disponíveis nos steps do `squad.yaml` que habilitam comportamentos avançados:

### `model_tier`

Define a capacidade do modelo de IA usado naquele step. Valores disponíveis:

| Valor | Uso recomendado |
|---|---|
| `fast` | Steps simples, triagem, decisões binárias |
| `standard` | Steps de implementação padrão (default) |
| `powerful` | Steps complexos: análise de código, geração de design system, auditoria |

**Exemplo:**
```yaml
- id: step-00
  agent: orientador
  model_tier: fast

- id: step-04
  agent: design-system-engineer
  model_tier: powerful
```

### `condition`

Permite execução condicional de um step. O runner avalia a condição com base no estado atual do squad. Se a condição não for satisfeita, o step é pulado automaticamente.

**Sintaxe:** `condition: "variavel == valor"`

**Exemplos:**
```yaml
- id: step-00b
  agent: code-auditor
  condition: "modo == redesign"   # executa apenas em modo redesign

- id: step-10-delphi
  agent: delphi-specialist
  condition: "stack == delphi"    # executa apenas se a stack for Delphi
```

### `produces_format`

Flag booleana que marca steps cujo output é um artefato estruturado (ex: DESIGN.md, YAML de handoff). O runner trata esses outputs de forma especial — eles ficam disponíveis para outros steps via `deliverFrom` e são versionados separadamente no diretório de output.

**Exemplo:**
```yaml
- id: step-04
  agent: design-system-engineer
  produces_format: true   # output: DESIGN.md com tokens, paleta e tipografia
```

---

## Responsável pelo Projeto

- **Nome:** Josimar Duarte do Nascimento
- **Papel:** Arquiteto e Desenvolvedor do sistema Solucap Plan
- **Empresa:** Solucap Sistemas
