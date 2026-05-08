import { Injectable } from '@nestjs/common';
import { SupabaseClientService } from '../../infra/database/supabase.client';
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

// ---- Squads interfaces ----
interface SquadYaml {
  code: string;
  name: string;
  description: string;
  icon: string;
  version: string;
  category: string;
  tags: string[];
  agents: Array<{ id: string; name: string; icon: string; tags?: string[] }>;
}

interface StateJson {
  status: string;
  step: { current: number; total: number; label: string };
  startedAt: string;
  updatedAt: string;
  agents?: Array<{ id: string; status: string; stepIndex: number; message: string }>;
}

interface SquadResponse {
  code: string;
  name: string;
  description: string;
  icon: string;
  version: string;
  category: string;
  tags: string[];
  agents: Array<{ id: string; name: string; icon: string; status: string; stepIndex: number; message: string }>;
  executionCount: number;
  lastRunAt: string | null;
  state: { status: string; step: { current: number; total: number; label: string }; startedAt: string; updatedAt: string } | null;
}

// ---- Rules interfaces ----
interface RuleCatalogEntry {
  ruleId: string;
  action: 'BLOCK' | 'REQUIRE_TRAINING' | 'PASS';
  criterion: string;
}

interface RuleResponse {
  ruleId: string;
  action: 'BLOCK' | 'REQUIRE_TRAINING' | 'PASS';
  criterion: string;
  triggerCount: number;
}

// ---- Executions interfaces ----
interface AgentOutputRow {
  id: string;
  agent_id: string;
  markdown_output: string;
  json_output: Record<string, unknown>;
  raw_rules: string;
  created_at: string;
}

interface ExecutionRow {
  id: string;
  client_name: string;
  squad: string;
  status: string;
  started_at: string;
  finished_at: string | null;
  project_id: string | null;
  agent_outputs: AgentOutputRow[];
}

interface AgentOutputResponse {
  id: string;
  agentId: string;
  markdownOutput: string;
  jsonOutput: Record<string, unknown>;
  rawRules: string;
  createdAt: string;
}

interface ExecutionResponse {
  id: string;
  clientName: string;
  squad: string;
  status: string;
  startedAt: string;
  finishedAt: string | null;
  projectId: string | null;
  outputs: AgentOutputResponse[];
}

// ---- Config interfaces ----
interface EnvVarResponse { key: string; value: string; }
interface McpToolResponse { name: string; description: string; }
interface McpResponse { id: string; name: string; description: string; category: string; icon: string; tools: McpToolResponse[]; }
interface AdminConfigResponse { env: EnvVarResponse[]; mcps: McpResponse[]; }

@Injectable()
export class AdminService {
  constructor(private readonly supabase: SupabaseClientService) {}

  private readonly RULE_CATALOG: RuleCatalogEntry[] = [
    { ruleId: '01-01', action: 'BLOCK', criterion: 'pipeline_status = "blocked"' },
    { ruleId: '01-02', action: 'REQUIRE_TRAINING', criterion: 'physical_inventory_required = true' },
    { ruleId: '01-03', action: 'BLOCK', criterion: 'go-live é bloqueado quando pipeline_status = "blocked"' },
  ];

  async getSquads(): Promise<SquadResponse[]> {
    const squadsRoot = path.resolve(__dirname, '../../../../squads');
    if (!fs.existsSync(squadsRoot)) return [];

    const squadYamlPaths: string[] = [];
    const namespaces = fs.readdirSync(squadsRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory()).map((d) => d.name);

    for (const ns of namespaces) {
      const nsPath = path.join(squadsRoot, ns);
      const slugs = fs.readdirSync(nsPath, { withFileTypes: true })
        .filter((d) => d.isDirectory()).map((d) => d.name);
      for (const slug of slugs) {
        const yamlPath = path.join(nsPath, slug, 'squad.yaml');
        if (fs.existsSync(yamlPath)) squadYamlPaths.push(yamlPath);
      }
    }

    if (squadYamlPaths.length === 0) return [];

    const { data: execStats } = await this.supabase.db
      .from('pipeline_executions')
      .select('squad, started_at')
      .order('started_at', { ascending: false });

    const statsByCode = new Map<string, { count: number; lastRunAt: string | null }>();
    for (const row of (execStats ?? []) as Array<{ squad: string; started_at: string }>) {
      const existing = statsByCode.get(row.squad);
      if (!existing) statsByCode.set(row.squad, { count: 1, lastRunAt: row.started_at });
      else existing.count += 1;
    }

    const results: SquadResponse[] = [];
    for (const yamlPath of squadYamlPaths) {
      const raw = fs.readFileSync(yamlPath, 'utf-8');
      const squadYaml = yaml.load(raw) as SquadYaml;
      const statePath = path.join(path.dirname(yamlPath), 'state.json');

      let state: SquadResponse['state'] = null;
      let agents: SquadResponse['agents'] = [];

      if (fs.existsSync(statePath)) {
        const stateJson = JSON.parse(fs.readFileSync(statePath, 'utf-8')) as StateJson;
        state = { status: stateJson.status, step: stateJson.step, startedAt: stateJson.startedAt, updatedAt: stateJson.updatedAt };
        const agentStatusMap = new Map<string, { status: string; stepIndex: number; message: string }>();
        for (const a of stateJson.agents ?? []) agentStatusMap.set(a.id, { status: a.status, stepIndex: a.stepIndex, message: a.message });
        agents = (squadYaml.agents ?? []).map((agentDef) => {
          const runtime = agentStatusMap.get(agentDef.id);
          return { id: agentDef.id, name: agentDef.name, icon: agentDef.icon, status: runtime?.status ?? 'idle', stepIndex: runtime?.stepIndex ?? 0, message: runtime?.message ?? '' };
        });
      } else {
        agents = (squadYaml.agents ?? []).map((agentDef) => ({ id: agentDef.id, name: agentDef.name, icon: agentDef.icon, status: 'idle', stepIndex: 0, message: '' }));
      }

      const stats = statsByCode.get(squadYaml.code) ?? { count: 0, lastRunAt: null };
      results.push({ code: squadYaml.code, name: squadYaml.name, description: squadYaml.description, icon: squadYaml.icon, version: squadYaml.version, category: squadYaml.category, tags: squadYaml.tags ?? [], agents, executionCount: stats.count, lastRunAt: stats.lastRunAt, state });
    }
    return results;
  }

  async getRules(): Promise<RuleResponse[]> {
    const results: RuleResponse[] = [];
    for (const rule of this.RULE_CATALOG) {
      const { count } = await this.supabase.db
        .from('agent_outputs')
        .select('id', { count: 'exact', head: true })
        .ilike('raw_rules', `%RULE ${rule.ruleId}%`);
      results.push({ ruleId: rule.ruleId, action: rule.action, criterion: rule.criterion, triggerCount: count ?? 0 });
    }
    return results;
  }

  async getExecutions(): Promise<ExecutionResponse[]> {
    const { data, error } = await this.supabase.db
      .from('pipeline_executions')
      .select('id, client_name, squad, status, started_at, finished_at, project_id')
      .order('started_at', { ascending: false });

    if (error) return [];

    const executions = data as Omit<ExecutionRow, 'agent_outputs'>[];

    const { data: outputs } = await this.supabase.db
      .from('agent_outputs')
      .select('id, agent_id, markdown_output, json_output, raw_rules, created_at, execution_id')
      .in('execution_id', executions.map((e) => e.id));

    const outputsByExec = new Map<string, AgentOutputRow[]>();
    for (const o of (outputs ?? []) as (AgentOutputRow & { execution_id: string })[]) {
      const list = outputsByExec.get(o.execution_id) ?? [];
      list.push(o);
      outputsByExec.set(o.execution_id, list);
    }

    return executions.map((row) => ({
      id: row.id,
      clientName: row.client_name,
      squad: row.squad,
      status: row.status,
      startedAt: row.started_at,
      finishedAt: row.finished_at,
      projectId: row.project_id,
      outputs: (outputsByExec.get(row.id) ?? []).map((o) => ({
        id: o.id, agentId: o.agent_id, markdownOutput: o.markdown_output, jsonOutput: o.json_output, rawRules: o.raw_rules, createdAt: o.created_at,
      })),
    }));
  }

  async getConfig(): Promise<AdminConfigResponse> {
    const SENSITIVE_PATTERNS = /SECRET|KEY|TOKEN|PASSWORD|PASS/i;
    const INTERNAL_PREFIXES = ['npm_', 'APPDATA', 'LOCALAPPDATA', 'PROGRAMFILES', 'SYSTEMROOT', 'WINDIR', 'COMSPEC', 'PATHEXT', 'PROCESSOR_', 'NUMBER_OF_PROCESSORS', 'OS', 'ALLUSERSPROFILE', 'USERDOMAIN', 'USERPROFILE', 'HOMEDRIVE', 'HOMEPATH', 'LOGONSERVER', 'COMPUTERNAME', 'USERNAME', 'CommonProgramFiles', 'DriverData', 'PSModulePath', 'PUBLIC', 'SystemDrive', 'TEMP', 'TMP', '_'];

    const env: EnvVarResponse[] = Object.entries(process.env)
      .filter(([key]) => !INTERNAL_PREFIXES.some((p) => key.startsWith(p)))
      .map(([key, value]) => ({
        key,
        value: SENSITIVE_PATTERNS.test(key) ? '••••••••' : (value ?? ''),
      }));

    const mcpsDir = path.resolve(__dirname, '../../../../mcps');
    const mcps: McpResponse[] = [];
    if (fs.existsSync(mcpsDir)) {
      const files = fs.readdirSync(mcpsDir).filter((f) => f.endsWith('.mcp.yaml'));
      for (const file of files) {
        const raw = fs.readFileSync(path.join(mcpsDir, file), 'utf-8');
        const parsed = yaml.load(raw) as any;
        if (!parsed || parsed.id === '_catalog') continue;
        mcps.push({
          id: parsed.id ?? file.replace('.mcp.yaml', ''),
          name: parsed.name ?? '',
          description: parsed.description ?? '',
          category: parsed.category ?? '',
          icon: parsed.icon ?? '',
          tools: (parsed.tools ?? []).map((t: any) => ({ name: t.name ?? '', description: t.description ?? '' })),
        });
      }
    }

    return { env, mcps };
  }
}
