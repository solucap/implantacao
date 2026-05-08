import { AgentStepInput } from '../../core/runner/runner.service';

export class DiagnosticoAgent {
  async execute(input: Record<string, unknown> = {}): Promise<AgentStepInput> {
    const risco = (input['risco'] as string) ?? 'alto';
    const prioridade = (input['prioridade'] as string) ?? 'financeiro';

    return {
      agentId: 'agent_diagnostico',
      markdownOutput: `## Diagnóstico\n- Risco: ${risco}\n- Prioridade: ${prioridade}`,
      jsonOutput: { risco, prioridade },
      rawRules: 'RULE 01-01: IF risco = alto THEN action = BLOCK',
    };
  }
}
