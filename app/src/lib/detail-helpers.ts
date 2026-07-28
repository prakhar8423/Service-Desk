// Convenience re-exports for the incident detail view plus timeline icon tinting.
import type { TimelineType } from './types'

export { CATEGORY_LABEL, INCIDENT_STATUS_LABEL, PRIORITY_LABEL } from './labels'

export const TIMELINE_ICON_TONE: Record<TimelineType, string> = {
  comment: 'text-muted-foreground',
  worklog: 'text-[var(--chart-3)]',
  status_change: 'text-[var(--chart-1)]',
  assignment: 'text-[var(--chart-1)]',
  priority_change: 'text-[var(--chart-3)]',
  created: 'text-muted-foreground',
  resolved: 'text-[var(--chart-5)]',
}
