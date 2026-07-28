// Human-readable labels and consistent color tokens for statuses/priorities/stages.
// Color classes use theme tokens only (never raw literals). "Tone" maps a domain
// value to a small set of semantic surface/text pairs used by the Badge/StatusDot.

import type {
  AssetStatus,
  AssetType,
  Category,
  IncidentStatus,
  Priority,
  RequestStage,
} from './types'

export type Tone = 'cobalt' | 'amber' | 'green' | 'red' | 'violet' | 'muted'

// Soft filled chip classes per tone (AA text on the tinted fill).
export const TONE_CHIP: Record<Tone, string> = {
  cobalt:
    'bg-[color-mix(in_oklch,var(--chart-1),transparent_82%)] text-[var(--chart-1)] border-[color-mix(in_oklch,var(--chart-1),transparent_60%)]',
  amber:
    'bg-[color-mix(in_oklch,var(--chart-3),transparent_82%)] text-[var(--chart-3)] border-[color-mix(in_oklch,var(--chart-3),transparent_60%)]',
  green:
    'bg-[color-mix(in_oklch,var(--chart-5),transparent_82%)] text-[var(--chart-5)] border-[color-mix(in_oklch,var(--chart-5),transparent_60%)]',
  red: 'bg-[color-mix(in_oklch,var(--destructive),transparent_82%)] text-[var(--destructive)] border-[color-mix(in_oklch,var(--destructive),transparent_58%)]',
  violet:
    'bg-[color-mix(in_oklch,var(--chart-4),transparent_82%)] text-[var(--chart-4)] border-[color-mix(in_oklch,var(--chart-4),transparent_60%)]',
  muted: 'bg-muted text-muted-foreground border-border',
}

export const TONE_DOT: Record<Tone, string> = {
  cobalt: 'bg-[var(--chart-1)]',
  amber: 'bg-[var(--chart-3)]',
  green: 'bg-[var(--chart-5)]',
  red: 'bg-[var(--destructive)]',
  violet: 'bg-[var(--chart-4)]',
  muted: 'bg-muted-foreground',
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export const PRIORITY_TONE: Record<Priority, Tone> = {
  critical: 'red',
  high: 'amber',
  medium: 'cobalt',
  low: 'muted',
}

export const PRIORITY_RANK: Record<Priority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

export const INCIDENT_STATUS_LABEL: Record<IncidentStatus, string> = {
  new: 'New',
  open: 'Open',
  in_progress: 'In progress',
  pending: 'Pending',
  resolved: 'Resolved',
  closed: 'Closed',
}

export const INCIDENT_STATUS_TONE: Record<IncidentStatus, Tone> = {
  new: 'cobalt',
  open: 'cobalt',
  in_progress: 'amber',
  pending: 'violet',
  resolved: 'green',
  closed: 'green',
}

export const CATEGORY_LABEL: Record<Category, string> = {
  network: 'Network',
  hardware: 'Hardware',
  software: 'Software',
  access: 'Access',
  email: 'Email',
  other: 'Other',
}

export const REQUEST_STAGE_LABEL: Record<RequestStage, string> = {
  submitted: 'Submitted',
  pending_approval: 'Pending approval',
  approved: 'Approved',
  rejected: 'Rejected',
  fulfilled: 'Fulfilled',
}

export const REQUEST_STAGE_TONE: Record<RequestStage, Tone> = {
  submitted: 'amber',
  pending_approval: 'amber',
  approved: 'green',
  rejected: 'red',
  fulfilled: 'green',
}

export const ASSET_STATUS_LABEL: Record<AssetStatus, string> = {
  in_use: 'In use',
  in_stock: 'In stock',
  in_repair: 'In repair',
  retired: 'Retired',
}

export const ASSET_STATUS_TONE: Record<AssetStatus, Tone> = {
  in_use: 'green',
  in_stock: 'cobalt',
  in_repair: 'amber',
  retired: 'muted',
}

export const ASSET_TYPE_LABEL: Record<AssetType, string> = {
  laptop: 'Laptop',
  monitor: 'Monitor',
  server: 'Server',
  license: 'License',
  phone: 'Phone',
  peripheral: 'Peripheral',
}
