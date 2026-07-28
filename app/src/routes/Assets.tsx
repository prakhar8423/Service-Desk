import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Boxes, Search } from 'lucide-react'
import { isPast } from 'date-fns'
import { EmptyState, PageHeader } from '@/components/page-shell'
import { AssetStatusBadge } from '@/components/status-badges'
import { AssigneeCell } from '@/components/agent-avatar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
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
import { useAgentMap, useAssets } from '@/data'
import { assetIcon } from '@/lib/icons'
import { ASSET_STATUS_LABEL, ASSET_TYPE_LABEL } from '@/lib/labels'
import { ASSET_STATUSES, ASSET_TYPES, type AssetStatus, type AssetType } from '@/lib/types'

export default function Assets() {
  const assets = useAssets()
  const agentMap = useAgentMap()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [type, setType] = useState<AssetType | 'all'>('all')
  const [status, setStatus] = useState<AssetStatus | 'all'>('all')

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return assets.filter((a) => {
      if (type !== 'all' && a.type !== type) return false
      if (status !== 'all' && a.status !== status) return false
      if (q) {
        const owner = a.ownerId ? agentMap[a.ownerId]?.name ?? '' : ''
        if (!`${a.name} ${a.tag} ${owner}`.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [assets, search, type, status, agentMap])

  const hasFilters = search !== '' || type !== 'all' || status !== 'all'

  function clear() {
    setSearch('')
    setType('all')
    setStatus('all')
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Assets" description="Configuration items across the estate (CMDB)." />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, tag or owner" className="pl-8" aria-label="Search assets" />
        </div>
        <Select value={type} onValueChange={(v) => setType(v as AssetType | 'all')}>
          <SelectTrigger className="w-40" aria-label="Type"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {ASSET_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{ASSET_TYPE_LABEL[t]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={(v) => setStatus(v as AssetStatus | 'all')}>
          <SelectTrigger className="w-40" aria-label="Status"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {ASSET_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{ASSET_STATUS_LABEL[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title="No assets match"
          description="Adjust the filters to see more configuration items."
          action={hasFilters ? { label: 'Clear filters', onClick: clear } : undefined}
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>Asset</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Warranty</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((a) => {
                const Icon = assetIcon(a.type)
                const expired = isPast(new Date(a.warrantyEnd))
                return (
                  <TableRow key={a.id} className="cursor-pointer" onClick={() => navigate(`/assets/${a.id}`)}>
                    <TableCell>
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{a.name}</span>
                          <span className="block text-xs text-muted-foreground tabular-nums">{a.tag}</span>
                        </span>
                      </span>
                    </TableCell>
                    <TableCell>{ASSET_TYPE_LABEL[a.type]}</TableCell>
                    <TableCell className="text-sm"><AssigneeCell agent={a.ownerId ? agentMap[a.ownerId] : undefined} /></TableCell>
                    <TableCell><AssetStatusBadge status={a.status} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{a.location}</TableCell>
                    <TableCell className="whitespace-nowrap text-sm">
                      {expired ? (
                        <span className="inline-flex items-center gap-1 text-destructive">
                          <AlertTriangle className="size-3.5" /> Expired
                        </span>
                      ) : (
                        <span className="text-muted-foreground">{new Date(a.warrantyEnd).toLocaleDateString()}</span>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
