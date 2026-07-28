import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { Activity, ChevronRight } from 'lucide-react'
import { PageHeader, SectionTitle } from '@/components/page-shell'
import { StatTile } from '@/components/stat-tile'
import { PriorityDonut, SlaHealthChart, TrendChart } from '@/components/dashboard-charts'
import { PriorityBadge, SlaChip } from '@/components/status-badges'
import { AssigneeCell } from '@/components/agent-avatar'
import { CURRENT_AGENT, useAgentMap, useIncidents } from '@/data'
import { useUiStore } from '@/lib/store'
import { PRIORITY_LABEL } from '@/lib/labels'
import {
  createdVsResolved,
  dashboardStats,
  isClosed,
  isOpen,
  priorityMix,
  slaHealth,
} from '@/lib/selectors'

const MY_QUEUE_LIMIT = 5
const ACTIVITY_LIMIT = 7

export default function Dashboard() {
  const incidents = useIncidents()
  const agentMap = useAgentMap()
  const navigate = useNavigate()
  const setIncidentFilters = useUiStore((s) => s.setIncidentFilters)
  const resetIncidentFilters = useUiStore((s) => s.resetIncidentFilters)

  const stats = useMemo(() => dashboardStats(incidents), [incidents])
  const mix = useMemo(() => priorityMix(incidents), [incidents])
  const trend = useMemo(() => createdVsResolved(incidents), [incidents])
  const health = useMemo(() => slaHealth(incidents), [incidents])

  const myQueue = useMemo(
    () =>
      incidents
        .filter((i) => i.assigneeId === CURRENT_AGENT && isOpen(i))
        .sort((a, b) => new Date(a.slaDueAt).getTime() - new Date(b.slaDueAt).getTime())
        .slice(0, MY_QUEUE_LIMIT),
    [incidents],
  )

  const activity = useMemo(() => {
    return incidents
      .flatMap((i) =>
        i.timeline.map((t) => ({ ...t, incidentId: i.id, subject: i.subject })),
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, ACTIVITY_LIMIT)
  }, [incidents])

  function goToQueue(patch: Parameters<typeof setIncidentFilters>[0]) {
    resetIncidentFilters()
    setIncidentFilters(patch)
    navigate('/incidents')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations dashboard"
        description="Live view of queue health, SLA risk and today's activity."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Open incidents" value={stats.openCount} tone="cobalt" onClick={() => goToQueue({ tab: 'all', status: 'all' })} hint="Across all agents" />
        <StatTile label="Unassigned" value={stats.unassignedCount} tone="amber" onClick={() => goToQueue({ tab: 'unassigned' })} hint="Waiting to be picked up" />
        <StatTile label="SLA at risk" value={stats.atRiskCount} tone="red" onClick={() => goToQueue({ tab: 'breached' })} hint="At risk or breached" />
        <StatTile label="Resolved today" value={stats.resolvedTodayCount} tone="green" hint="Closed in the last day" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-md border border-border bg-card p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <SectionTitle>Created vs resolved</SectionTitle>
            <span className="text-xs text-muted-foreground">Last 14 days</span>
          </div>
          <TrendChart data={trend} />
        </section>

        <section className="rounded-md border border-border bg-card p-4">
          <SectionTitle className="mb-3">Priority mix</SectionTitle>
          <PriorityDonut data={mix} />
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
            {mix.map((m) => (
              <li key={m.priority} className="flex items-center justify-between">
                <span className="text-muted-foreground">{PRIORITY_LABEL[m.priority]}</span>
                <span className="font-medium tabular-nums">{m.count}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-md border border-border bg-card p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <SectionTitle>My queue</SectionTitle>
            <Link to="/incidents" onClick={() => goToQueue({ tab: 'mine' })} className="inline-flex items-center gap-0.5 text-xs font-medium text-primary hover:underline">
              View all <ChevronRight className="size-3.5" />
            </Link>
          </div>
          {myQueue.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Your queue is clear. Nice work.</p>
          ) : (
            <ul className="divide-y divide-border">
              {myQueue.map((i) => (
                <li key={i.id}>
                  <Link
                    to={`/incidents/${i.id}`}
                    className="flex items-center gap-3 py-2.5 transition-colors hover:text-primary"
                  >
                    <PriorityBadge priority={i.priority} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{i.subject}</span>
                      <span className="block text-xs text-muted-foreground tabular-nums">{i.id}</span>
                    </span>
                    <SlaChip dueAt={i.slaDueAt} isClosed={isClosed(i)} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-md border border-border bg-card p-4">
          <SectionTitle className="mb-3">Activity feed</SectionTitle>
          <ul className="space-y-3">
            {activity.map((a) => (
              <li key={`${a.incidentId}-${a.id}`} className="flex gap-3 text-sm">
                <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Activity className="size-3" aria-hidden />
                </span>
                <span className="min-w-0">
                  <Link to={`/incidents/${a.incidentId}`} className="font-medium tabular-nums hover:text-primary">
                    {a.incidentId}
                  </Link>{' '}
                  <span className="text-muted-foreground">
                    {a.body.length > 60 ? `${a.body.slice(0, 60)}…` : a.body}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {agentMap[a.authorId]?.name ?? 'System'} ·{' '}
                    {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-md border border-border bg-card p-4">
        <SectionTitle className="mb-3">SLA health (open incidents)</SectionTitle>
        <SlaHealthChart data={health} />
      </section>
    </div>
  )
}
