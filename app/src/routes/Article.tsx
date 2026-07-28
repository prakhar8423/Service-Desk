import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import { ArrowLeft, Eye, ThumbsDown, ThumbsUp } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/page-shell'
import { ArticleBody } from '@/components/article-body'
import { AgentAvatar } from '@/components/agent-avatar'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useAgentMap, useArticle, useDataActions } from '@/data'

export default function Article() {
  const { id } = useParams()
  const article = useArticle(id)
  const agentMap = useAgentMap()
  const { voteArticle } = useDataActions()
  const navigate = useNavigate()
  const [voted, setVoted] = useState(false)

  if (!article) {
    return (
      <EmptyState
        icon={ArrowLeft}
        title="Article not found"
        description="This article may have been removed or the link is incorrect."
        action={{ label: 'Back to knowledge base', onClick: () => navigate('/kb') }}
      />
    )
  }

  function vote(helpful: boolean) {
    if (voted) return
    voteArticle(article!.id, helpful)
    setVoted(true)
    toast.success('Thanks for your feedback')
  }

  const author = agentMap[article.authorId]

  return (
    <article className="mx-auto max-w-2xl space-y-5">
      <Link to="/kb" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Knowledge base
      </Link>

      <header className="space-y-3">
        <span className="text-xs font-medium text-primary">{article.category}</span>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-balance">{article.title}</h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <AgentAvatar agent={author} size="sm" /> {author?.name ?? 'Unknown'}
          </span>
          <span>Updated {format(new Date(article.updatedAt), 'MMM d, yyyy')}</span>
          <span className="inline-flex items-center gap-1"><Eye className="size-3.5" /> {article.views} views</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {article.tags.map((t) => (
            <span key={t} className="rounded-sm bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {t}
            </span>
          ))}
        </div>
      </header>

      <Separator />

      <ArticleBody body={article.body} />

      <Separator />

      <footer className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted-foreground">Was this helpful?</span>
        <Button variant="outline" size="sm" onClick={() => vote(true)} disabled={voted}>
          <ThumbsUp className="size-4" /> Yes ({article.helpful})
        </Button>
        <Button variant="outline" size="sm" onClick={() => vote(false)} disabled={voted}>
          <ThumbsDown className="size-4" /> No ({article.notHelpful})
        </Button>
      </footer>
    </article>
  )
}
