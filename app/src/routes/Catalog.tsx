import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { PageHeader } from '@/components/page-shell'
import { Button } from '@/components/ui/button'
import { useCatalogItems } from '@/data'
import { catalogIcon } from '@/lib/icons'
import { CATALOG_CATEGORIES, type CatalogCategory } from '@/lib/types'
import { cn } from '@/lib/utils'

const CATEGORY_LABEL: Record<CatalogCategory, string> = {
  hardware: 'Hardware',
  access: 'Access',
  software: 'Software',
  onboarding: 'Onboarding',
  other: 'Other',
}

type Filter = CatalogCategory | 'all'

export default function Catalog() {
  const items = useCatalogItems()
  const [filter, setFilter] = useState<Filter>('all')

  const visible = useMemo(
    () => (filter === 'all' ? items : items.filter((i) => i.category === filter)),
    [items, filter],
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title="Service catalog"
        description="Browse and request hardware, access, software and onboarding services."
      />

      <div className="flex flex-wrap gap-2">
        <CategoryChip active={filter === 'all'} onClick={() => setFilter('all')}>
          All
        </CategoryChip>
        {CATALOG_CATEGORIES.map((c) => (
          <CategoryChip key={c} active={filter === c} onClick={() => setFilter(c)}>
            {CATEGORY_LABEL[c]}
          </CategoryChip>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => {
          const Icon = catalogIcon(item.icon)
          return (
            <div key={item.id} className="flex flex-col gap-3 rounded-md border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="flex size-9 items-center justify-center rounded-md bg-[color-mix(in_oklch,var(--chart-1),transparent_82%)] text-[var(--chart-1)]">
                  <Icon className="size-4.5" aria-hidden />
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3" /> {item.slaHours}h SLA
                </span>
              </div>
              <div className="flex-1 space-y-1">
                <h2 className="font-heading text-sm font-semibold">{item.title}</h2>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link to={`/catalog/${item.id}`}>Request</Link>
              </Button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function CategoryChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1 text-sm transition-colors',
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border text-muted-foreground hover:border-ring/50 hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}
