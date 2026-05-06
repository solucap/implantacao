import React, { useState } from 'react';
import AdminSidebar, { AdminSection } from '../components/admin/AdminSidebar';
import SquadList from '../components/admin/SquadList';
import SquadDetail from '../components/admin/SquadDetail';
import RulesList from '../components/admin/RulesList';
import ExecutionsList from '../components/admin/ExecutionsList';
import ConfigPanel from '../components/admin/ConfigPanel';
import { useSquads, Squad } from '../hooks/useSquads';
import { useRules } from '../hooks/useRules';
import { useExecutions } from '../hooks/useExecutions';
import { useConfig } from '../hooks/useConfig';

export default function AdminPage() {
  const [activeSection, setActiveSection] = useState<AdminSection>('squads');
  const [selectedSquad, setSelectedSquad] = useState<Squad | null>(null);
  const { squads, loading: loadingSquads, error: errorSquads } = useSquads();
  const { rules, loading: loadingRules, error: errorRules } = useRules();
  const { executions, loading: loadingExecutions, error: errorExecutions } = useExecutions();
  const { config, loading: loadingConfig, error: errorConfig } = useConfig();

  React.useEffect(() => {
    if (squads.length > 0 && !selectedSquad) setSelectedSquad(squads[0]);
  }, [squads]);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-page)' }}>
      <AdminSidebar activeSection={activeSection} onSelect={setActiveSection} />
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div
          style={{
            height: 48,
            background: 'var(--bg-card)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
            gap: 10,
            flexShrink: 0,
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--brand)' }}>⚡ SOLUCAP</span>
          <span style={{ color: 'var(--text-disabled)' }}>/</span>
          <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Admin</span>
          <span
            style={{
              marginLeft: 'auto',
              background: 'rgba(239,68,68,0.15)',
              color: 'var(--danger)',
              fontSize: 9,
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: 4,
              letterSpacing: '0.06em',
            }}
          >
            INTERNO
          </span>
        </div>

        {/* Conteúdo da seção */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
          {activeSection === 'squads' && (
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
              <SquadList
                squads={squads}
                selectedCode={selectedSquad?.code ?? null}
                onSelect={setSelectedSquad}
                loading={loadingSquads}
                error={errorSquads}
              />
              <SquadDetail squad={selectedSquad} />
            </div>
          )}
          {activeSection === 'rules' && (
            <RulesList rules={rules} loading={loadingRules} error={errorRules} />
          )}
          {activeSection === 'executions' && (
            <ExecutionsList executions={executions} loading={loadingExecutions} error={errorExecutions} />
          )}
          {activeSection === 'config' && (
            <ConfigPanel config={config} loading={loadingConfig} error={errorConfig} />
          )}
        </div>
      </main>
    </div>
  );
}
