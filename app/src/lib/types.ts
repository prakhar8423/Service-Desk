// Domain types for the Service Desk ITSM console.

export const PRIORITIES = ['critical', 'high', 'medium', 'low'] as const
export type Priority = (typeof PRIORITIES)[number]

export const INCIDENT_STATUSES = [
  'new',
  'open',
  'in_progress',
  'pending',
  'resolved',
  'closed',
] as const
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number]

export const CATEGORIES = [
  'network',
  'hardware',
  'software',
  'access',
  'email',
  'other',
] as const
export type Category = (typeof CATEGORIES)[number]

export const AGENT_ROLES = ['agent', 'lead'] as const
export type AgentRole = (typeof AGENT_ROLES)[number]

export type Agent = {
  id: string
  name: string
  email: string
  avatarInitials: string
  role: AgentRole
  team: string
}

export const TIMELINE_TYPES = [
  'comment',
  'status_change',
  'assignment',
  'priority_change',
  'worklog',
  'created',
  'resolved',
] as const
export type TimelineType = (typeof TIMELINE_TYPES)[number]

export type TimelineEntry = {
  id: string
  type: TimelineType
  authorId: string
  body: string
  meta?: { from?: string; to?: string }
  createdAt: string
}

export type Incident = {
  id: string
  subject: string
  description: string
  priority: Priority
  status: IncidentStatus
  requesterName: string
  requesterEmail: string
  assigneeId: string | null
  category: Category
  relatedAssetId: string | null
  createdAt: string
  updatedAt: string
  slaDueAt: string
  resolutionNote: string | null
  timeline: TimelineEntry[]
  linkedArticleIds: string[]
}

export const CATALOG_CATEGORIES = [
  'hardware',
  'access',
  'software',
  'onboarding',
  'other',
] as const
export type CatalogCategory = (typeof CATALOG_CATEGORIES)[number]

export const FIELD_TYPES = ['text', 'select', 'date', 'textarea'] as const
export type FieldType = (typeof FIELD_TYPES)[number]

export type FormField = {
  key: string
  label: string
  type: FieldType
  required: boolean
  options?: string[]
}

export type CatalogItem = {
  id: string
  title: string
  description: string
  category: CatalogCategory
  icon: string
  slaHours: number
  fields: FormField[]
}

export const REQUEST_STAGES = [
  'submitted',
  'pending_approval',
  'approved',
  'rejected',
  'fulfilled',
] as const
export type RequestStage = (typeof REQUEST_STAGES)[number]

export type ServiceRequest = {
  id: string
  catalogItemId: string
  requesterName: string
  values: Record<string, string>
  stage: RequestStage
  approverId: string | null
  rejectionReason: string | null
  createdAt: string
  slaDueAt: string
}

export const ASSET_TYPES = [
  'laptop',
  'monitor',
  'server',
  'license',
  'phone',
  'peripheral',
] as const
export type AssetType = (typeof ASSET_TYPES)[number]

export const ASSET_STATUSES = ['in_use', 'in_stock', 'in_repair', 'retired'] as const
export type AssetStatus = (typeof ASSET_STATUSES)[number]

export type Asset = {
  id: string
  type: AssetType
  name: string
  tag: string
  ownerId: string | null
  status: AssetStatus
  location: string
  purchaseDate: string
  warrantyEnd: string
  specs: Record<string, string>
}

export type Article = {
  id: string
  title: string
  body: string
  category: string
  tags: string[]
  authorId: string
  updatedAt: string
  views: number
  helpful: number
  notHelpful: number
}

export type ServiceDeskData = {
  agents: Agent[]
  incidents: Incident[]
  catalogItems: CatalogItem[]
  requests: ServiceRequest[]
  assets: Asset[]
  articles: Article[]
}
