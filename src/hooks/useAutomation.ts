import { useEffect } from 'react'
import { useDataStore } from '../store/data'

// UI-only automation (simulated):
// - seeds data on first load
// - periodically runs burnout simulation (weekly in concept; accelerated for demo)
export function useAutomation() {
  const seedIfEmpty = useDataStore((s) => s.seedIfEmpty)
  const simulateWeeklyBurnout = useDataStore((s) => s.simulateWeeklyBurnout)

  useEffect(() => {
    seedIfEmpty()
  }, [seedIfEmpty])

  useEffect(() => {
    // For an MVP demo we accelerate "weekly" to ~45s.
    const id = window.setInterval(() => simulateWeeklyBurnout(), 45_000)
    return () => window.clearInterval(id)
  }, [simulateWeeklyBurnout])
}

