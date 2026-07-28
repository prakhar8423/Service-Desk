import { useState } from 'react'
import { ChevronLeft, ChevronRight, Frown, Search, TriangleAlert } from 'lucide-react'
import { PageHeader } from '@/components/page-shell'
import { NarutoDetail } from '@/components/naruto-detail'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  COLLECTION_LABEL,
  DATTEBAYO_COLLECTIONS,
  useDattebayoCollection,
  type DattebayoCollection,
  type DattebayoItem,
} from '@/data/dattebayo'
import { cn } from '@/lib/utils'

const PAGE_LIMIT = 12
const SKELETON_KEYS = Array.from({ length: PAGE_LIMIT }, (_, i) => i)

export default function NarutoExplorer() {
  const [collection, setCollection] = useState<DattebayoCollection>('characters')
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [name, setName] = useState('')
  const [selected, setSelected] = useState<DattebayoItem | null>(null)

  const { data, isLoading, isError, refetch, isFetching } = useDattebayoCollection(
    collection,
    page,
    PAGE_LIMIT,
    name,
  )

  function selectCollection(next: DattebayoCollection) {
    if (next === collection) return
    setCollection(next)
    setPage(1)
    setSearchInput('')
    setName('')
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault()
    setName(searchInput)
    setPage(1)
  }

  const items = data?.items ?? []
  const totalPages = data?.totalPages ?? 1
  const total = data?.total ?? 0

  return (
    <div className="space-y-5">
      <PageHeader
        title="Naruto Explorer"
        description="Browse the Naruto universe — characters, clans, villages and more — via the Dattebayo API."
      />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Collections">
        {DATTEBAYO_COLLECTIONS.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={c === collection}
            onClick={() => selectCollection(c)}
            className={cn(
              'rounded-full border px-3 py-1 text-sm transition-colors',
              c === collection
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:border-ring/50 hover:text-foreground',
            )}
          >
            {COLLECTION_LABEL[c]}
          </button>
        ))}
      </div>

      <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={`Search ${COLLECTION_LABEL[collection].toLowerCase()} by name`}
            className="pl-8"
            aria-label="Search by name"
          />
        </div>
        <Button type="submit" variant="outline">
          Search
        </Button>
        {name ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setName('')
              setSearchInput('')
              setPage(1)
            }}
          >
            Clear
          </Button>
        ) : null}
      </form>

      {isError ? (
        <ExplorerError onRetry={() => refetch()} />
      ) : isLoading ? (
        <CardGrid>
          {SKELETON_KEYS.map((k) => (
            <Skeleton key={k} className="h-44 rounded-md" />
          ))}
        </CardGrid>
      ) : items.length === 0 ? (
        <ExplorerEmpty collection={collection} name={name} />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {total.toLocaleString()} {COLLECTION_LABEL[collection].toLowerCase()}
            {name ? ` matching “${name}”` : ''}
          </p>
          <CardGrid>
            {items.map((item) => (
              <ItemCard key={item.id} item={item} onOpen={() => setSelected(item)} />
            ))}
          </CardGrid>
          <Pagination
            page={data?.currentPage ?? page}
            totalPages={totalPages}
            disabled={isFetching}
            onPrev={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
          />
        </>
      )}

      <NarutoDetail item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

function CardGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{children}</div>
}

function ItemCard({ item, onOpen }: { item: DattebayoItem; onOpen: () => void }) {
  const image = item.images?.[0]
  const detailCount = item.characters?.length
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex flex-col overflow-hidden rounded-md border border-border bg-card text-left transition-colors hover:border-ring/50"
    >
      <div className="flex h-32 items-center justify-center overflow-hidden bg-muted">
        {image ? (
          <img
            src={image}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <span className="font-heading text-3xl font-semibold text-muted-foreground">
            {item.name.charAt(0)}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-0.5 p-3">
        <span className="truncate font-heading text-sm font-semibold">{item.name}</span>
        {typeof detailCount === 'number' ? (
          <span className="text-xs text-muted-foreground">{detailCount} characters</span>
        ) : (
          <span className="text-xs text-muted-foreground tabular-nums">ID {item.id}</span>
        )}
      </div>
    </button>
  )
}

function Pagination({
  page,
  totalPages,
  disabled,
  onPrev,
  onNext,
}: {
  page: number
  totalPages: number
  disabled: boolean
  onPrev: () => void
  onNext: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-muted-foreground tabular-nums">
        Page {page} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onPrev} disabled={disabled || page <= 1}>
          <ChevronLeft className="size-4" /> Previous
        </Button>
        <Button variant="outline" size="sm" onClick={onNext} disabled={disabled || page >= totalPages}>
          Next <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}

function ExplorerEmpty({ collection, name }: { collection: DattebayoCollection; name: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border bg-card/40 px-6 py-14 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Frown className="size-5" aria-hidden />
      </span>
      <div className="space-y-1">
        <p className="font-heading text-sm font-semibold">No {COLLECTION_LABEL[collection].toLowerCase()} found</p>
        <p className="mx-auto max-w-sm text-sm text-muted-foreground">
          {name ? `Nothing matched “${name}”. Try a different name.` : 'This collection returned no items.'}
        </p>
      </div>
    </div>
  )
}

function ExplorerError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-border bg-card px-6 py-12 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-[color-mix(in_oklch,var(--destructive),transparent_85%)] text-destructive">
        <TriangleAlert className="size-5" aria-hidden />
      </span>
      <p className="text-sm text-muted-foreground">
        Couldn’t reach the Dattebayo API. It may be waking up — try again in a moment.
      </p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
