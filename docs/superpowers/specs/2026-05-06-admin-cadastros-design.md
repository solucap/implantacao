# Admin Cadastros — Design Spec

## Visão Geral

Adicionar 4 seções de cadastro à AdminPage: Clientes, Projetos, Usuários e Planos de Implantação. Os dados são carregados de mock local (sem API). O formulário de criar/editar é inline expansível — clicar num registro o expande mostrando os campos editáveis.

**Stack:** React 18 + TypeScript + inline styles + CSS vars dark premium  
**Sem bibliotecas de UI externas**

---

## Navegação

### AdminSidebar — Grupo "Cadastros" expansível

O tipo `AdminSection` e o array `SECTIONS` em `AdminSidebar.tsx` são expandidos:

- Adicionar seções: `'clientes' | 'projetos' | 'usuarios' | 'planos'`
- Um item **📂 Cadastros** aparece após separador visual abaixo de "Config"
- Ao clicar em "Cadastros": alterna `cadastrosOpen` (boolean local na sidebar)
- Quando aberto, exibe 4 sub-itens com indent de 8px
- O grupo permanece aberto enquanto qualquer sub-seção estiver ativa
- Estado `cadastrosOpen` inicia como `true` se `activeSection` for uma das 4 sub-seções

```
Admin
  🤖 Squads
  📋 Regras
  ⚡ Execuções
  ⚙️ Config
  ──────────
  📂 Cadastros ▾
    🏢 Clientes
    📁 Projetos
    👤 Usuários
    📋 Planos
```

---

## Comportamento do Form Inline

Aplicado igualmente às 4 seções:

- Lista de cards; cada card tem botão de editar (ícone ✏️ visível no hover)
- Clicar em qualquer lugar do card (ou no ✏️) abre o form **abaixo do card** (expand), empurrando os demais para baixo
- Botão **"+ Novo [entidade]"** no cabeçalho da seção: adiciona card novo já expandido no topo
- **Apenas um registro aberto por vez** — abrir outro fecha o anterior automaticamente
- **Salvar**: atualiza o item no array de estado local, colapsa o form
- **Cancelar / ✕**: colapsa sem salvar
- Sem chamadas de API — tudo em `useState` inicializado com mock

---

## Seção Clientes

**Arquivo:** `src/frontend/src/components/admin/cadastros/ClientesList.tsx`

**Mock (4 registros):**
```ts
const MOCK_CLIENTES: Cliente[] = [
  { id: 'c1', nome: 'Recapadora Modelo Ltda.', setor: 'Recapagem', cnpj: '12.345.678/0001-90', contato: 'Marcos Silva', email: 'marcos@recapadora.com.br', status: 'ativo' },
  { id: 'c2', nome: 'Borracharia Central S/A', setor: 'Varejo', cnpj: '98.765.432/0001-10', contato: 'Ana Paula', email: 'ana@borracharia.com.br', status: 'implantacao' },
  { id: 'c3', nome: 'Pneus Norte Distribuidora', setor: 'Distribuição', cnpj: '45.678.901/0001-23', contato: 'Roberto Lima', email: 'roberto@pneusnorte.com.br', status: 'ativo' },
  { id: 'c4', nome: 'AutoPneus Sudeste ME', setor: 'Varejo', cnpj: '67.890.123/0001-45', contato: 'Carla Mendes', email: 'carla@autopneus.com.br', status: 'inativo' },
];
```

**Interface:**
```ts
interface Cliente {
  id: string;
  nome: string;
  setor: 'Recapagem' | 'Varejo' | 'Distribuição' | 'Indústria' | 'Serviços' | 'Outro';
  cnpj: string;
  contato: string;
  email: string;
  status: 'ativo' | 'implantacao' | 'inativo';
}
```

**Campos do form inline:**
- Nome da empresa (text input)
- Setor (select)
- CNPJ (text input)
- Nome do contato (text input)
- Email (text input)
- Status (select: Ativo / Em implantação / Inativo)

**Card display:** nome + setor + status badge

---

## Seção Projetos

**Arquivo:** `src/frontend/src/components/admin/cadastros/ProjetosList.tsx`

**Mock (3 registros):**
```ts
const MOCK_PROJETOS: Projeto[] = [
  { id: 'p1', nome: 'Implantação Recapadora Modelo', clienteId: 'c1', squad: 'implantacao-manager', goLive: '2026-07-15', faseAtual: 3, status: 'em-andamento' },
  { id: 'p2', nome: 'Implantação Borracharia Central', clienteId: 'c2', squad: 'implantacao-manager', goLive: '2026-08-30', faseAtual: 1, status: 'em-andamento' },
  { id: 'p3', nome: 'Revisão Pneus Norte', clienteId: 'c3', squad: 'implantacao-manager', goLive: '2026-06-01', faseAtual: 7, status: 'concluido' },
];
```

**Interface:**
```ts
interface Projeto {
  id: string;
  nome: string;
  clienteId: string;
  squad: string;
  goLive: string; // ISO date YYYY-MM-DD
  faseAtual: number; // 1–7
  status: 'em-andamento' | 'concluido' | 'pausado' | 'cancelado';
}
```

**Campos do form inline:**
- Nome do projeto (text input)
- Cliente (select com nomes dos MOCK_CLIENTES)
- Squad (select: implantacao-manager, devops-squad, design-squad)
- Go-live date (date input)
- Fase atual (select 1–7)
- Status (select)

**Card display:** nome + cliente + go-live + status badge + barra de progresso (faseAtual/7)

---

## Seção Usuários

**Arquivo:** `src/frontend/src/components/admin/cadastros/UsuariosList.tsx`

**Mock (3 registros):**
```ts
const MOCK_USUARIOS: Usuario[] = [
  { id: 'u1', nome: 'Josimar Costa', email: 'josimar@solucap.com.br', role: 'admin', clientesIds: ['c1','c2','c3','c4'] },
  { id: 'u2', nome: 'Fernanda Alves', email: 'fernanda@solucap.com.br', role: 'consultor', clientesIds: ['c1','c3'] },
  { id: 'u3', nome: 'Bruno Tavares', email: 'bruno@solucap.com.br', role: 'consultor', clientesIds: ['c2','c4'] },
];
```

**Interface:**
```ts
interface Usuario {
  id: string;
  nome: string;
  email: string;
  role: 'admin' | 'consultor';
  clientesIds: string[];
}
```

**Campos do form inline:**
- Nome (text input)
- Email (text input)
- Role (select: Admin / Consultor)
- Clientes com acesso: checkboxes dos MOCK_CLIENTES (exibe nome da empresa)

**Card display:** avatar DiceBear (seed=nome), nome, email, role badge

---

## Seção Planos de Implantação

**Arquivo:** `src/frontend/src/components/admin/cadastros/PlanosList.tsx`

**Mock (2 registros):**
```ts
const MOCK_PLANOS: Plano[] = [
  { id: 'pl1', nome: 'Implantação Industrial Padrão', descricao: 'Pipeline completo para indústrias de recapagem com 7 fases', squad: 'implantacao-manager', duracaoDias: 90, fases: ['Diagnóstico', 'Financeiro', 'Operacional', 'Treinamento', 'Migração', 'Go-live', 'Pós-implantação'] },
  { id: 'pl2', nome: 'Implantação Express Varejo', descricao: 'Pipeline simplificado para varejistas com 5 fases', squad: 'implantacao-manager', duracaoDias: 45, fases: ['Diagnóstico', 'Configuração', 'Treinamento', 'Go-live', 'Pós-implantação'] },
];
```

**Interface:**
```ts
interface Plano {
  id: string;
  nome: string;
  descricao: string;
  squad: string;
  duracaoDias: number;
  fases: string[];
}
```

**Campos do form inline:**
- Nome (text input)
- Descrição (textarea)
- Squad padrão (select)
- Duração estimada em dias (number input)
- Fases (textarea — uma fase por linha)

**Card display:** nome, descrição curta, squad, duração, número de fases

---

## Estrutura de Arquivos

```
src/frontend/src/
  components/admin/
    AdminSidebar.tsx          ← modificar: adicionar grupo Cadastros + sub-seções
    cadastros/
      ClientesList.tsx         ← criar
      ProjetosList.tsx         ← criar
      UsuariosList.tsx         ← criar
      PlanosList.tsx           ← criar
      InlineForm.tsx           ← criar (componente genérico de form expansível)
  pages/
    AdminPage.tsx              ← modificar: adicionar 4 novas seções condicionais
```

### InlineForm.tsx

Componente reutilizado pelas 4 seções para encapsular o comportamento de expand/collapse:

```tsx
interface InlineFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  children: React.ReactNode; // campos do form
}
```

Renderiza:
- Container com `maxHeight` animado (0 → auto via CSS transition)
- Linha de botões Salvar + Cancelar no fundo
- Borda superior `--brand` quando aberto

---

## Paleta / Tokens

Usar exclusivamente CSS vars já definidas em `tokens.css`:
- `--bg-page`, `--bg-card`, `--bg-elevated`, `--border`, `--border-active`
- `--brand`, `--brand-light`, `--brand-text`, `--brand-dim`, `--brand-dim-border`
- `--success`, `--warning`, `--danger`
- `--text-primary`, `--text-secondary`, `--text-muted`, `--text-disabled`

Status badges dos clientes: `ativo` → success, `implantacao` → warning, `inativo` → muted  
Status badges dos projetos: `em-andamento` → brand, `concluido` → success, `pausado` → warning, `cancelado` → danger

---

## Critérios de Sucesso

- Grupo "Cadastros" na sidebar expande/colapsa corretamente
- Navegação entre as 4 sub-seções funciona
- Form inline abre/fecha em cada seção
- Criar novo registro adiciona ao topo da lista
- Salvar edição atualiza o card sem reload
- TypeScript sem erros (`npx tsc --noEmit`)
- Visual consistente com o restante do Admin (dark premium)
