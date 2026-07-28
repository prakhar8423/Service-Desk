import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { BookOpen, Eye, Search, ThumbsUp } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/page-shell'
import { Input } from '@/components/ui/input'
import { useArticles } from '@/data'
import { cn } from '@/lib/utils'

const ALL = 'All'

export default function KnowledgeBase() {
  const articles = useArticles()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>(ALL)

  const categories = useMemo(
    () => [ALL, ...Array.from(new Set(articles.map((a) => a.category))).sort()],
    [articles],
  )

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return articles.filter((a) => {
      if (category !== ALL && a.category !== category) return false
      if (q) {
        const haystack = `${a.title} ${a.body} ${a.tags.join(' ')}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [articles, search, category])

  return (
    <div className="space-y-5">
      <PageHeader title="Knowledge base" description="Search help articles and fixes for common issues." />

      <div className="relative max-w-lg">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search articles…" className="pl-8" aria-label="Search articles" />
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={cn(
              'rounded-full border px-3 py-1 text-sm transition-colors',
              category === c
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:border-ring/50 hover:text-foreground',
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No articles match"
          description="Try a different search term or category."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((a) => (
            <Link
              key={a.id}
              to={`/kb/${a.id}`}
              className="flex flex-col gap-2 rounded-md border border-border bg-card p-4 transition-colors hover:border-ring/50"
            >
              <span className="text-xs font-medium text-primary">{a.category}</span>
              <h2 className="font-heading text-sm font-semibold">{a.title}</h2>
              <div className="mt-auto flex items-center gap-4 pt-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Eye className="size-3" /> {a.views}</span>
                <span className="inline-flex items-center gap-1"><ThumbsUp className="size-3" /> {a.helpful}</span>
                <span className="ml-auto">Updated {formatDistanceToNow(new Date(a.updatedAt), { addSuffix: true })}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
