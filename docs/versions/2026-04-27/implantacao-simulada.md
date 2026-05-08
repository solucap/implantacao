# Implantação Simulada — Empresa Alpha Ltda

**Sistema:** Solucap Plan  
**Squad:** Implantação Manager  
**Data da simulação:** 27/04/2026  
**Pipeline executado:** 4 etapas sequenciais  

---

## Dados do Cliente

| Campo | Valor |
|---|---|
| Razão Social | Empresa Alpha Ltda |
| Segmento | Varejo |
| Problema principal | Falta de controle financeiro e estoque desorganizado |
| Objetivo | Implantar sistema para controle financeiro e gestão de estoque |
| Usuários | 5 |
| Consultor responsável | A definir pela Solucap |

---

## STEP 01 — Abertura do Projeto

**Agente:** Rodrigo Mendes (gestor-projeto)  
**Status:** ✅ Concluído

### Identificação e Escopo

**Cliente:** Empresa Alpha Ltda — Varejo  
**Módulos contratados:**
- Controle Financeiro (contas a pagar, contas a receber, fluxo de caixa)
- Controle de Estoque (entradas, saídas, inventário, alertas de estoque mínimo)

**Integrações necessárias:**
- Emissão de NF-e (conforme regime tributário do cliente)
- Importação de planilhas Excel para migração inicial de dados

### Cronograma Macro

| Fase | Prazo Estimado | Responsável |
|---|---|---|
| Kickoff e diagnóstico | Semana 1 | Marcos Oliveira + cliente |
| Configuração do ambiente | Semana 2 | Equipe técnica Solucap |
| Migração de dados | Semana 2–3 | Bruno Santos |
| Treinamento dos usuários | Semana 3–4 | Priscila Alves |
| Go-live supervisionado | Semana 4 | Equipe Solucap |
| Suporte pós-go-live | Semanas 5–6 | L1/L2 Solucap |

**Duração estimada total:** 6 semanas

### Responsáveis

| Papel | Nome | Empresa |
|---|---|---|
| Gestor do projeto | Rodrigo Mendes | Solucap |
| Diagnóstico | Marcos Oliveira | Solucap |
| Treinamento | Priscila Alves | Solucap |
| Migração | Bruno Santos | Solucap |
| Contato-chave cliente | A confirmar | Alpha Ltda |

### Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Dados de estoque em planilhas desorganizadas | Alta | Alto | Limpeza prévia antes da migração; recadastro manual se necessário |
| Usuários sem experiência com sistemas digitais | Média | Médio | Treinamento presencial com material simplificado |
| Configuração fiscal incorreta (NF-e) | Média | Alto | Levantar regime tributário no kickoff; validar com contador do cliente |
| Atraso na liberação do ambiente pelo cliente | Baixa | Médio | Definir data de início da configuração no kickoff |

### Próximos Passos

1. Agendar reunião de kickoff com cliente (Semana 1)
2. Solicitar CNPJ, regime tributário e dados fiscais ao cliente
3. Confirmar contato-chave na Alpha Ltda para cada área (financeiro, estoque)
4. Iniciar diagnóstico técnico e operacional

---

## STEP 02 — Diagnóstico

**Agente:** Marcos Oliveira (diagnostico)  
**Input:** Documento de abertura (Step 01)  
**Status:** ✅ Concluído

### Situação Atual do Cliente

**Infraestrutura:**
- Computadores: estimado 5 estações de trabalho (1 por usuário)
- Internet: banda larga padrão (necessário confirmar velocidade mínima)
- Servidor: nenhum — dados em planilhas locais e pen drives
- Dispositivos móveis: não utilizados no processo atual

**Sistemas existentes:**
- Controle financeiro: planilhas Excel (sem padrão definido)
- Controle de estoque: caderno físico + planilha básica sem fórmulas de alerta
- Fiscal: emissão de NF-e manual via portal da SEFAZ (sem integração)
- Sem sistema ERP ou legado a desativar

**Volume de operação:**
- Produtos cadastrados: estimado 200–500 SKUs
- Movimentações de estoque: ~50 por semana
- Lançamentos financeiros: ~80 por mês
- Usuários ativos: 5

### Gaps Identificados

| Gap | Impacto | Ação Necessária |
|---|---|---|
| Dados financeiros apenas em Excel sem backup | Alto | Exportar e estruturar antes da migração |
| Estoque sem controle de entrada/saída sistemático | Alto | Recadastro manual recomendado; inventário físico obrigatório antes do go-live |
| NF-e emitida manualmente fora do sistema | Médio | Configurar integração NF-e no Solucap; confirmar certificado digital |
| Usuários sem experiência com ERP | Médio | Treinamento com foco em operação básica, não em todas as funcionalidades |
| Sem responsável de TI na empresa | Baixo | Solucap assume suporte técnico inicial (L1/L2) |

### Checklist de Configuração Inicial

- [ ] Cadastrar empresa com CNPJ, razão social, endereço e regime tributário
- [ ] Configurar certificado digital A1 para emissão de NF-e
- [ ] Cadastrar usuários com perfis (administrador, operador financeiro, operador estoque)
- [ ] Configurar plano de contas financeiro (contas a pagar/receber)
- [ ] Cadastrar fornecedores principais (mínimo 10 iniciais)
- [ ] Cadastrar produtos/SKUs (migração ou recadastro conforme decisão de migração)
- [ ] Configurar estoque mínimo por produto crítico
- [ ] Testar emissão de NF-e em ambiente homologação

### Informações Fiscais Necessárias

| Dado | Status |
|---|---|
| CNPJ | A coletar |
| Regime tributário (Simples, Lucro Presumido, etc.) | A coletar |
| UF de operação | A confirmar |
| Certificado digital (A1 ou A3) | A coletar / providenciar |
| CFOP padrão para vendas | A definir com contador |

### Pontos de Atenção

1. **Inventário físico obrigatório** antes do go-live — estoque atual desconhecido e não confiável
2. **Planilhas financeiras** têm inconsistências (confirmado pelo próprio cliente) — revisar antes de migrar
3. **Certificado digital** pode não estar disponível — verificar na semana 1

---

## STEP 03 — Plano de Treinamento

**Agente:** Priscila Alves (treinamento)  
**Input:** Documento de abertura (Step 01) + Diagnóstico (Step 02)  
**Status:** ✅ Concluído

### Perfis de Usuários

| Perfil | Qtd | Módulos que vai usar |
|---|---|---|
| Administrador / Gestor | 1 | Todos os módulos + configurações + relatórios gerenciais |
| Operador Financeiro | 1 | Contas a pagar, contas a receber, fluxo de caixa, NF-e |
| Operador de Estoque | 2 | Entrada/saída de produtos, inventário, alertas de estoque |
| Vendedor / Atendimento | 1 | Emissão de pedidos, consulta de estoque, NF-e de venda |

### Matriz de Treinamento (Perfil × Módulo)

| Módulo | Administrador | Financeiro | Estoque | Vendas |
|---|---|---|---|---|
| Cadastros básicos (empresa, usuários) | ✅ | — | — | — |
| Contas a pagar | ✅ | ✅ | — | — |
| Contas a receber | ✅ | ✅ | — | — |
| Fluxo de caixa | ✅ | ✅ | — | — |
| Entrada de estoque | ✅ | — | ✅ | — |
| Saída de estoque | ✅ | — | ✅ | ✅ |
| Inventário | ✅ | — | ✅ | — |
| Emissão de NF-e | ✅ | ✅ | — | ✅ |
| Relatórios gerenciais | ✅ | ✅ | — | — |
| Configurações do sistema | ✅ | — | — | — |

### Cronograma de Treinamentos

| Sessão | Perfil | Módulos | Duração | Formato | Data Prevista |
|---|---|---|---|---|---|
| 01 | Administrador | Configurações + Cadastros + Visão geral | 3h | Remoto (videoconferência) | Semana 3 — Dia 1 |
| 02 | Financeiro | Contas a pagar/receber + Fluxo de caixa | 2h | Remoto | Semana 3 — Dia 2 |
| 03 | Estoque (2 usuários) | Entrada/Saída + Inventário + Alertas | 2h | Remoto | Semana 3 — Dia 3 |
| 04 | Vendas | Pedidos + Consulta estoque + NF-e | 1,5h | Remoto | Semana 3 — Dia 4 |
| 05 | Financeiro + NF-e | Emissão de NF-e completa | 1h | Remoto | Semana 3 — Dia 5 |
| 06 | Todos | Simulação operacional (go-live assistido) | 2h | Presencial ou remoto | Semana 4 — Dia 1 |

**Carga horária total:** ~11,5 horas distribuídas em 6 sessões

### Materiais Necessários

- [ ] Manual do usuário por módulo (PDF — a disponibilizar pela Solucap)
- [ ] Ambiente sandbox com dados fictícios para prática
- [ ] Gravação das sessões para revisão posterior
- [ ] Checklist de atividades práticas por sessão

### Critério de Conclusão por Usuário

| Critério | Como verificar |
|---|---|
| Completou todas as sessões do seu perfil | Presença registrada |
| Executa operações básicas sem assistência | Exercício prático ao final da sessão |
| Não tem dúvidas bloqueantes para go-live | Avaliação informal pós-sessão |

> **Regra:** Nenhum usuário entra em go-live sem ter concluído as sessões do seu perfil.

---

## STEP 04 — Plano de Migração de Dados

**Agente:** Bruno Santos (migracao)  
**Input:** Documento de abertura (Step 01) + Diagnóstico (Step 02)  
**Status:** ✅ Concluído

### Inventário de Dados a Migrar

| Entidade | Volume Estimado | Origem | Qualidade |
|---|---|---|---|
| Produtos / SKUs | 200–500 | Planilha Excel | Média — inconsistências de nomenclatura |
| Clientes | ~100 | Planilha Excel / caderno | Baixa — duplicados e campos incompletos |
| Fornecedores | ~30 | Planilha Excel | Média — CNPJ nem sempre registrado |
| Saldo de estoque atual | ~200–500 posições | Caderno + planilha | Baixa — divergente da realidade |
| Histórico financeiro | ~12 meses | Excel | Média — sem padrão de classificação |

### Decisão: Migrar vs. Recadastrar

| Entidade | Decisão | Justificativa |
|---|---|---|
| Produtos / SKUs | **Migrar** (com limpeza prévia) | Volume justifica migração; requer padronização antes |
| Clientes | **Migrar parcial** (apenas ativos) | Limpar duplicados; importar somente clientes com compra nos últimos 6 meses |
| Fornecedores | **Migrar** (com completar dados faltantes) | Baixo volume; equipe da Alpha completa dados antes |
| Saldo de estoque | **Recadastrar** via inventário físico | Dados atuais não confiáveis; inventário físico na semana 2 |
| Histórico financeiro | **Não migrar** | Complexidade alta, qualidade baixa; iniciar zerado no Solucap |

### Cronograma de Migração

| Etapa | Responsável | Prazo |
|---|---|---|
| Alpha exporta planilhas e envia para Bruno | Equipe Alpha + Bruno | Semana 2 — Dia 1 |
| Limpeza e padronização dos dados (produtos, clientes, fornecedores) | Bruno Santos | Semana 2 — Dias 2–3 |
| Inventário físico do estoque (in loco ou autodeclarado) | Equipe Alpha | Semana 2 — Dias 2–3 |
| Importação dos dados limpos no Solucap (ambiente de homologação) | Bruno Santos | Semana 2 — Dia 4 |
| Validação pela equipe Alpha (conferir totais e amostras) | Equipe Alpha + Bruno | Semana 2 — Dia 5 |
| Ajustes pós-validação | Bruno Santos | Semana 3 — Dia 1 |
| Importação final no ambiente de produção | Bruno Santos | Semana 3 — Dia 2 |

### Checklist de Validação Pós-Migração

- [ ] Total de produtos no Solucap = total na planilha de origem (após limpeza)
- [ ] Total de clientes ativos migrados confere com lista aprovada pela Alpha
- [ ] Total de fornecedores migrados confere com lista aprovada
- [ ] Saldo de estoque no Solucap = resultado do inventário físico
- [ ] Amostra de 10% dos produtos verificada manualmente (nome, código, preço)
- [ ] Amostra de 10% dos clientes verificada (nome, CNPJ, contato)
- [ ] Nenhum produto sem código ou sem unidade de medida

### Plano de Rollback

**Gatilho:** Divergência acima de 5% nas amostras de validação ou erro crítico na importação.

**Procedimento:**
1. Suspender importação imediatamente
2. Notificar Rodrigo Mendes (gestor do projeto)
3. Desfazer importação no ambiente (excluir registros importados)
4. Corrigir planilha/dados de origem
5. Repetir etapa de limpeza e reimportar
6. Novo ciclo de validação antes de prosseguir

**Tempo estimado para rollback:** 4–8 horas

---

## STEP 05 — Consolidado da Implantação

**Status geral:** ✅ Pipeline simulado concluído

### Resumo Executivo

A implantação do sistema Solucap na **Empresa Alpha Ltda** é viável e de complexidade **média-baixa**, dado o volume de dados reduzido (5 usuários, ~500 SKUs, ~100 clientes) e a ausência de sistema legado que exija desativação paralela.

O principal risco é a **qualidade dos dados de estoque** — atualmente não confiáveis — e a necessidade de **realização de inventário físico** antes do go-live. Esse ponto é não-negociável para garantir integridade desde o início da operação no Solucap.

### Decisões Críticas Tomadas

| Decisão | Justificativa |
|---|---|
| Estoque: recadastrar via inventário físico (não migrar) | Dados atuais divergentes e não confiáveis |
| Histórico financeiro: não migrar | Qualidade insuficiente e sem padrão; risco de inconsistências |
| Clientes: migrar apenas ativos (últimos 6 meses) | Reduz volume e elimina dados desatualizados |
| Treinamento: remoto com sessão presencial/remota de go-live | 5 usuários — volume não justifica presença por semanas |

### Cronograma Consolidado

| Semana | Atividades principais |
|---|---|
| 1 | Kickoff · diagnóstico · coleta de dados fiscais |
| 2 | Configuração do ambiente · inventário físico · limpeza de dados |
| 3 | Migração de dados · treinamento dos usuários |
| 4 | Go-live supervisionado · validação em produção |
| 5–6 | Suporte pós-go-live (L1/L2 Solucap) |

### Indicadores de Sucesso do Go-live

| Indicador | Meta |
|---|---|
| Todos os usuários treinados antes do go-live | 100% |
| Validação pós-migração aprovada | < 5% de divergência em amostras |
| NF-e emitida com sucesso em homologação | Pelo menos 3 emissões de teste |
| Inventário físico concluído antes da migração | Obrigatório |
| Primeiros 7 dias sem blockers críticos | SLA L1: resposta em 4h |

---

## Responsável pelo Projeto

- **Nome:** Josimar Duarte do Nascimento
- **Papel:** Arquiteto e Desenvolvedor do sistema Solucap Plan
- **Empresa:** Solucap Sistemas
