// Lightweight renderer for the seed's markdown-ish article bodies:
// `## Heading`, numbered steps, `- bullets`, `inline code`, and paragraphs.
import { Fragment } from 'react'

function renderInline(text: string) {
  const parts = text.split(/(`[^`]+`)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.85em]">
          {part.slice(1, -1)}
        </code>
      )
    }
    return <Fragment key={idx}>{part}</Fragment>
  })
}

export function ArticleBody({ body }: { body: string }) {
  const lines = body.split('\n')
  const blocks: React.ReactNode[] = []
  let list: string[] = []
  let listType: 'ol' | 'ul' | null = null

  function flush() {
    if (list.length === 0) return
    const items = list.map((item, idx) => <li key={idx}>{renderInline(item)}</li>)
    blocks.push(
      listType === 'ol' ? (
        <ol key={blocks.length} className="ml-5 list-decimal space-y-1.5 text-sm leading-relaxed text-muted-foreground">
          {items}
        </ol>
      ) : (
        <ul key={blocks.length} className="ml-5 list-disc space-y-1.5 text-sm leading-relaxed text-muted-foreground">
          {items}
        </ul>
      ),
    )
    list = []
    listType = null
  }

  for (const raw of lines) {
    const line = raw.trimEnd()
    if (!line.trim()) {
      flush()
      continue
    }
    if (line.startsWith('## ')) {
      flush()
      blocks.push(
        <h2 key={blocks.length} className="font-heading text-base font-semibold text-foreground">
          {line.slice(3)}
        </h2>,
      )
      continue
    }
    const ordered = line.match(/^\d+\.\s+(.*)$/)
    if (ordered) {
      if (listType !== 'ol') flush()
      listType = 'ol'
      list.push(ordered[1])
      continue
    }
    if (line.startsWith('- ')) {
      if (listType !== 'ul') flush()
      listType = 'ul'
      list.push(line.slice(2))
      continue
    }
    flush()
    blocks.push(
      <p key={blocks.length} className="text-sm leading-relaxed text-muted-foreground">
        {renderInline(line)}
      </p>,
    )
  }
  flush()

  return <div className="space-y-3">{blocks}</div>
}
