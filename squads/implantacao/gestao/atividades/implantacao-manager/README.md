# 🚀 Implantação Manager

**Squad completo para gerenciamento de implantação de sistemas** — do kickoff ao go-live.

Gerencie todo o ciclo de implantação com 7 agentes especializados que produzem documentação profissional, cronogramas detalhados, planos de treinamento, migração de dados e relatórios de status.

---

## O que este squad faz

Dado os dados de um cliente, o squad produz automaticamente:

| Documento | Agente | Descrição |
|-----------|--------|-----------|
| Abertura do projeto | Rodrigo Mendes | Escopo, prazo, responsáveis e riscos |
| Diagnóstico de kickoff | Marcos Oliveira | Infra, processos, volume e checklist de configuração |
| Plano master | Fernanda Costa | Cronograma completo por fase com critérios de conclusão |
| Plano de treinamento | Priscila Alves | Matriz de treinamento por perfil com cronograma |
| Plano de migração | Bruno Santos | Inventário de dados, execução e validação |
| Checklist de go-live | Cláudia Ferreira | Pré-requisitos, testes de aceitação e suporte pós go-live |
| Relatório de status | Tiago Ramos | Semáforo por fase, riscos e próximas ações |

---

## Pipeline

```
[1] Rodrigo    → Abertura do projeto
[2] Marcos     → Diagnóstico e kickoff
[3] Fernanda   → Plano master de implantação
      ↓
[CHECKPOINT]   → Aprovação do plano
      ↓
[4] Priscila   → Plano de treinamento
[5] Bruno      → Plano de migração de dados
[6] Cláudia    → Checklist de go-live
[7] Tiago      → Relatório de status
```

**7 steps | 1 checkpoint de aprovação | Output em Markdown**

---

## Como usar

```bash
/expxagents run implantacao/gestao/atividades/implantacao-manager
```

O squad solicita os dados do cliente (nome, módulos contratados) e executa o pipeline completo.

---

## Ideal para

- Empresas de software que implantam sistemas em clientes (ERP, SaaS)
- Consultores de implantação
- Gestores de projetos de tecnologia
- Times de Customer Success com onboarding técnico

---

## Agentes

| Nome | Base | Especialidade |
|------|------|--------------|
| Rodrigo Mendes | scrum-master | Gestão e abertura do projeto |
| Marcos Oliveira | deployment-manager | Diagnóstico e kickoff |
| Fernanda Costa | environment-specialist | Planejamento e cronograma |
| Priscila Alves | onboarding-coach | Treinamento e capacitação |
| Bruno Santos | migration-specialist | Migração de dados |
| Cláudia Ferreira | go-live-coordinator | Go-live e validação |
| Tiago Ramos | sla-monitor | Monitoramento e status |

---

## Outputs de exemplo

Após executar o squad para um cliente médio (1 filial, 5 usuários, 4 módulos), o pipeline gera aproximadamente **7 documentos Markdown** com:

- Cronograma de 40 dias úteis estruturado por fase
- 30+ atividades mapeadas com responsável e critério de conclusão
- Checklist de go-live com 20+ itens obrigatórios
- Plano de treinamento com matriz perfil × módulo
- Relatório de status com semáforo verde/amarelo/vermelho

---

## Requisitos

- ExpxAgents CLI instalado
- Nenhum skill adicional necessário

---

**Versão:** 1.0.0 | **Idioma:** Português (BR) | **Setor:** Implantação
