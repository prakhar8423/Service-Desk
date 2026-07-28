import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { format, formatDistanceToNow } from 'date-fns'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  MessageSquare,
  Wrench,
} from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState, SectionTitle } from '@/components/page-shell'
import { PriorityBadge, SlaChip, StatusBadge } from '@/components/status-badges'
import { AgentAvatar } from '@/components/agent-avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  CURRENT_AGENT,
  useAgentMap,
  useAgents,
  useArticles,
  useAsset,
  useDataActions,
  useIncident,
} from '@/data'
import {
  CATEGORY_LABEL,
  INCIDENT_STATUS_LABEL,
  PRIORITY_LABEL,
  TIMELINE_ICON_TONE,
} from '@/lib/detail-helpers'
import { INCIDENT_STATUSES, PRIORITIES, type IncidentStatus, type Priority, type TimelineEntry, type TimelineType } from '@/lib/types'
import { isClosed } from '@/lib/selectors'
import { cn } from '@/lib/utils'

const TIMELINE_ICON: Record<TimelineType, typeof MessageSquare> = {
  comment: MessageSquare,
  worklog: Wrench,
  status_change: CheckCircle2,
  assignment: CheckCircle2,
  priority_change: CheckCircle2,
  created: CheckCircle2,
  resolved: CheckCircle2,
}

export default function IncidentDetail() {
  const { id } = useParams()
  const incident = useIncident(id)
  const agents = useAgents()
  const agentMap = useAgentMap()
  const articles = useArticles()
  const asset = useAsset(incident?.relatedAssetId ?? undefined)
  const { updateIncident, appendTimeline } = useDataActions()
  const navigate = useNavigate()

  const [reply, setReply] = useState('')
  const [replyType, setReplyType] = useState<'comment' | 'worklog'>('comment')
  const [resolveOpen, setResolveOpen] = useState(false)
  const [resolution, setResolution] = useState('')

  if (!incident) {
    return (
      <EmptyState
        icon={ArrowLeft}
        title="This incident doesn't exist"
        description="It may have been removed or the link is incorrect."
        action={{ label: 'Back to queue', onClick: () => navigate('/incidents') }}
      />
    )
  }

  const closed = isClosed(incident)

  function log(type: TimelineType, body: string, meta?: TimelineEntry['meta']) {
    appendTimeline(incident!.id, {
      id: `${incident!.id}-${Date.now()}`,
      type,
      authorId: CURRENT_AGENT,
      body,
      meta,
      createdAt: new Date().toISOString(),
    })
  }

  function changeStatus(status: IncidentStatus) {
    if (status === incident!.status) return
    updateIncident(incident!.id, { status })
    log('status_change', `Status changed to ${INCIDENT_STATUS_LABEL[status]}.`, { from: incident!.status, to: status })
    toast.success('Status updated')
  }

  function changePriority(priority: Priority) {
    if (priority === incident!.priority) return
    updateIncident(incident!.id, { priority })
    log('priority_change', `Priority changed to ${PRIORITY_LABEL[priority]}.`, { from: incident!.priority, to: priority })
    toast.success('Priority updated')
  }

  function changeAssignee(value: string) {
    const assigneeId = value === 'none' ? null : value
    updateIncident(incident!.id, { assigneeId })
    log('assignment', assigneeId ? `Assigned to ${agentMap[assigneeId]?.name}.` : 'Unassigned.', { to: assigneeId ?? undefined })
    toast.success('Assignee updated')
  }

  function submitReply() {
    const body = reply.trim()
    if (!body) return
    log(replyType, body)
    setReply('')
    toast.success(replyType === 'comment' ? 'Comment added' : 'Worklog added')
  }

  function submitResolve() {
    const note = resolution.trim()
    if (!note) {
      toast.error('A resolution note is required')
      return
    }
    updateIncident(incident!.id, { status: 'resolved', resolutionNote: note })
    log('resolved', note, { to: 'resolved' })
    setResolveOpen(false)
    setResolution('')
    toast.success('Incident resolved')
  }

  function reopen() {
    updateIncident(incident!.id, { status: 'open', resolutionNote: null })
    log('status_change', 'Incident reopened.', { from: incident!.status, to: 'open' })
    toast.success('Incident reopened')
  }

  const timeline = [...incident.timeline].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )
  const linkedArticles = articles.filter((a) => incident.linkedArticleIds.includes(a.id))

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/incidents" className="inline-flex items-center gap-1 hover:text-foreground">
          <ArrowLeft className="size-4" /> Incidents
        </Link>
        <span>/</span>
        <span className="font-medium tabular-nums text-foreground">{incident.id}</span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-heading text-xl font-semibold tracking-tight text-balance">{incident.subject}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <PriorityBadge priority={incident.priority} />
            <StatusBadge status={incident.status} />
            <SlaChip dueAt={incident.slaDueAt} isClosed={closed} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          {closed ? (
            <Button variant="outline" onClick={reopen}>
              Reopen
            </Button>
          ) : (
            <Button onClick={() => setResolveOpen(true)}>
              <CheckCircle2 className="size-4" /> Resolve
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <section className="rounded-md border border-border bg-card p-4">
            <SectionTitle className="mb-2">Description</SectionTitle>
            <p className="text-sm leading-relaxed text-muted-foreground">{incident.description}</p>
          </section>

          {incident.resolutionNote ? (
            <section className="rounded-md border border-[color-mix(in_oklch,var(--chart-5),transparent_60%)] bg-[color-mix(in_oklch,var(--chart-5),transparent_88%)] p-4">
              <SectionTitle className="mb-1">Resolution</SectionTitle>
              <p className="text-sm leading-relaxed">{incident.resolutionNote}</p>
            </section>
          ) : null}

          <section className="rounded-md border border-border bg-card p-4">
            <SectionTitle className="mb-4">Activity</SectionTitle>
            <ol className="relative space-y-5 before:absolute before:left-3 before:top-1 before:h-full before:w-px before:bg-border">
              {timeline.map((t) => {
                const Icon = TIMELINE_ICON[t.type]
                return (
                  <li key={t.id} className="relative flex gap-3 pl-0">
                    <span className={cn('z-10 flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-card', TIMELINE_ICON_TONE[t.type])}>
                      <Icon className="size-3" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">
                        <span className="font-medium">{agentMap[t.authorId]?.name ?? 'System'}</span>{' '}
                        <span className="text-muted-foreground">
                          {formatDistanceToNow(new Date(t.createdAt), { addSuffix: true })}
                        </span>
                      </p>
                      <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{t.body}</p>
                    </div>
                  </li>
                )
              })}
            </ol>

            {!closed ? (
              <div className="mt-5 space-y-2">
                <Separator />
                <div className="flex items-center gap-2 pt-2">
                  <Select value={replyType} onValueChange={(v) => setReplyType(v as 'comment' | 'worklog')}>
                    <SelectTrigger className="w-32" aria-label="Entry type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="comment">Comment</SelectItem>
                      <SelectItem value="worklog">Worklog</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Add a comment or worklog entry…"
                  rows={3}
                />
                <div className="flex justify-end">
                  <Button size="sm" onClick={submitReply} disabled={!reply.trim()}>
                    Add entry
                  </Button>
                </div>
              </div>
            ) : null}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="space-y-4 rounded-md border border-border bg-card p-4">
            <SectionTitle>Properties</SectionTitle>
            <PropertyField label="Status">
              <Select value={incident.status} onValueChange={(v) => changeStatus(v as IncidentStatus)}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {INCIDENT_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{INCIDENT_STATUS_LABEL[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </PropertyField>
            <PropertyField label="Priority">
              <Select value={incident.priority} onValueChange={(v) => changePriority(v as Priority)}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>{PRIORITY_LABEL[p]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </PropertyField>
            <PropertyField label="Assignee">
              <Select value={incident.assigneeId ?? 'none'} onValueChange={changeAssignee}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Unassigned</SelectItem>
                  {agents.map((a) => (
                    <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </PropertyField>
          </section>

          <section className="space-y-3 rounded-md border border-border bg-card p-4 text-sm">
            <SectionTitle>Details</SectionTitle>
            <DetailRow label="Category" value={CATEGORY_LABEL[incident.category]} />
            <DetailRow label="Requester" value={incident.requesterName} />
            <DetailRow label="Email" value={incident.requesterEmail} />
            <DetailRow label="Created" value={format(new Date(incident.createdAt), 'MMM d, yyyy')} />
            <DetailRow label="Updated" value={format(new Date(incident.updatedAt), 'MMM d, yyyy')} />
            {asset ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Asset</span>
                <Link to={`/assets/${asset.id}`} className="font-medium text-primary hover:underline">
                  {asset.tag}
                </Link>
              </div>
            ) : null}
          </section>

          {linkedArticles.length > 0 ? (
            <section className="space-y-2 rounded-md border border-border bg-card p-4">
              <SectionTitle>Linked articles</SectionTitle>
              <ul className="space-y-2">
                {linkedArticles.map((a) => (
                  <li key={a.id}>
                    <Link to={`/kb/${a.id}`} className="flex items-start gap-2 text-sm hover:text-primary">
                      <BookOpen className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      <span>{a.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>

      <Dialog open={resolveOpen} onOpenChange={setResolveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resolve incident</DialogTitle>
            <DialogDescription>Record what fixed the issue. This is required.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="resolution">Resolution note</Label>
            <Textarea
              id="resolution"
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              placeholder="Describe the resolution…"
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResolveOpen(false)}>Cancel</Button>
            <Button onClick={submitResolve}>Resolve incident</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function PropertyField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="truncate font-medium">{value}</span>
    </div>
  )
}
