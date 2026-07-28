import { cn } from '@/lib/utils'
import type { Tone } from '@/lib/labels'
import { TONE_DOT } from '@/lib/labels'

export function StatTile({
  label,
  value,
  hint,
  tone = 'cobalt',
  onClick,
}: {
  label: string
  value: number | string
  hint?: string
  tone?: Tone
  onClick?: () => void
}) {
  const Comp = onClick ? 'button' : 'div'
  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'flex flex-col gap-2 rounded-md border border-border bg-card p-4 text-left transition-colors',
        onClick && 'hover:border-ring/50 hover:bg-card/70',
      )}
    >
      <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className={cn('size-1.5 rounded-full', TONE_DOT[tone])} aria-hidden />
        {label}
      </span>
      <span className="font-heading text-3xl font-semibold tabular-nums leading-none">{value}</span>
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
    </Comp>
  )
}
