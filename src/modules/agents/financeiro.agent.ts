import { AgentStepInput } from '../../core/runner/runner.service';

export interface AgentContext {
  company?: { maturidade?: string; segmento?: string; porte?: string; foco?: string };
  preferences?: { linguagem?: string; nivelDetalhe?: string };
}

export class FinanceiroAgent {
  async execute(input: Record<string, unknown> = {}, context: AgentContext = {}): Promise<AgentStepInput> {
    console.log('FINANCEIRO CONTEXT:', context);
    console.log('FINANCEIRO INPUT:', input);

    const problema = String(input['problema'] ?? '').toLowerCase();
    const riscoAlto =
      problema.includes('financeiro') ||
      problema.includes('controle') ||
      problema.includes('caixa') ||
      problema.includes('faturamento');
    const riscoFinanceiro = riscoAlto ? 'alto' : 'baixo';

    console.log('RISCO FINANCEIRO:', riscoFinanceiro);

    return {
      agentId: 'agent_financeiro',
      markdownOutput: `## Análise Financeira\n- Risco financeiro: ${riscoFinanceiro}`,
      jsonOutput: { risco_financeiro: riscoFinanceiro, prioridade: 'financeiro' },
      rawRules: riscoAlto
        ? 'RULE 02-01: IF risco_financeiro = alto THEN action = REQUIRE_TRAINING'
        : 'RULE 02-01: IF risco_financeiro = baixo THEN action = PASS',
    };
  }
}
