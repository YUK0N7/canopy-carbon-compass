import { createContext, useContext, useState, type ReactNode } from 'react';
import { initialScenarios, scenarioRows, type Scenario } from '@/lib/scenario';
function useScenarioState() {
  const [cellId, setCellId] = useState('A1');
  const [scenarios, setScenarios] = useState(initialScenarios);
  const rows = scenarioRows(scenarios);
  const active = rows.find(r => r.cell.id === cellId) ?? rows[0]!;
  function update(patch: Partial<Scenario>) { setScenarios(s => ({ ...s, [cellId]: { ...s[cellId]!, ...patch } })); }
  function reset() { setScenarios(s => ({ ...s, [cellId]: initialScenarios()[cellId]! })); }
  return { cellId, setCellId, rows, active, update, reset };
}
const Context = createContext<ReturnType<typeof useScenarioState> | null>(null);
export function ScenarioProvider({ children }: { children: ReactNode }) { return <Context.Provider value={useScenarioState()}>{children}</Context.Provider>; }
export function useScenario() { const value = useContext(Context); if (!value) throw new Error('Scenario provider missing'); return value; }
