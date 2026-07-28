// Consistent, color-coded chips for priority / status / stage / SLA, used everywhere.
import { cn } from '@/lib/utils'
import {
  ASSET_STATUS_LABEL,
  ASSET_STATUS_TONE,
  INCIDENT_STATUS_LABEL,
  INCIDENT_STATUS_TONE,
  PRIORITY_LABEL,
  PRIORITY_TONE,
  REQUEST_STAGE_LABEL,
  REQUEST_STAGE_TONE,
  TONE_CHIP,
  TONE_DOT,
  type Tone,
} from '@/lib/labels'
import { SLA_LABEL, SLA_TONE, slaRemainingText, slaState } from '@/lib/sla'
import type {
  AssetStatus,
  IncidentStatus,
  Priority,
  RequestStage,
} from '@/lib/types'

const CHIP_BASE =
  'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium leading-none'

export function Chip({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return <span className={cn(CHIP_BASE, TONE_CHIP[tone], className)}>{children}</span>
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const tone = PRIORITY_TONE[priority]
  return (
    <Chip tone={tone}>
      <span className={cn('size-1.5 rounded-full', TONE_DOT[tone])} aria-hidden />
      {PRIORITY_LABEL[priority]}
    </Chip>
  )
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  return <Chip tone={INCIDENT_STATUS_TONE[status]}>{INCIDENT_STATUS_LABEL[status]}</Chip>
}

export function StageBadge({ stage }: { stage: RequestStage }) {
  return <Chip tone={REQUEST_STAGE_TONE[stage]}>{REQUEST_STAGE_LABEL[stage]}</Chip>
}

export function AssetStatusBadge({ status }: { status: AssetStatus }) {
  return <Chip tone={ASSET_STATUS_TONE[status]}>{ASSET_STATUS_LABEL[status]}</Chip>
}

export function SlaChip({ dueAt, isClosed }: { dueAt: string; isClosed: boolean }) {
  const state = slaState(dueAt, isClosed)
  const tone = SLA_TONE[state]
  const text = slaRemainingText(dueAt, isClosed)
  return (
    <Chip tone={tone} className="tabular-nums">
      <span className="sr-only">{SLA_LABEL[state]}: </span>
      {text}
    </Chip>
  )
}
