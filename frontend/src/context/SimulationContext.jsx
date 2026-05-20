import { createContext, useContext } from 'react';
import { useSimulation } from '../hooks/useSimulation';

const SimulationContext = createContext(null);

/**
 * Shares simulation state for navbar + dashboard (single socket).
 * @param {{ children: import('react').ReactNode }} props
 * @returns {JSX.Element}
 */
export function SimulationProvider({ children }) {
  const value = useSimulation();
  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

/**
 * @returns {ReturnType<typeof useSimulation>}
 */
export function useSimulationContext() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulationContext must be used within SimulationProvider');
  return ctx;
}
