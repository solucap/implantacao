# Frontend Revision — Design Spec

## Visão Geral

Revisão completa do frontend React do Solucap Plan: melhoria das 3 telas existentes (Consultor, Cliente, Admin) e criação de 2 novas (Relatório de Implantação, Executar Pipeline). O objetivo é elevar o visual ao padrão premium dark já estabelecido pelo `relatorio-implantacao.html`, com navegação global por sidebar de ícones.

**Stack:** React 18 + TypeScript + Vite + CSS puro (sem bibliotecas de UI)  
**Backend:** NestJS porta 3002  
**Frontend dev:** porta 5173

---

## Decisões de Design

### Navegação Global — Opção C: Sidebar de Ícones

Sidebar fixada na esquerda, presente em todas as telas, com largura ~52px. Contém apenas ícones (sem labels), com tooltip ao hover. Ícone ativo recebe fundo `rgba(99,102,241,.2)` com borda `#6366f1`.

**Ícones e rotas:**
- ⚡ Logo Solucap — home / consultor
- 🧑‍💼 ConsultorPage — `/consultor`
- ⚙️ AdminPage — `/admin`
- 📊 Relatório — `/relatorio/:id`
- 🚀 Executar Pipeline — `/executar`

**Comportamento:** A sidebar não redireciona o cliente. A rota `/cliente/:id` é isolada — sem sidebar global (acesso externo via link).

---

## Telas

### 1. ConsultorPage (`/consultor`) — Pipeline Central

**Layout:** duas colunas — lista de projetos à esquerda (~300px), detalhe do projeto selecionado à direita.

**Coluna esquerda:**
- Header com título "Meus Projetos" + botão "Novo Projeto"
- Lista de cards de projeto: nome do cliente, status badge (No Prazo / Em Risco / Atrasado), progresso percentual, go-live date
- Projeto selecionado destacado com borda `#6366f1`

**Coluna direita — detalhe do projeto:**
- Header: nome do cliente, status badge, go-live date
- **Pipeline visual central:** linha horizontal com 7 steps numerados. Steps concluídos em verde (`#22c55e`), step atual em roxo com glow (`#6366f1`), steps futuros em cinza. Step ativo exibe nome da fase abaixo.
- **Time de agentes:** row com avatares circulares (dicebear `adventurer`), nome abaixo. Agente ativo com borda colorida, agentes futuros com opacity 0.4.
- **Cards informativos:** Riscos monitorados (amarelo) + Documentos gerados (verde) + Próximas ações do cliente
- **Botões de ação:** "Ver Relatório →" e "Executar Pipeline →"

**Estado vazio:** quando nenhum projeto está selecionado, exibe placeholder central "Selecione um projeto".

---

### 2. ClientePage (`/cliente/:id`) — Relatório Completo

Tela isolada — sem sidebar global. Acessada por link externo enviado ao cliente.

**Layout:** header premium + conteúdo em scroll.

**Header:**
- Gradiente `linear-gradient(135deg, #1e1b4b, #312e81)`
- Logo Solucap + nome do cliente + status badge + go-live date

**Seções em scroll:**
1. **Time de Agentes** — avatares com nome, função e status (ativo/aguardando)
2. **Pipeline** — linha horizontal com 7 steps (mesmo estilo da ConsultorPage)
3. **Progresso por fase** — barras de progresso para cada fase com percentual
4. **Riscos monitorados** — cards com título, descrição, severidade (alto/médio/baixo)
5. **Documentos gerados** — lista com nome do doc, tipo, link de download
6. **Próximas ações do cliente** — lista clara com bullet points, sem jargão técnico
7. **Contato do consultor** — avatar + nome + email

**Dados:** carregados via `GET /api/projects/:id` do backend NestJS.

---

### 3. AdminPage (`/admin`) — Sidebar Interna com Seções

**Layout:** sidebar interna (~140px) à esquerda + painel de conteúdo à direita.

**Sidebar interna:**
- Seções com ícone + label: Squads, Regras, Execuções, Config
- Item ativo com fundo `rgba(99,102,241,.2)` e borda esquerda `#6366f1`

**Seção Squads:**
- Lista de squads com nome, número de agentes, número de projetos ativos, status badge
- Botão "Criar Squad" no topo
- Ao clicar num squad: painel lateral direito expande com lista de agentes do squad

**Seção Regras:**
- Lista de regras no formato `RULE XX-YY: IF campo = valor THEN action = AÇÃO`
- Badge colorido por action: BLOCK (vermelho), REQUIRE_TRAINING (amarelo), PASS (verde)
- Botão "Adicionar Regra" — abre form inline

**Seção Execuções:**
- Tabela: ID, cliente, squad, status, data, duração
- Status: Em Execução (roxo pulsando), Concluído (verde), Bloqueado (vermelho), Falhou (cinza)
- Clique na linha: expande detalhe com outputs dos agentes
- Filtros por status e data

**Seção Config:**
- Formulário simples: API keys, configurações de notificação, usuários do sistema

**Dados:** carregados via `GET /admin/squads`, `GET /admin/rules`, `GET /admin/executions`, `GET /admin/config`.

---

### 4. Relatório de Implantação (`/relatorio/:id`) — Split View

**Layout:** painel esquerdo fixo (~180px) com sumário navegável + painel direito com conteúdo da seção ativa.

**Painel esquerdo:**
- Título do projeto + status badge
- Lista de seções clicáveis: Visão Geral, Time de Agentes, Análise por Agente, Riscos, Próximas Ações, Documentos
- Seção ativa com borda esquerda `#6366f1`
- Rodapé: botões "Baixar PDF" e "Compartilhar Link"

**Seção Visão Geral:**
- Cards: Progresso geral (%), Fases concluídas (X/7), Riscos identificados (#), Go-live date + status
- Barra de progresso geral

**Seção Time de Agentes:**
- Grid de cards de agente: avatar, nome, função, status, output resumido

**Seção Análise por Agente:**
- Accordion — um item por agente
- Expandido: markdown do output, JSON do context, regras aplicadas e resultado

**Seção Riscos:**
- Cards de risco: título, descrição, severidade, agente que identificou, mitigação sugerida

**Seção Próximas Ações:**
- Lista numerada por prioridade, com responsável (cliente ou Solucap)

**Seção Documentos:**
- Grid de cards: nome do doc, tipo, data de geração, link de download

**Dados:** carregados via `GET /api/executions/:id/report`.

---

### 5. Executar Pipeline (`/executar`) — Split Config + Live Output

**Layout:** painel esquerdo fixo (~200px) com formulário de configuração + painel direito com progresso em tempo real.

**Painel esquerdo:**
- Select: Cliente (lista de clientes ativos)
- Select: Squad (lista de squads disponíveis)
- Textarea: Problema / contexto (opcional)
- Botão "▶ Executar" — roxo, desabilitado até cliente + squad selecionados
- Após execução iniciada: botão muda para "⏹ Cancelar" (cinza)

**Painel direito — progresso em tempo real:**
- Header: "Execução em andamento" com badge pulsando roxo
- Lista de steps (um por agente): cada step tem ícone de status (pendente → em execução → concluído/bloqueado), nome do agente, e duração ao concluir
- Step em execução: animação de loading sutil
- Step concluído: exibe resumo do output (1-2 linhas)
- Step bloqueado: vermelho com motivo do bloqueio
- **Preview de output:** ao final de cada step, mini-card com `risco`, `prioridade` e `action` extraídos do JSON
- **Resultado final:** quando pipeline conclui, exibe status geral (Aprovado / Bloqueado / Requer Treinamento) + botões "Ver Relatório Completo →" e "Nova Execução"

**Comunicação:** polling `GET /api/executions/:id/status` a cada 2s (sem WebSocket por ora).

---

## Paleta de Cores (Dark Premium)

```
Background principal:  #0f1117
Background card:       #1a1d27
Background elevated:   #22263a
Border sutil:          #2e3352
Border active:         #6366f1

Roxo principal:        #6366f1
Roxo claro:            #818cf8
Roxo texto:            #a5b4fc

Verde sucesso:         #22c55e
Amarelo aviso:         #eab308
Vermelho erro:         #ef4444

Texto principal:       #e2e8f0
Texto secundário:      #94a3b8
Texto desabilitado:    #64748b
Texto muito fraco:     #334155

Gradiente header:      linear-gradient(135deg, #1e1b4b, #312e81)
```

---

## Estrutura de Arquivos Frontend

```
src/frontend/src/
  components/
    Sidebar.tsx              # sidebar global de ícones
    PipelineBar.tsx          # linha horizontal de steps reutilizável
    AgentAvatar.tsx          # avatar circular com status
    StatusBadge.tsx          # badge colorido por status
  pages/
    ConsultorPage.tsx        # /consultor
    ClientePage.tsx          # /cliente/:id
    AdminPage.tsx            # /admin — com sub-seções
    RelatorioPage.tsx        # /relatorio/:id
    ExecutarPage.tsx         # /executar
  styles/
    global.css               # tokens de cor, reset, tipografia
    sidebar.css
    consultor.css
    cliente.css
    admin.css
    relatorio.css
    executar.css
  api/
    client.ts                # fetch wrapper com base URL porta 3002
    projects.ts              # GET /api/projects, GET /api/projects/:id
    executions.ts            # GET /api/executions, POST /api/executions/run
    admin.ts                 # GET /admin/*
```

---

## Componentes Reutilizáveis

### `PipelineBar`
Props: `steps: string[]`, `currentStep: number`, `completedSteps: number[]`  
Renderiza linha horizontal com steps numerados. Usado em ConsultorPage e ClientePage.

### `AgentAvatar`
Props: `seed: string`, `name: string`, `active?: boolean`, `opacity?: number`  
Usa `https://api.dicebear.com/9.x/adventurer/svg?seed={seed}`. Borda colorida quando ativo.

### `StatusBadge`
Props: `status: 'on-track' | 'at-risk' | 'delayed' | 'completed' | 'blocked' | 'running'`  
Retorna span com cor e texto correspondente.

### `Sidebar`
Props: `activePath: string`  
Sidebar global 52px com ícones. Não renderizada na rota `/cliente/:id`.

---

## Backend — Endpoints Necessários

Endpoints existentes no NestJS (porta 3002) que o frontend vai consumir:

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/projects` | Lista projetos do consultor |
| GET | `/api/projects/:id` | Detalhe do projeto (para ClientePage) |
| POST | `/api/executions/run` | Dispara pipeline |
| GET | `/api/executions/:id/status` | Status da execução (polling) |
| GET | `/api/executions/:id/report` | Dados completos para RelatorioPage |
| GET | `/admin/squads` | Lista squads |
| GET | `/admin/rules` | Lista regras |
| GET | `/admin/executions` | Lista execuções |
| GET | `/admin/config` | Configurações |

Endpoints que **não existem** e precisam ser criados no backend:
- `GET /api/projects` — lista projetos
- `GET /api/projects/:id` — detalhe projeto
- `GET /api/executions/:id/report` — relatório completo estruturado

---

## Ordem de Implementação

1. **Setup global** — tokens CSS, Sidebar, roteamento React Router
2. **ConsultorPage** — maior impacto visual, tela principal
3. **AdminPage** — mais complexa, 4 sub-seções
4. **ClientePage** — isolada, sem sidebar
5. **RelatorioPage** — split view + seções
6. **ExecutarPage** — formulário + polling
7. **Endpoints backend ausentes** — criados conforme necessidade de cada tela

---

## Critérios de Sucesso

- Visual consistente com `relatorio-implantacao.html` (dark premium, paleta `#0f1117`)
- Sidebar global presente e funcional em todas as telas exceto `/cliente/:id`
- Dados reais carregados do backend NestJS porta 3002
- Sem bibliotecas de UI externas (CSS puro, mantendo padrão atual)
- Todas as 5 telas responsivas para viewport >= 1024px
