import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import type { Agent } from '@/lib/types'

const SIZE = {
  sm: 'size-6 text-[0.65rem]',
  md: 'size-8 text-xs',
  lg: 'size-10 text-sm',
} as const

export function AgentAvatar({
  agent,
  size = 'sm',
  className,
}: {
  agent: Agent | undefined
  size?: keyof typeof SIZE
  className?: string
}) {
  if (!agent) {
    return (
      <Avatar className={cn(SIZE[size], className)}>
        <AvatarFallback className="bg-muted text-muted-foreground">–</AvatarFallback>
      </Avatar>
    )
  }
  return (
    <Avatar className={cn(SIZE[size], className)}>
      <AvatarFallback className="bg-[color-mix(in_oklch,var(--chart-1),transparent_78%)] font-medium text-[var(--chart-1)]">
        {agent.avatarInitials}
      </AvatarFallback>
    </Avatar>
  )
}

export function AssigneeCell({ agent }: { agent: Agent | undefined }) {
  if (!agent) return <span className="text-muted-foreground">Unassigned</span>
  return (
    <span className="inline-flex items-center gap-2">
      <AgentAvatar agent={agent} size="sm" />
      <span className="truncate">{agent.name}</span>
    </span>
  )
}
