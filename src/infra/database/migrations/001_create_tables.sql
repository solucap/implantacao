-- pipeline_executions: one row per POST /implantation/run call
CREATE TABLE IF NOT EXISTS pipeline_executions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  squad       TEXT NOT NULL DEFAULT 'implantacao',
  status      TEXT NOT NULL DEFAULT 'running', -- running | approved | blocked
  started_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ
);

-- agent_outputs: one row per agent step inside a pipeline execution
CREATE TABLE IF NOT EXISTS agent_outputs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id    UUID NOT NULL REFERENCES pipeline_executions(id) ON DELETE CASCADE,
  agent_id        TEXT NOT NULL,
  markdown_output TEXT,
  json_output     JSONB,
  raw_rules       TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- rule_evaluations: one row per RULE evaluated from agent_outputs
CREATE TABLE IF NOT EXISTS rule_evaluations (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id UUID NOT NULL REFERENCES pipeline_executions(id) ON DELETE CASCADE,
  agent_id     TEXT NOT NULL,
  rule_id      TEXT NOT NULL,
  action       TEXT NOT NULL, -- BLOCK | REQUIRE_TRAINING | PASS
  triggered    BOOLEAN NOT NULL DEFAULT false,
  reason       TEXT,
  evaluated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agent_outputs_execution ON agent_outputs(execution_id);
CREATE INDEX IF NOT EXISTS idx_rule_evaluations_execution ON rule_evaluations(execution_id);
