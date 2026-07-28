import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft } from 'lucide-react'
import { format, isPast } from 'date-fns'
import { EmptyState, SectionTitle } from '@/components/page-shell'
import { AssetStatusBadge, PriorityBadge, SlaChip, StatusBadge } from '@/components/status-badges'
import { AssigneeCell } from '@/components/agent-avatar'
import { useAgentMap, useAsset, useIncidentsForAsset } from '@/data'
import { assetIcon } from '@/lib/icons'
import { ASSET_TYPE_LABEL } from '@/lib/labels'
import { isClosed } from '@/lib/selectors'

export default function AssetDetail() {
  const { id } = useParams()
  const asset = useAsset(id)
  const agentMap = useAgentMap()
  const incidents = useIncidentsForAsset(id)
  const navigate = useNavigate()

  if (!asset) {
    return (
      <EmptyState
        icon={ArrowLeft}
        title="Asset not found"
        description="This configuration item may have been removed."
        action={{ label: 'Back to assets', onClick: () => navigate('/assets') }}
      />
    )
  }

  const Icon = assetIcon(asset.type)
  const expired = isPast(new Date(asset.warrantyEnd))

  return (
    <div className="space-y-5">
      <Link to="/assets" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Assets
      </Link>

      <div className="flex flex-wrap items-start gap-3">
        <span className="flex size-12 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <Icon className="size-6" aria-hidden />
        </span>
        <div className="space-y-1.5">
          <h1 className="font-heading text-xl font-semibold tracking-tight">{asset.name}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground tabular-nums">{asset.tag}</span>
            <AssetStatusBadge status={asset.status} />
            {expired ? (
              <span className="inline-flex items-center gap-1 text-xs text-destructive">
                <AlertTriangle className="size-3.5" /> Warranty expired
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <section className="space-y-3 rounded-md border border-border bg-card p-4 text-sm">
          <SectionTitle>Details</SectionTitle>
          <Row label="Type" value={ASSET_TYPE_LABEL[asset.type]} />
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Owner</span>
            <AssigneeCell agent={asset.ownerId ? agentMap[asset.ownerId] : undefined} />
          </div>
          <Row label="Location" value={asset.location} />
          <Row label="Purchased" value={format(new Date(asset.purchaseDate), 'MMM d, yyyy')} />
          <Row label="Warranty end" value={format(new Date(asset.warrantyEnd), 'MMM d, yyyy')} />
          <div className="pt-2">
            <SectionTitle className="mb-2">Specifications</SectionTitle>
            <dl className="space-y-2">
              {Object.entries(asset.specs).map(([key, value]) => (
                <div key={key} className="flex justify-between gap-3">
                  <dt className="capitalize text-muted-foreground">{key}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="rounded-md border border-border bg-card p-4">
          <SectionTitle className="mb-3">Related incidents ({incidents.length})</SectionTitle>
          {incidents.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No incidents linked to this asset.</p>
          ) : (
            <ul className="divide-y divide-border">
              {incidents.map((i) => (
                <li key={i.id}>
                  <Link to={`/incidents/${i.id}`} className="flex items-center gap-3 py-2.5 hover:text-primary">
                    <PriorityBadge priority={i.priority} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{i.subject}</span>
                      <span className="block text-xs text-muted-foreground tabular-nums">{i.id}</span>
                    </span>
                    <StatusBadge status={i.status} />
                    <SlaChip dueAt={i.slaDueAt} isClosed={isClosed(i)} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}
