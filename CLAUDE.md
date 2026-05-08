# CLAUDE.md — Solucap Plan

## Fonte oficial de documentação

**`docs/current/`** é a única fonte de verdade para este projeto.
Claude deve **sempre** consultar `docs/current/` ao tomar decisões técnicas ou de arquitetura.

| Arquivo | Conteúdo |
|---------|----------|
| `docs/current/SPEC.md` | Especificação geral do sistema |
| `docs/current/PLAN.md` | Plano arquitetural e estrutura de diretórios |
| `docs/current/API.md` | Endpoints REST e comandos CLI |
| `docs/current/DATABASE.md` | Tabelas Supabase e migrações |
| `docs/current/ORCHESTRATOR.md` | Motor de orquestração e pipelines |
| `docs/current/RAG.md` | Retrieval-Augmented Generation |
| `docs/current/MCP.md` | Integrações Model Context Protocol |

## Histórico de versões

**`docs/versions/`** contém snapshots históricos — apenas para referência.
Nunca use `docs/versions/` como base para implementação.

## Regras para Claude

1. Antes de implementar qualquer feature, consulte `docs/current/` para verificar alinhamento
2. Se uma feature contradiz a documentação, sinalize ao usuário antes de prosseguir
3. Ao atualizar a documentação, sempre atualize `docs/current/` — nunca edite `docs/versions/`
4. O projeto é **configuration-driven**: toda a lógica reside em YAML e Markdown executados via Claude Code CLI + ExpxAgents
5. NestJS (`src/`) é uma camada complementar — não é o núcleo do sistema
