export interface AgentStepDto {
  agentId: string;
  markdownOutput: string;
  jsonOutput: Record<string, unknown>;
  rawRules: string;
}

export interface RunImplantationDto {
  clientName: string;
  projectId?: string;
  steps: AgentStepDto[];
}
