import { Injectable } from '@nestjs/common';

export type RuleAction = 'BLOCK' | 'REQUIRE_TRAINING' | 'PASS';

export interface EvaluatedRule {
  ruleId: string;
  action: RuleAction;
  triggered: boolean;
  reason?: string;
}

interface AgentOutput {
  agentId: string;
  context: Record<string, unknown>;
  rawRules: string;
}

@Injectable()
export class RulesEngineService {
  evaluate(output: AgentOutput): EvaluatedRule[] {
    const results: EvaluatedRule[] = [];
    const lines = output.rawRules
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('RULE '));

    for (const line of lines) {
      const ruleId = this.extractRuleId(line);
      const action = this.extractAction(line);
      const triggered = this.isTriggered(line, output.context);

      results.push({
        ruleId,
        action,
        triggered,
        reason: triggered ? line : undefined,
      });
    }

    return results;
  }

  isPipelineBlocked(rules: EvaluatedRule[]): boolean {
    return rules.some((r) => r.triggered && r.action === 'BLOCK');
  }

  requiresTraining(rules: EvaluatedRule[]): boolean {
    return rules.some((r) => r.triggered && r.action === 'REQUIRE_TRAINING');
  }

  private extractRuleId(line: string): string {
    const match = line.match(/^RULE\s+([A-Z]+-\d+)/);
    return match ? match[1] : 'UNKNOWN';
  }

  private extractAction(line: string): RuleAction {
    if (line.includes('REQUIRE_TRAINING')) return 'REQUIRE_TRAINING';
    if (
      line.includes('pipeline_status = "blocked"') ||
      line.includes('BLOCK')
    )
      return 'BLOCK';
    return 'PASS';
  }

  private isTriggered(
    line: string,
    context: Record<string, unknown>,
  ): boolean {
    // pipeline_status already resolved by the agent
    if (
      line.includes('pipeline_status = "blocked"') &&
      context['pipeline_status'] === 'blocked'
    ) {
      return true;
    }

    // physical_inventory_required flag from migration-agent
    if (
      line.includes('physical_inventory_required = true') &&
      this.anyInventoryRequired(context)
    ) {
      return true;
    }

    // golive blocking rule from training-agent
    if (
      line.includes('go-live é bloqueado') &&
      context['pipeline_status'] === 'blocked'
    ) {
      return true;
    }

    // generic IF <field> = <value> THEN evaluation
    const ifMatch = line.match(/IF\s+(\w+)\s*=\s*(\S+)\s+THEN/i);
    if (ifMatch) {
      const [, field, rawValue] = ifMatch;
      const value = rawValue.replace(/['"]/g, '');
      if (String(context[field]) === value) {
        return true;
      }
    }

    return false;
  }

  private anyInventoryRequired(context: Record<string, unknown>): boolean {
    const inventory = context['inventory'] as Array<Record<string, unknown>>;
    if (!Array.isArray(inventory)) return false;
    return inventory.some((i) => i['physical_inventory_required'] === true);
  }
}
