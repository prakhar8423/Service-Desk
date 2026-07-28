import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { EmptyState, PageHeader } from '@/components/page-shell'
import { StageBadge, SlaChip } from '@/components/status-badges'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  CURRENT_AGENT,
  useAgentMap,
  useCatalogItems,
  useDataActions,
  useRequests,
} from '@/data'
import type { ServiceRequest } from '@/lib/types'

export default function Requests() {
  const requests = useRequests()
  const catalogItems = useCatalogItems()
  const agentMap = useAgentMap()
  const { updateRequest } = useDataActions()

  const [openId, setOpenId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const itemMap = useMemo(
    () => Object.fromEntries(catalogItems.map((c) => [c.id, c])),
    [catalogItems],
  )

  const selected = requests.find((r) => r.id === openId) ?? null

  function closeDrawer() {
    setOpenId(null)
    setRejectReason('')
  }

  function approve(request: ServiceRequest) {
    updateRequest(request.id, { stage: 'approved', approverId: CURRENT_AGENT })
    toast.success(`${request.id} approved`)
    closeDrawer()
  }

  function reject(request: ServiceRequest) {
    if (!rejectReason.trim()) {
      toast.error('A rejection reason is required')
      return
    }
    updateRequest(request.id, {
      stage: 'rejected',
      approverId: CURRENT_AGENT,
      rejectionReason: rejectReason.trim(),
    })
    toast.success(`${request.id} rejected`)
    closeDrawer()
  }

  function fulfill(request: ServiceRequest) {
    updateRequest(request.id, { stage: 'fulfilled' })
    toast.success(`${request.id} fulfilled`)
    closeDrawer()
  }

  const canDecide = selected && (selected.stage === 'submitted' || selected.stage === 'pending_approval')
  const canFulfill = selected && selected.stage === 'approved'

  return (
    <div className="space-y-5">
      <PageHeader
        title="Service requests"
        description={`${requests.length} requests from the catalog`}
        actions={
          <Button asChild variant="outline">
            <Link to="/catalog">Browse catalog</Link>
          </Button>
        }
      />

      {requests.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No service requests yet"
          description="Submitted catalog requests will appear here for approval and fulfillment."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>ID</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Requester</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Approver</TableHead>
                <TableHead>SLA</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((r) => {
                const item = itemMap[r.catalogItemId]
                const done = r.stage === 'fulfilled' || r.stage === 'rejected'
                return (
                  <TableRow key={r.id} className="cursor-pointer" onClick={() => setOpenId(r.id)}>
                    <TableCell className="font-medium tabular-nums">{r.id}</TableCell>
                    <TableCell>{item?.title ?? '—'}</TableCell>
                    <TableCell>{r.requesterName}</TableCell>
                    <TableCell><StageBadge stage={r.stage} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {r.approverId ? agentMap[r.approverId]?.name : '—'}
                    </TableCell>
                    <TableCell><SlaChip dueAt={r.slaDueAt} isClosed={done} /></TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {format(new Date(r.createdAt), 'MMM d')}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <Sheet open={!!selected} onOpenChange={(o) => (!o ? closeDrawer() : null)}>
        <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
          {selected ? (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <span className="tabular-nums">{selected.id}</span>
                  <StageBadge stage={selected.stage} />
                </SheetTitle>
                <SheetDescription>
                  {itemMap[selected.catalogItemId]?.title} · requested by {selected.requesterName}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-4 px-4">
                <div className="space-y-3 rounded-md border border-border bg-card p-4">
                  <h3 className="font-heading text-sm font-semibold">Submitted details</h3>
                  <dl className="space-y-2 text-sm">
                    {Object.entries(selected.values).map(([key, value]) => (
                      <div key={key} className="flex justify-between gap-3">
                        <dt className="capitalize text-muted-foreground">{key}</dt>
                        <dd className="text-right font-medium">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {selected.rejectionReason ? (
                  <div className="rounded-md border border-[color-mix(in_oklch,var(--destructive),transparent_60%)] bg-[color-mix(in_oklch,var(--destructive),transparent_90%)] p-3 text-sm">
                    <p className="font-medium text-destructive">Rejected</p>
                    <p className="mt-1 text-muted-foreground">{selected.rejectionReason}</p>
                  </div>
                ) : null}

                {canDecide ? (
                  <div className="space-y-3">
                    <Separator />
                    <div className="space-y-1.5">
                      <Label htmlFor="reject-reason">Rejection reason (if rejecting)</Label>
                      <Textarea
                        id="reject-reason"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Why is this being rejected?"
                        rows={2}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button className="flex-1" onClick={() => approve(selected)}>
                        Approve
                      </Button>
                      <Button variant="outline" className="flex-1" onClick={() => reject(selected)}>
                        Reject
                      </Button>
                    </div>
                  </div>
                ) : null}

                {canFulfill ? (
                  <>
                    <Separator />
                    <Button className="w-full" onClick={() => fulfill(selected)}>
                      Mark as fulfilled
                    </Button>
                  </>
                ) : null}
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  )
}
