import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronUp, Inbox, Search, X } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/page-shell'
import { EmptyState } from '@/components/page-shell'
import { PriorityBadge, SlaChip, StatusBadge } from '@/components/status-badges'
import { AssigneeCell } from '@/components/agent-avatar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CURRENT_AGENT, useAgentMap, useAgents, useDataActions, useIncidents } from '@/data'
import { useUiStore, type IncidentTab } from '@/lib/store'
import {
  CATEGORY_LABEL,
  INCIDENT_STATUS_LABEL,
  PRIORITY_LABEL,
} from '@/lib/labels'
import { INCIDENT_STATUSES, PRIORITIES, type IncidentStatus } from '@/lib/types'
import { filterIncidents, isClosed, sortIncidents, type SortDir, type SortKey } from '@/lib/selectors'
import { cn } from '@/lib/utils'

const TABS: Array<{ value: IncidentTab; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'mine', label: 'My queue' },
  { value: 'unassigned', label: 'Unassigned' },
  { value: 'breached', label: 'Breached' },
]

const COLUMNS: Array<{ key: SortKey; label: string; className?: string }> = [
  { key: 'id', label: 'ID' },
  { key: 'priority', label: 'Priority' },
  { key: 'subject', label: 'Subject' },
  { key: 'status', label: 'Status' },
  { key: 'sla', label: 'SLA' },
  { key: 'updatedAt', label: 'Updated' },
]

export default function Incidents() {
  const incidents = useIncidents()
  const agents = useAgents()
  const agentMap = useAgentMap()
  const { updateIncident, appendTimeline } = useDataActions()
  const navigate = useNavigate()

  const filters = useUiStore((s) => s.incidentFilters)
  const setFilters = useUiStore((s) => s.setIncidentFilters)
  const resetFilters = useUiStore((s) => s.resetIncidentFilters)

  const [sortKey, setSortKey] = useState<SortKey>('sla')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const filtered = useMemo(
    () => filterIncidents(incidents, filters, CURRENT_AGENT),
    [incidents, filters],
  )
  const rows = useMemo(() => sortIncidents(filtered, sortKey, sortDir), [filtered, sortKey, sortDir])

  const hasActiveFilters =
    filters.search !== '' ||
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.assigneeId !== 'all'

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  function toggleRow(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const allVisibleSelected = rows.length > 0 && rows.every((r) => selected.has(r.id))

  function toggleAll() {
    setSelected(allVisibleSelected ? new Set() : new Set(rows.map((r) => r.id)))
  }

  function bulkReassign(assigneeId: string) {
    const ids = [...selected]
    ids.forEach((id) => {
      updateIncident(id, { assigneeId })
      appendTimeline(id, {
        id: `${id}-${Date.now()}`,
        type: 'assignment',
        authorId: CURRENT_AGENT,
        body: `Reassigned to ${agentMap[assigneeId]?.name ?? 'agent'}.`,
        meta: { to: assigneeId },
        createdAt: new Date().toISOString(),
      })
    })
    toast.success(`Reassigned ${ids.length} incident${ids.length > 1 ? 's' : ''}`)
    setSelected(new Set())
  }

  function bulkStatus(status: IncidentStatus) {
    const ids = [...selected]
    ids.forEach((id) => {
      updateIncident(id, { status })
      appendTimeline(id, {
        id: `${id}-${Date.now()}`,
        type: 'status_change',
        authorId: CURRENT_AGENT,
        body: `Status changed to ${INCIDENT_STATUS_LABEL[status]}.`,
        meta: { to: status },
        createdAt: new Date().toISOString(),
      })
    })
    toast.success(`Updated ${ids.length} incident${ids.length > 1 ? 's' : ''}`)
    setSelected(new Set())
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Incidents"
        description={`${filtered.length} of ${incidents.length} incidents`}
      />

      <Tabs value={filters.tab} onValueChange={(v) => setFilters({ tab: v as IncidentTab })}>
        <TabsList>
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            placeholder="Search ID, subject or requester"
            className="pl-8"
            aria-label="Search incidents"
          />
        </div>
        <FilterSelect
          value={filters.status}
          onChange={(v) => setFilters({ status: v as IncidentStatus | 'all' })}
          placeholder="Status"
          options={[{ value: 'all', label: 'All statuses' }, ...INCIDENT_STATUSES.map((s) => ({ value: s, label: INCIDENT_STATUS_LABEL[s] }))]}
        />
        <FilterSelect
          value={filters.priority}
          onChange={(v) => setFilters({ priority: v as typeof filters.priority })}
          placeholder="Priority"
          options={[{ value: 'all', label: 'All priorities' }, ...PRIORITIES.map((p) => ({ value: p, label: PRIORITY_LABEL[p] }))]}
        />
        <FilterSelect
          value={filters.assigneeId}
          onChange={(v) => setFilters({ assigneeId: v })}
          placeholder="Assignee"
          options={[
            { value: 'all', label: 'All assignees' },
            { value: 'none', label: 'Unassigned' },
            ...agents.map((a) => ({ value: a.id, label: a.name })),
          ]}
        />
        {hasActiveFilters ? (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <X className="size-3.5" /> Clear
          </Button>
        ) : null}
      </div>

      {selected.size > 0 ? (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-muted/50 px-3 py-2 text-sm">
          <span className="font-medium">{selected.size} selected</span>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <BulkSelect placeholder="Reassign to…" onSelect={bulkReassign} options={agents.map((a) => ({ value: a.id, label: a.name }))} />
            <BulkSelect placeholder="Set status…" onSelect={(v) => bulkStatus(v as IncidentStatus)} options={INCIDENT_STATUSES.map((s) => ({ value: s, label: INCIDENT_STATUS_LABEL[s] }))} />
            <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
          </div>
        </div>
      ) : null}

      {rows.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No incidents match these filters"
          description="Try widening your search or clearing the active filters to see more of the queue."
          action={hasActiveFilters ? { label: 'Clear filters', onClick: resetFilters } : undefined}
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="w-10">
                  <Checkbox checked={allVisibleSelected} onCheckedChange={toggleAll} aria-label="Select all" />
                </TableHead>
                {COLUMNS.map((col) => (
                  <TableHead key={col.key}>
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className="inline-flex items-center gap-1 font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
                    >
                      {col.label}
                      {sortKey === col.key ? (
                        sortDir === 'asc' ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />
                      ) : null}
                    </button>
                  </TableHead>
                ))}
                <TableHead>Assignee</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((i) => (
                <TableRow
                  key={i.id}
                  className={cn('cursor-pointer', selected.has(i.id) && 'bg-accent/10')}
                  onClick={() => navigate(`/incidents/${i.id}`)}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox checked={selected.has(i.id)} onCheckedChange={() => toggleRow(i.id)} aria-label={`Select ${i.id}`} />
                  </TableCell>
                  <TableCell className="font-medium tabular-nums">{i.id}</TableCell>
                  <TableCell><PriorityBadge priority={i.priority} /></TableCell>
                  <TableCell className="max-w-xs">
                    <span className="block truncate font-medium">{i.subject}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {i.requesterName} · {CATEGORY_LABEL[i.category]}
                    </span>
                  </TableCell>
                  <TableCell><StatusBadge status={i.status} /></TableCell>
                  <TableCell><SlaChip dueAt={i.slaDueAt} isClosed={isClosed(i)} /></TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                    {new Date(i.updatedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm">
                    <AssigneeCell agent={i.assigneeId ? agentMap[i.assigneeId] : undefined} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  options: Array<{ value: string; label: string }>
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-40" aria-label={placeholder}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function BulkSelect({
  placeholder,
  onSelect,
  options,
}: {
  placeholder: string
  onSelect: (v: string) => void
  options: Array<{ value: string; label: string }>
}) {
  return (
    <Select value="" onValueChange={onSelect}>
      <SelectTrigger className="h-8 w-36" aria-label={placeholder}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
