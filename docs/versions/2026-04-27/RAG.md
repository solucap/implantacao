# RAG — Solucap Plan

## Descrição

O Solucap Plan **não implementa um pipeline RAG próprio** (sem embeddings, banco vetorial ou retrieval semântico nativos). O sistema utiliza dois mecanismos alternativos para enriquecimento de contexto dos agentes:

1. **Memória em Markdown** — arquivos `memories.md` e `company.md` injetados como contexto nos prompts
2. **Busca na web em tempo real** — via skills `web_search` e `web_fetch` declaradas nos agentes

O contexto de cada agente é construído por concatenação de arquivos Markdown, não por retrieval vetorial.

---

## Estrutura

### Mecanismo Real de Contexto

```
Agente em execução recebe:
├── company.md          → ~500 tokens (perfil fixo da Solucap)
├── preferences.md      → ~100 tokens (idioma, IDE, estilo)
├── memories.md         → variável (histórico acumulado)
├── output step N-1     → variável (contexto da etapa anterior)
└── prompt do agente    → ~1.000–3.000 tokens (instruções do papel)
```

### Skills de Pesquisa Disponíveis

| Skill | Função | Declaração |
|---|---|---|
| `web_search` | Busca na web em tempo real | `skills: [web_search]` no frontmatter |
| `web_fetch` | Faz fetch de URL específica | `skills: [web_fetch]` no frontmatter |

---

## Conteúdo

### Sistema de Memória (substituto ao RAG)

#### Memória da Empresa (`_expxagents/_memory/company.md`)

Contexto corporativo fixo, injetado em todos os agentes:

- Nome e setor da empresa (Solucap Sistemas — software para recapagem de pneus)
- Descrição do produto e módulos
- Presença geográfica (20+ estados brasileiros)
- Tom de comunicação (profissional, consultivo)
- Proposta de valor

#### Memória de Squad (`squads/[path]/_memory/memories.md`)

Contexto acumulado por execução, atualizado automaticamente pelo runner ao final de cada pipeline.

#### Memória Cross-Squad (`squads/_memory/memories.md`)

Aprendizados compartilhados entre todos os squads do projeto.

### Insight Hunter (Pesquisa Automatizada)

O componente `_expxagents/core/prompts/insight-hunter.prompt.md` utiliza `web_search` e `web_fetch` para pesquisa automatizada em tempo real.

### Considerações para Implementação de RAG

| Componente | Recomendação | Justificativa |
|---|---|---|
| Embeddings | `text-embedding-3-small` (OpenAI) ou `voyage-2` (Anthropic) | Alta qualidade para português |
| Banco vetorial | Supabase pgvector ou Qdrant | PostgreSQL já integrado via MCP |
| Chunking | 512 tokens com 64 de overlap | Adequado para documentos de implantação |
| Retrieval | Similaridade coseno + filtro por setor | Restringe busca ao setor relevante |
| Integração | Via MCP PostgreSQL existente (pgvector) | Reutiliza infraestrutura já configurada |

**Status atual:** Não implementado — roadmap futuro.

---

## Responsável pelo Projeto

- **Nome:** Josimar Duarte do Nascimento
- **Papel:** Arquiteto e Desenvolvedor do sistema Solucap Plan
- **Empresa:** Solucap Sistemas
