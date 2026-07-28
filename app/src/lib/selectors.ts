// Pure derivation helpers over incidents — filtering, sorting, and dashboard aggregates.
import { differenceInCalendarDays, format, subDays } from 'date-fns'
import type { IncidentFilters } from './store'
import { PRIORITY_RANK } from './labels'
import { slaState } from './sla'
import type { Incident, Priority } from './types'

const OPEN_STATUSES: Incident['status'][] = ['new', 'open', 'in_progress', 'pending']

export function isClosed(incident: Incident): boolean {
  return incident.status === 'resolved' || incident.status === 'closed'
}

export function isOpen(incident: Incident): boolean {
  return OPEN_STATUSES.includes(incident.status)
}

export function filterIncidents(
  incidents: Incident[],
  filters: IncidentFilters,
  currentAgentId: string,
): Incident[] {
  const search = filters.search.trim().toLowerCase()
  return incidents.filter((i) => {
    if (filters.tab === 'mine' && i.assigneeId !== currentAgentId) return false
    if (filters.tab === 'unassigned' && i.assigneeId !== null) return false
    if (filters.tab === 'breached' && slaState(i.slaDueAt, isClosed(i)) !== 'breached') return false
    if (filters.status !== 'all' && i.status !== filters.status) return false
    if (filters.priority !== 'all' && i.priority !== filters.priority) return false
    if (filters.assigneeId !== 'all') {
      if (filters.assigneeId === 'none' && i.assigneeId !== null) return false
      if (filters.assigneeId !== 'none' && i.assigneeId !== filters.assigneeId) return false
    }
    if (search) {
      const haystack = `${i.id} ${i.subject} ${i.requesterName}`.toLowerCase()
      if (!haystack.includes(search)) return false
    }
    return true
  })
}

export type SortKey = 'id' | 'priority' | 'subject' | 'status' | 'sla' | 'updatedAt'
export type SortDir = 'asc' | 'desc'

export function sortIncidents(incidents: Incident[], key: SortKey, dir: SortDir): Incident[] {
  const factor = dir === 'asc' ? 1 : -1
  return [...incidents].sort((a, b) => {
    let cmp = 0
    switch (key) {
      case 'priority':
        cmp = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
        break
      case 'sla':
        cmp = new Date(a.slaDueAt).getTime() - new Date(b.slaDueAt).getTime()
        break
      case 'updatedAt':
        cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
        break
      default:
        cmp = String(a[key]).localeCompare(String(b[key]))
    }
    return cmp * factor
  })
}

// ---- Dashboard aggregates ----

export type DashboardStats = {
  openCount: number
  unassignedCount: number
  atRiskCount: number
  resolvedTodayCount: number
}

export function dashboardStats(incidents: Incident[]): DashboardStats {
  let openCount = 0
  let unassignedCount = 0
  let atRiskCount = 0
  let resolvedTodayCount = 0
  for (const i of incidents) {
    const closed = isClosed(i)
    if (isOpen(i)) openCount += 1
    if (isOpen(i) && i.assigneeId === null) unassignedCount += 1
    const state = slaState(i.slaDueAt, closed)
    if (state === 'at_risk' || state === 'breached') atRiskCount += 1
    if (closed && differenceInCalendarDays(new Date(), new Date(i.updatedAt)) === 0) {
      resolvedTodayCount += 1
    }
  }
  return { openCount, unassignedCount, atRiskCount, resolvedTodayCount }
}

export function priorityMix(incidents: Incident[]): Array<{ priority: Priority; count: number }> {
  const open = incidents.filter(isOpen)
  const order: Priority[] = ['critical', 'high', 'medium', 'low']
  return order.map((priority) => ({
    priority,
    count: open.filter((i) => i.priority === priority).length,
  }))
}

export type TrendPoint = { date: string; label: string; created: number; resolved: number }

export function createdVsResolved(incidents: Incident[], days = 14): TrendPoint[] {
  const points: TrendPoint[] = []
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = subDays(new Date(), offset)
    const created = incidents.filter(
      (i) => differenceInCalendarDays(day, new Date(i.createdAt)) === 0,
    ).length
    const resolved = incidents.filter(
      (i) => isClosed(i) && differenceInCalendarDays(day, new Date(i.updatedAt)) === 0,
    ).length
    points.push({ date: day.toISOString(), label: format(day, 'MMM d'), created, resolved })
  }
  return points
}

export type SlaHealth = { healthy: number; atRisk: number; breached: number }

export function slaHealth(incidents: Incident[]): SlaHealth {
  const open = incidents.filter(isOpen)
  let healthy = 0
  let atRisk = 0
  let breached = 0
  for (const i of open) {
    const state = slaState(i.slaDueAt, false)
    if (state === 'breached') breached += 1
    else if (state === 'at_risk') atRisk += 1
    else healthy += 1
  }
  return { healthy, atRisk, breached }
}
