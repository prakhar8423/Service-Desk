// SLA clock helpers — computed client-side from a due timestamp vs now.
import type { Tone } from './labels'

export const AT_RISK_THRESHOLD_MS = 2 * 3600_000 // < 2h remaining = at risk

export type SlaState = 'healthy' | 'at_risk' | 'breached' | 'met'

export function slaState(dueAt: string, isClosed: boolean): SlaState {
  if (isClosed) return 'met'
  const remaining = new Date(dueAt).getTime() - Date.now()
  if (remaining <= 0) return 'breached'
  if (remaining <= AT_RISK_THRESHOLD_MS) return 'at_risk'
  return 'healthy'
}

export const SLA_TONE: Record<SlaState, Tone> = {
  healthy: 'green',
  at_risk: 'amber',
  breached: 'red',
  met: 'muted',
}

export const SLA_LABEL: Record<SlaState, string> = {
  healthy: 'On track',
  at_risk: 'At risk',
  breached: 'Breached',
  met: 'Met',
}

// Compact remaining/overdue string, e.g. "1h 12m", "3d 4h", "Overdue 2h".
export function slaRemainingText(dueAt: string, isClosed: boolean): string {
  if (isClosed) return 'Met'
  const diff = new Date(dueAt).getTime() - Date.now()
  const overdue = diff < 0
  const abs = Math.abs(diff)
  const days = Math.floor(abs / 86_400_000)
  const hours = Math.floor((abs % 86_400_000) / 3600_000)
  const minutes = Math.floor((abs % 3600_000) / 60_000)
  let text: string
  if (days > 0) text = `${days}d ${hours}h`
  else if (hours > 0) text = `${hours}h ${minutes}m`
  else text = `${minutes}m`
  return overdue ? `Overdue ${text}` : text
}
