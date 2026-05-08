# Design Spec — Frontend Implantação (Solucap Plan)

**Data:** 2026-04-29
**Autor:** Josimar Duarte do Nascimento — Solucap Sistemas
**Status:** Aprovado para implementação

---

## Visão Geral

Frontend React embutido em `src/frontend/` dentro do projeto `solucap-plan`. Expõe duas visões distintas do módulo de implantação: uma para o **consultor Solucap** (gestão de todos os projetos) e uma para o **cliente** (acompanhamento do próprio projeto). Consome a API REST NestJS já existente na porta 3002.

---

## Arquitetura

```
src/
  frontend/
    index.html          # Entry point
    main.tsx            # React root
    App.tsx             # Router principal
    pages/
      ConsultorPage.tsx       # Visão do consultor (Master/Detail)
      ClientePage.tsx         # Visão do cliente (página única)
    components/
      StatusBadge.tsx         # Badge de status reutilizável
      ProjectList.tsx         # Lista de projetos (painel esquerdo)
      ProjectDetail.tsx       # Detalhes do projeto (painel direito)
      NextStepsList.tsx        # Lista de próximas ações
      TrilhaConhecimento.tsx  # Trilha de conhecimento
      StepModal.tsx           # Modal ao clicar em uma ação
      ProgressTrack.tsx       # Trilha de progresso com etapas
    hooks/
      useProjects.ts          # Fetch da lista de projetos
      useHistory.ts           # Fetch do histórico por projectId
      usePipeline.ts          # POST /implantation/run
    tokens.css                # Design tokens (cores, espaçamento, radius)
```

**Stack:** React 18 + TypeScript + Vite (sem dependências de UI — CSS puro com design tokens)

**Roteamento:**
- `/` → redireciona para `/consultor`
- `/consultor` → visão do consultor (Master/Detail)
- `/cliente/:projectId` → visão do cliente (página única)

---

## Visão do Consultor (`/consultor`)

### Layout: Master/Detail

Painel esquerdo fixo (280px) com lista de projetos. Painel direito ocupa o restante.

### Painel esquerdo — Lista de projetos

- Campo de busca por nome de cliente
- Cada item exibe: nome do cliente + `StatusBadge` + data relativa (ex: "há 2h")
- Item ativo destacado com borda verde `#00B37E`
- Dados: `GET /implantation/history/:projectId` agregado por projeto

### Painel direito — Detalhes do projeto

Seções em ordem:

1. **Header:** nome do cliente + `StatusBadge` + project ID
2. **Status Card:** status em destaque + descrição da regra disparada + botões "Nova Execução" e "Ver detalhes"
3. **Stats:** 3 cards — total de execuções / nível de risco / ações pendentes
4. **Próximas Ações:** lista com chevron → abre `StepModal` ao clicar
5. **Histórico:** timeline de execuções com status, data e ID resumido

### Ação "Nova Execução"

Chama `POST /implantation/run` com `{ projectId, input: { cliente } }` e recarrega o painel ao concluir.

---

## Visão do Cliente (`/cliente/:projectId`)

Página única, sem navegação lateral. Acesso restrito ao próprio projeto (read-only).

### Seções em ordem:

1. **Hero:** nome do cliente + `StatusBadge` em linguagem de negócio + timestamp
2. **Progresso da Implantação:** barra de % + trilha de etapas (concluído / atual / pendente / go-live)
3. **Alerta:** card vermelho quando status = `blocked`, com mensagem em português simples
4. **Próximas Ações:** lista numerada → abre `StepModal` ao clicar
5. **Trilha de Conhecimento:** módulos com status (concluído / em andamento / bloqueado), tipo (vídeo/leitura/exercício) e tempo estimado
6. **Histórico:** lista simplificada sem termos técnicos

### Linguagem

Traduzir termos técnicos para linguagem de negócio:
- `blocked` → "Atenção necessária"
- `approved` → "Etapa concluída"
- `running` → "Em andamento"
- `rule_evaluations` → não exposto ao cliente

---

## Componente: StepModal

Abre ao clicar em qualquer próxima ação (tanto na visão do consultor quanto na do cliente).

**Conteúdo:**
- Ícone + tag de categoria + título da ação
- Descrição explicativa
- Checklist do que será aprendido/feito
- Materiais de apoio (vídeo, PDF, agendamento com consultor)
- Botões: "Fechar" e "Acessar trilha completa"

**Comportamento:** fecha ao clicar no overlay ou no botão ✕.

---

## Componente: TrilhaConhecimento

Exibido na visão do cliente. Cada item da trilha tem:
- Ícone de status (✅ concluído / ativo / 🔒 bloqueado)
- Nome do módulo
- Tipo (🎬 vídeo / 📄 leitura / 📋 exercício) + tempo estimado
- Badge de status

Items bloqueados são `opacity: 0.45` e `cursor: not-allowed`. Desbloqueiam sequencialmente conforme o anterior é concluído.

---

## Design Tokens

Arquivo `tokens.css` na raiz do frontend:

```css
:root {
  /* Status */
  --color-status-running:  #3B82F6;
  --color-status-approved: #00B37E;
  --color-status-blocked:  #EF4444;
  --color-status-idle:     #6B7280;

  /* Surfaces */
  --color-surface-page:    #141414;
  --color-surface-card:    #1C1C1C;
  --color-surface-hover:   #222222;

  /* Text */
  --color-text-primary:    #F4F4F4;
  --color-text-secondary:  #9CA3AF;
  --color-text-muted:      #6B7280;

  /* Brand */
  --color-brand:           #00B37E;
  --color-brand-dim:       #00B37E22;

  /* Borders */
  --color-border:          #2a2a2a;

  /* Spacing */
  --spacing-2: 8px;
  --spacing-4: 16px;
  --spacing-6: 24px;
  --spacing-8: 32px;

  /* Radius */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 14px;
  --radius-full: 9999px;
}
```

---

## API — Endpoints consumidos

| Método | Rota | Usado em |
|--------|------|----------|
| `POST` | `/implantation/run` | Botão "Nova Execução" (consultor) |
| `GET` | `/implantation/history/:projectId` | Painel de detalhes + visão cliente |

**Nota:** endpoint `GET /implantation/projects` (lista todos os projetos) ainda não existe no backend — precisará ser criado junto com a implementação do frontend.

---

## Rotas e Acesso

| Rota | Visão | Acesso |
|------|-------|--------|
| `/consultor` | Consultor | Interno Solucap |
| `/cliente/:projectId` | Cliente | Link enviado ao cliente |

Não há autenticação nesta versão — acesso por URL direta. Autenticação fica fora do escopo desta spec.

---

## Fora do Escopo

- Autenticação / login
- Edição de next steps pelo cliente
- Notificações em tempo real (WebSocket)
- Versão mobile responsiva (desejável futuro)
- Integração com trilha de conhecimento real (conteúdo mockado nesta versão)

---

## Mockups de Referência

Salvos em `.superpowers/brainstorm/`:
- `mockup-master-detail.html` — visão do consultor
- `mockup-cliente.html` — visão do cliente
- `mockup-trilha.html` — trilha de conhecimento + modal

---

*Solucap Sistemas | 29/04/2026*
