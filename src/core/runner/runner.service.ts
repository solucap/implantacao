import { Injectable, Logger } from '@nestjs/common';
import { SupabaseClientService } from '../../infra/database/supabase.client';
import {
  RulesEngineService,
  EvaluatedRule,
} from '../rules-engine/rules-engine.service';
import { NextStepsService } from '../next-steps/next-steps.service';
import { DiagnosticoAgent } from '../../modules/agents/diagnostico.agent';
import { FinanceiroAgent } from '../../modules/agents/financeiro.agent';
import { companyContext } from '../../context/company.context';
import { preferencesContext } from '../../context/preferences.context';

export interface AgentStepInput {
  agentId: string;
  markdownOutput: string;
  jsonOutput: Record<string, unknown>;
  rawRules: string;
}

export interface StepResult {
  agentId: string;
  rules: EvaluatedRule[];
  blocked: boolean;
  requiresTraining: boolean;
}

export interface PipelineResult {
  executionId: string;
  clientName: string;
  status: 'approved' | 'blocked';
  steps: StepResult[];
  nextSteps: string[];
  blockReason?: string;
}

@Injectable()
export class RunnerService {
  private readonly logger = new Logger(RunnerService.name);

  constructor(
    private readonly supabase: SupabaseClientService,
    private readonly rulesEngine: RulesEngineService,
    private readonly nextSteps: NextStepsService,
  ) {}

  async run(
    clientName: string,
    steps: AgentStepInput[],
    projectId?: string,
  ): Promise<PipelineResult> {
    let safeSteps = Array.isArray(steps) ? steps : [];
    if (safeSteps.length === 0) {
      const defaultInput = {};
      const globalContext = { company: companyContext, preferences: preferencesContext };
      safeSteps = [
        await new DiagnosticoAgent().execute(defaultInput),
        await new FinanceiroAgent().execute(defaultInput, globalContext),
      ];
    }
    const executionId = await this.createExecution(clientName, projectId);
    const stepResults: StepResult[] = [];
    let blocked = false;
    let blockReason: string | undefined;

    for (const step of safeSteps) {
      this.logger.log(`Running agent: ${step.agentId}`);

      await this.persistAgentOutput(executionId, step);

      console.log('RAW RULES:', step.rawRules);
      console.log('CONTEXT:', step.jsonOutput);

      const evaluations = this.rulesEngine.evaluate({
        agentId: step.agentId,
        context: step.jsonOutput,
        rawRules: step.rawRules,
      });

      console.log('EVALUATIONS:', JSON.stringify(evaluations, null, 2));

      await this.persistRuleEvaluations(executionId, step.agentId, evaluations);

      const stepBlocked = this.rulesEngine.isPipelineBlocked(evaluations);
      console.log('IS BLOCKED:', stepBlocked);

      const requiresTraining = this.rulesEngine.requiresTraining(evaluations);

      stepResults.push({
        agentId: step.agentId,
        rules: evaluations,
        blocked: stepBlocked,
        requiresTraining,
      });

      if (stepBlocked) {
        blocked = true;
        const reasons = evaluations
          .filter((r) => r.triggered && r.action === 'BLOCK')
          .map((r) => r.reason)
          .join('; ');
        if (reasons) blockReason = blockReason ? `${blockReason}; ${reasons}` : reasons;
      }
    }

    const status = blocked ? 'blocked' : 'approved';
    console.log('FINAL STATUS:', status);
    const lastJson = safeSteps[safeSteps.length - 1]?.jsonOutput ?? {};
    const prioridade = typeof lastJson['prioridade'] === 'string' ? lastJson['prioridade'] : undefined;
    const nextSteps = this.nextSteps.getNextSteps({ prioridade });
    await this.finalizeExecution(executionId, status, nextSteps);

    return { executionId, clientName, status, steps: stepResults, nextSteps, blockReason };
  }

  private async createExecution(clientName: string, projectId?: string): Promise<string> {
    const resolvedClientName = clientName?.trim() || 'Cliente não informado';
    const { data, error } = await this.supabase.db
      .from('pipeline_executions')
      .insert({ client_name: resolvedClientName, squad: 'implantacao', status: 'running', ...(projectId ? { project_id: projectId } : {}) })
      .select('id')
      .single();

    if (error) throw new Error(`Failed to create execution: ${error.message}`);
    return data.id as string;
  }

  private async persistAgentOutput(
    executionId: string,
    step: AgentStepInput,
  ): Promise<void> {
    const { error } = await this.supabase.db.from('agent_outputs').insert({
      execution_id: executionId,
      agent_id: step.agentId,
      markdown_output: step.markdownOutput,
      json_output: step.jsonOutput,
      raw_rules: step.rawRules,
    });

    if (error) throw new Error(`Failed to persist agent output: ${error.message}`);
  }

  private async persistRuleEvaluations(
    executionId: string,
    agentId: string,
    rules: EvaluatedRule[],
  ): Promise<void> {
    if (rules.length === 0) return;

    const rows = rules.map((r) => ({
      execution_id: executionId,
      agent_id: agentId,
      rule_id: r.ruleId,
      action: r.action,
      triggered: r.triggered,
      reason: r.reason ?? null,
    }));

    const { error } = await this.supabase.db
      .from('rule_evaluations')
      .insert(rows);

    if (error) throw new Error(`Failed to persist rule evaluations: ${error.message}`);
  }

  private async finalizeExecution(
    executionId: string,
    status: 'approved' | 'blocked',
    nextSteps: string[],
  ): Promise<void> {
    const { error } = await this.supabase.db
      .from('pipeline_executions')
      .update({ status, finished_at: new Date().toISOString(), next_steps: nextSteps })
      .eq('id', executionId);

    if (error) throw new Error(`Failed to finalize execution: ${error.message}`);
  }
}
