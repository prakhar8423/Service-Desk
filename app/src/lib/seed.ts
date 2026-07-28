// Realistic seed data for the Service Desk demo. Dates are computed relative to
// "now" at load time so SLA clocks always look alive (some healthy, some at-risk,
// some breached). This is the single source of truth restored by "reset demo data".

import type {
  Agent,
  Article,
  Asset,
  CatalogItem,
  Incident,
  Priority,
  ServiceDeskData,
  ServiceRequest,
  TimelineEntry,
} from './types'

const HOUR = 3600_000
const DAY = 24 * HOUR

function iso(msFromNow: number): string {
  return new Date(Date.now() + msFromNow).toISOString()
}

export const AGENTS: Agent[] = [
  { id: 'ag-1', name: 'Maya Chen', email: 'maya.chen@acme.io', avatarInitials: 'MC', role: 'lead', team: 'Service Desk' },
  { id: 'ag-2', name: 'Diego Alvarez', email: 'diego.alvarez@acme.io', avatarInitials: 'DA', role: 'agent', team: 'Service Desk' },
  { id: 'ag-3', name: 'Priya Nair', email: 'priya.nair@acme.io', avatarInitials: 'PN', role: 'agent', team: 'Endpoint' },
  { id: 'ag-4', name: 'Sam Okafor', email: 'sam.okafor@acme.io', avatarInitials: 'SO', role: 'agent', team: 'Network' },
  { id: 'ag-5', name: 'Lena Vogt', email: 'lena.vogt@acme.io', avatarInitials: 'LV', role: 'agent', team: 'Identity' },
  { id: 'ag-6', name: 'Tomás Rivas', email: 'tomas.rivas@acme.io', avatarInitials: 'TR', role: 'agent', team: 'Endpoint' },
]

// The signed-in demo agent (used for "My queue" and assignment defaults).
export const CURRENT_AGENT_ID = 'ag-1'

type IncidentSeed = {
  id: string
  subject: string
  description: string
  priority: Priority
  status: Incident['status']
  requesterName: string
  requesterEmail: string
  assigneeId: string | null
  category: Incident['category']
  relatedAssetId: string | null
  createdDaysAgo: number
  slaHoursFromNow: number // negative = breached
  resolutionNote?: string
  linkedArticleIds?: string[]
}

const INCIDENT_SEEDS: IncidentSeed[] = [
  { id: 'INC-1042', subject: 'VPN drops every few minutes', description: 'User on the road cannot keep a stable VPN session; disconnects roughly every 3-4 minutes making remote work impossible.', priority: 'high', status: 'in_progress', requesterName: 'Grace Lin', requesterEmail: 'grace.lin@acme.io', assigneeId: 'ag-1', category: 'network', relatedAssetId: 'AST-204', createdDaysAgo: 0, slaHoursFromNow: 1.2, linkedArticleIds: ['KB-3'] },
  { id: 'INC-1041', subject: 'Laptop will not power on', description: 'No lights, no fan when pressing power. Battery may be dead or board failure.', priority: 'critical', status: 'open', requesterName: 'Owen Blake', requesterEmail: 'owen.blake@acme.io', assigneeId: 'ag-3', category: 'hardware', relatedAssetId: 'AST-211', createdDaysAgo: 0, slaHoursFromNow: -0.5 },
  { id: 'INC-1040', subject: 'Cannot access Salesforce', description: 'SSO throws an error after the last password reset. User is fully blocked from CRM.', priority: 'high', status: 'new', requesterName: 'Nadia Rahman', requesterEmail: 'nadia.rahman@acme.io', assigneeId: null, category: 'access', relatedAssetId: null, createdDaysAgo: 0, slaHoursFromNow: 3.5 },
  { id: 'INC-1039', subject: 'Outlook stuck on "loading profile"', description: 'Outlook hangs on the loading profile splash for several minutes then crashes.', priority: 'medium', status: 'open', requesterName: 'Carlos Mendez', requesterEmail: 'carlos.mendez@acme.io', assigneeId: 'ag-1', category: 'email', relatedAssetId: null, createdDaysAgo: 1, slaHoursFromNow: 5, linkedArticleIds: ['KB-1'] },
  { id: 'INC-1038', subject: 'Second monitor not detected', description: 'External monitor via USB-C dock shows no signal after Windows update.', priority: 'low', status: 'pending', requesterName: 'Ivy Park', requesterEmail: 'ivy.park@acme.io', assigneeId: 'ag-6', category: 'hardware', relatedAssetId: 'AST-231', createdDaysAgo: 2, slaHoursFromNow: 20 },
  { id: 'INC-1037', subject: 'Shared drive permissions missing', description: 'User removed from Finance shared folder after a role change and needs access restored.', priority: 'medium', status: 'in_progress', requesterName: 'Hugo Weiss', requesterEmail: 'hugo.weiss@acme.io', assigneeId: 'ag-5', category: 'access', relatedAssetId: null, createdDaysAgo: 2, slaHoursFromNow: 1.8 },
  { id: 'INC-1036', subject: 'Wi-Fi slow in east wing', description: 'Multiple users report sub-1Mbps speeds in the east wing conference rooms.', priority: 'high', status: 'open', requesterName: 'Bianca Toro', requesterEmail: 'bianca.toro@acme.io', assigneeId: 'ag-4', category: 'network', relatedAssetId: null, createdDaysAgo: 3, slaHoursFromNow: -3 },
  { id: 'INC-1035', subject: 'Printer offline on 3rd floor', description: 'HP LaserJet reports offline; power-cycle did not help.', priority: 'low', status: 'resolved', requesterName: 'Dan Foster', requesterEmail: 'dan.foster@acme.io', assigneeId: 'ag-6', category: 'hardware', relatedAssetId: null, createdDaysAgo: 4, slaHoursFromNow: 0, resolutionNote: 'Reinstalled print spooler and re-added the network printer. Confirmed test page.' },
  { id: 'INC-1034', subject: 'MFA device lost', description: 'User lost their phone and cannot complete MFA to sign in.', priority: 'critical', status: 'resolved', requesterName: 'Elena Sokolova', requesterEmail: 'elena.sokolova@acme.io', assigneeId: 'ag-5', category: 'access', relatedAssetId: null, createdDaysAgo: 4, slaHoursFromNow: 0, resolutionNote: 'Reset MFA enrollment after identity verification; user re-enrolled with a new device.', linkedArticleIds: ['KB-2'] },
  { id: 'INC-1033', subject: 'Slack notifications not arriving', description: 'Desktop Slack shows no notifications despite settings enabled.', priority: 'low', status: 'closed', requesterName: 'Marco Bianchi', requesterEmail: 'marco.bianchi@acme.io', assigneeId: 'ag-2', category: 'software', relatedAssetId: null, createdDaysAgo: 6, slaHoursFromNow: 0, resolutionNote: 'OS notification permission was disabled for Slack; re-enabled.' },
  { id: 'INC-1032', subject: 'Blue screen on startup', description: 'Recurring BSOD referencing a storage driver on boot.', priority: 'high', status: 'in_progress', requesterName: 'Tara Singh', requesterEmail: 'tara.singh@acme.io', assigneeId: 'ag-3', category: 'hardware', relatedAssetId: 'AST-218', createdDaysAgo: 5, slaHoursFromNow: 6 },
  { id: 'INC-1031', subject: 'Email flagged as spam externally', description: 'Outbound mail to a partner domain lands in spam; possible DMARC issue.', priority: 'medium', status: 'open', requesterName: 'Felix Braun', requesterEmail: 'felix.braun@acme.io', assigneeId: 'ag-2', category: 'email', relatedAssetId: null, createdDaysAgo: 7, slaHoursFromNow: 12 },
  { id: 'INC-1030', subject: 'New hire missing accounts', description: 'Day-one employee has no email or laptop provisioned.', priority: 'high', status: 'pending', requesterName: 'Rosa Kim', requesterEmail: 'rosa.kim@acme.io', assigneeId: 'ag-1', category: 'access', relatedAssetId: null, createdDaysAgo: 8, slaHoursFromNow: 4 },
  { id: 'INC-1029', subject: 'Zoom audio cutting out', description: 'Audio drops during calls on the docked setup.', priority: 'low', status: 'resolved', requesterName: 'Amir Haddad', requesterEmail: 'amir.haddad@acme.io', assigneeId: 'ag-6', category: 'software', relatedAssetId: null, createdDaysAgo: 9, slaHoursFromNow: 0, resolutionNote: 'Updated audio driver and switched default device to the dock.' },
  { id: 'INC-1028', subject: 'Database server high latency', description: 'Reporting DB responding slowly during peak hours, impacting dashboards.', priority: 'critical', status: 'in_progress', requesterName: 'Wendy Zhao', requesterEmail: 'wendy.zhao@acme.io', assigneeId: 'ag-4', category: 'network', relatedAssetId: 'AST-301', createdDaysAgo: 1, slaHoursFromNow: 0.6 },
  { id: 'INC-1027', subject: 'Adobe license expired', description: 'Creative Cloud reports the license has expired and apps are locked.', priority: 'medium', status: 'new', requesterName: 'Julia Neumann', requesterEmail: 'julia.neumann@acme.io', assigneeId: null, category: 'software', relatedAssetId: 'AST-410', createdDaysAgo: 0, slaHoursFromNow: 9 },
  { id: 'INC-1026', subject: 'Keyboard keys sticking', description: 'Several keys on the laptop keyboard require hard presses.', priority: 'low', status: 'open', requesterName: 'Peter Novak', requesterEmail: 'peter.novak@acme.io', assigneeId: null, category: 'hardware', relatedAssetId: 'AST-225', createdDaysAgo: 2, slaHoursFromNow: 28 },
  { id: 'INC-1025', subject: 'Cannot connect to guest Wi-Fi', description: 'Visitor cannot authenticate to the guest network in the lobby.', priority: 'low', status: 'closed', requesterName: 'Sofia Costa', requesterEmail: 'sofia.costa@acme.io', assigneeId: 'ag-4', category: 'network', relatedAssetId: null, createdDaysAgo: 11, slaHoursFromNow: 0, resolutionNote: 'Captive portal cache cleared; guest voucher reissued.' },
  { id: 'INC-1024', subject: 'Two-factor prompts loop', description: 'Approving MFA push still loops back to the prompt.', priority: 'high', status: 'open', requesterName: 'Leo Marsh', requesterEmail: 'leo.marsh@acme.io', assigneeId: 'ag-5', category: 'access', relatedAssetId: null, createdDaysAgo: 3, slaHoursFromNow: -1.4 },
  { id: 'INC-1023', subject: 'Teams screen share black', description: 'Screen sharing shows a black window to other participants.', priority: 'medium', status: 'in_progress', requesterName: 'Nina Petrov', requesterEmail: 'nina.petrov@acme.io', assigneeId: 'ag-2', category: 'software', relatedAssetId: null, createdDaysAgo: 4, slaHoursFromNow: 7 },
  { id: 'INC-1022', subject: 'Docking station not charging', description: 'Laptop does not charge when docked; works with direct charger.', priority: 'medium', status: 'pending', requesterName: 'Omar Yusuf', requesterEmail: 'omar.yusuf@acme.io', assigneeId: 'ag-3', category: 'hardware', relatedAssetId: 'AST-240', createdDaysAgo: 5, slaHoursFromNow: 16 },
  { id: 'INC-1021', subject: 'Mailbox over quota', description: 'User cannot send or receive; mailbox at 100% quota.', priority: 'medium', status: 'resolved', requesterName: 'Hannah Weber', requesterEmail: 'hannah.weber@acme.io', assigneeId: 'ag-1', category: 'email', relatedAssetId: null, createdDaysAgo: 12, slaHoursFromNow: 0, resolutionNote: 'Archived old items and increased quota by 5GB.' },
  { id: 'INC-1020', subject: 'Software install request blocked', description: 'Endpoint policy blocks installing an approved developer tool.', priority: 'low', status: 'new', requesterName: 'Victor Ross', requesterEmail: 'victor.ross@acme.io', assigneeId: null, category: 'software', relatedAssetId: null, createdDaysAgo: 1, slaHoursFromNow: 30 },
  { id: 'INC-1019', subject: 'Server disk almost full', description: 'File server volume at 96% capacity; risk of outage.', priority: 'high', status: 'open', requesterName: 'Monitoring Alert', requesterEmail: 'noc@acme.io', assigneeId: 'ag-4', category: 'network', relatedAssetId: 'AST-305', createdDaysAgo: 0, slaHoursFromNow: 2.4 },
]

function buildTimeline(seed: IncidentSeed, createdAt: string): TimelineEntry[] {
  const entries: TimelineEntry[] = [
    { id: `${seed.id}-t0`, type: 'created', authorId: seed.assigneeId ?? 'ag-1', body: 'Incident created.', createdAt },
  ]
  if (seed.assigneeId) {
    entries.push({
      id: `${seed.id}-t1`,
      type: 'assignment',
      authorId: 'ag-1',
      body: 'Assigned incident.',
      meta: { to: seed.assigneeId },
      createdAt: iso(-(seed.createdDaysAgo * DAY) + 30 * 60000),
    })
  }
  if (seed.status === 'in_progress' || seed.status === 'pending') {
    entries.push({
      id: `${seed.id}-t2`,
      type: 'worklog',
      authorId: seed.assigneeId ?? 'ag-1',
      body: 'Investigating the issue and gathering diagnostics.',
      createdAt: iso(-(seed.createdDaysAgo * DAY) + 2 * HOUR),
    })
  }
  if (seed.resolutionNote) {
    entries.push({
      id: `${seed.id}-t3`,
      type: 'resolved',
      authorId: seed.assigneeId ?? 'ag-1',
      body: seed.resolutionNote,
      createdAt: iso(-(Math.max(seed.createdDaysAgo - 1, 0) * DAY)),
    })
  }
  return entries
}

function buildIncidents(): Incident[] {
  return INCIDENT_SEEDS.map((seed) => {
    const createdAt = iso(-seed.createdDaysAgo * DAY)
    const isDone = seed.status === 'resolved' || seed.status === 'closed'
    return {
      id: seed.id,
      subject: seed.subject,
      description: seed.description,
      priority: seed.priority,
      status: seed.status,
      requesterName: seed.requesterName,
      requesterEmail: seed.requesterEmail,
      assigneeId: seed.assigneeId,
      category: seed.category,
      relatedAssetId: seed.relatedAssetId,
      createdAt,
      updatedAt: iso(-(Math.max(seed.createdDaysAgo - (isDone ? 1 : 0), 0) * DAY) + HOUR),
      slaDueAt: iso(seed.slaHoursFromNow * HOUR),
      resolutionNote: seed.resolutionNote ?? null,
      timeline: buildTimeline(seed, createdAt),
      linkedArticleIds: seed.linkedArticleIds ?? [],
    }
  })
}

export const CATALOG_ITEMS: CatalogItem[] = [
  { id: 'CAT-1', title: 'New laptop', description: 'Request a standard-issue or upgraded work laptop.', category: 'hardware', icon: 'Laptop', slaHours: 72, fields: [
    { key: 'model', label: 'Preferred model', type: 'select', required: true, options: ['MacBook Pro 14"', 'MacBook Air 13"', 'Dell Latitude 7440', 'Lenovo ThinkPad X1'] },
    { key: 'reason', label: 'Reason for request', type: 'textarea', required: true },
  ] },
  { id: 'CAT-2', title: 'Monitor', description: 'Request an additional or replacement monitor.', category: 'hardware', icon: 'Monitor', slaHours: 72, fields: [
    { key: 'size', label: 'Screen size', type: 'select', required: true, options: ['24"', '27"', '34" ultrawide'] },
    { key: 'notes', label: 'Notes', type: 'textarea', required: false },
  ] },
  { id: 'CAT-3', title: 'Software license', description: 'Request a license for approved software.', category: 'software', icon: 'Package', slaHours: 48, fields: [
    { key: 'software', label: 'Software', type: 'text', required: true },
    { key: 'justification', label: 'Business justification', type: 'textarea', required: true },
  ] },
  { id: 'CAT-4', title: 'Application access', description: 'Request access to an internal application or system.', category: 'access', icon: 'KeyRound', slaHours: 24, fields: [
    { key: 'system', label: 'System', type: 'select', required: true, options: ['Salesforce', 'Workday', 'Jira', 'Finance shared drive', 'AWS console'] },
    { key: 'level', label: 'Access level', type: 'select', required: true, options: ['Read only', 'Standard', 'Admin'] },
  ] },
  { id: 'CAT-5', title: 'Password reset', description: 'Reset a forgotten or expired account password.', category: 'access', icon: 'LockKeyhole', slaHours: 4, fields: [
    { key: 'account', label: 'Account / system', type: 'text', required: true },
  ] },
  { id: 'CAT-6', title: 'New hire onboarding', description: 'Provision accounts, hardware and access for a new employee.', category: 'onboarding', icon: 'UserPlus', slaHours: 120, fields: [
    { key: 'employeeName', label: 'Employee name', type: 'text', required: true },
    { key: 'startDate', label: 'Start date', type: 'date', required: true },
    { key: 'department', label: 'Department', type: 'text', required: true },
  ] },
  { id: 'CAT-7', title: 'Mobile phone', description: 'Request a company mobile phone or plan.', category: 'hardware', icon: 'Smartphone', slaHours: 96, fields: [
    { key: 'device', label: 'Device', type: 'select', required: true, options: ['iPhone 15', 'Samsung Galaxy S24'] },
    { key: 'reason', label: 'Reason', type: 'textarea', required: true },
  ] },
  { id: 'CAT-8', title: 'VPN access', description: 'Request remote VPN access for off-site work.', category: 'access', icon: 'ShieldCheck', slaHours: 24, fields: [
    { key: 'duration', label: 'Duration', type: 'select', required: true, options: ['Temporary (30 days)', 'Permanent'] },
  ] },
  { id: 'CAT-9', title: 'Peripheral kit', description: 'Request keyboard, mouse, dock or headset.', category: 'hardware', icon: 'Headphones', slaHours: 48, fields: [
    { key: 'items', label: 'Items needed', type: 'textarea', required: true },
  ] },
  { id: 'CAT-10', title: 'Other request', description: 'Anything not covered by the catalog.', category: 'other', icon: 'HelpCircle', slaHours: 72, fields: [
    { key: 'summary', label: 'What do you need?', type: 'textarea', required: true },
  ] },
]

type RequestSeed = {
  id: string
  catalogItemId: string
  requesterName: string
  values: Record<string, string>
  stage: ServiceRequest['stage']
  approverId: string | null
  rejectionReason?: string
  daysAgo: number
  slaHours: number
}

const REQUEST_SEEDS: RequestSeed[] = [
  { id: 'REQ-501', catalogItemId: 'CAT-1', requesterName: 'Grace Lin', values: { model: 'MacBook Pro 14"', reason: 'Current laptop is 5 years old and failing.' }, stage: 'pending_approval', approverId: null, daysAgo: 0, slaHours: 70 },
  { id: 'REQ-502', catalogItemId: 'CAT-4', requesterName: 'Nadia Rahman', values: { system: 'Salesforce', level: 'Standard' }, stage: 'approved', approverId: 'ag-1', daysAgo: 1, slaHours: 20 },
  { id: 'REQ-503', catalogItemId: 'CAT-5', requesterName: 'Owen Blake', values: { account: 'Windows domain' }, stage: 'fulfilled', approverId: 'ag-5', daysAgo: 2, slaHours: 0 },
  { id: 'REQ-504', catalogItemId: 'CAT-3', requesterName: 'Julia Neumann', values: { software: 'Adobe Creative Cloud', justification: 'Design team standard tooling.' }, stage: 'submitted', approverId: null, daysAgo: 0, slaHours: 44 },
  { id: 'REQ-505', catalogItemId: 'CAT-6', requesterName: 'Rosa Kim', values: { employeeName: 'Alex Turner', startDate: '2026-08-10', department: 'Sales' }, stage: 'pending_approval', approverId: null, daysAgo: 1, slaHours: 100 },
  { id: 'REQ-506', catalogItemId: 'CAT-8', requesterName: 'Leo Marsh', values: { duration: 'Temporary (30 days)' }, stage: 'rejected', approverId: 'ag-1', rejectionReason: 'Role does not currently require off-site VPN access.', daysAgo: 3, slaHours: 0 },
  { id: 'REQ-507', catalogItemId: 'CAT-2', requesterName: 'Ivy Park', values: { size: '27"', notes: 'For CAD work.' }, stage: 'approved', approverId: 'ag-1', daysAgo: 2, slaHours: 40 },
  { id: 'REQ-508', catalogItemId: 'CAT-9', requesterName: 'Amir Haddad', values: { items: 'Mechanical keyboard and vertical mouse' }, stage: 'fulfilled', approverId: 'ag-1', daysAgo: 5, slaHours: 0 },
  { id: 'REQ-509', catalogItemId: 'CAT-7', requesterName: 'Wendy Zhao', values: { device: 'iPhone 15', reason: 'On-call rotation for infra team.' }, stage: 'pending_approval', approverId: null, daysAgo: 0, slaHours: 90 },
  { id: 'REQ-510', catalogItemId: 'CAT-4', requesterName: 'Hugo Weiss', values: { system: 'Finance shared drive', level: 'Read only' }, stage: 'submitted', approverId: null, daysAgo: 0, slaHours: 22 },
  { id: 'REQ-511', catalogItemId: 'CAT-3', requesterName: 'Victor Ross', values: { software: 'JetBrains IDE', justification: 'Backend development.' }, stage: 'approved', approverId: 'ag-1', daysAgo: 4, slaHours: -2 },
  { id: 'REQ-512', catalogItemId: 'CAT-5', requesterName: 'Elena Sokolova', values: { account: 'Okta' }, stage: 'fulfilled', approverId: 'ag-5', daysAgo: 6, slaHours: 0 },
  { id: 'REQ-513', catalogItemId: 'CAT-1', requesterName: 'Peter Novak', values: { model: 'Lenovo ThinkPad X1', reason: 'Replacement for damaged unit.' }, stage: 'pending_approval', approverId: null, daysAgo: 1, slaHours: 66 },
  { id: 'REQ-514', catalogItemId: 'CAT-10', requesterName: 'Sofia Costa', values: { summary: 'Need a standing desk converter for ergonomic reasons.' }, stage: 'submitted', approverId: null, daysAgo: 2, slaHours: 55 },
]

function buildRequests(): ServiceRequest[] {
  return REQUEST_SEEDS.map((seed) => ({
    id: seed.id,
    catalogItemId: seed.catalogItemId,
    requesterName: seed.requesterName,
    values: seed.values,
    stage: seed.stage,
    approverId: seed.approverId,
    rejectionReason: seed.rejectionReason ?? null,
    createdAt: iso(-seed.daysAgo * DAY),
    slaDueAt: iso(seed.slaHours * HOUR),
  }))
}

type AssetSeed = {
  id: string
  type: Asset['type']
  name: string
  tag: string
  ownerId: string | null
  status: Asset['status']
  location: string
  purchaseDaysAgo: number
  warrantyDaysFromNow: number
  specs: Record<string, string>
}

const ASSET_SEEDS: AssetSeed[] = [
  { id: 'AST-204', type: 'laptop', name: 'MacBook Pro 14"', tag: 'LT-0204', ownerId: 'ag-1', status: 'in_use', location: 'HQ - Floor 4', purchaseDaysAgo: 400, warrantyDaysFromNow: 330, specs: { cpu: 'M3 Pro', ram: '18GB', storage: '512GB' } },
  { id: 'AST-211', type: 'laptop', name: 'Dell Latitude 7440', tag: 'LT-0211', ownerId: 'ag-3', status: 'in_repair', location: 'HQ - Floor 2', purchaseDaysAgo: 900, warrantyDaysFromNow: -40, specs: { cpu: 'i7-1365U', ram: '16GB', storage: '512GB' } },
  { id: 'AST-218', type: 'laptop', name: 'ThinkPad X1 Carbon', tag: 'LT-0218', ownerId: 'ag-2', status: 'in_use', location: 'Remote', purchaseDaysAgo: 200, warrantyDaysFromNow: 530, specs: { cpu: 'i7-1355U', ram: '32GB', storage: '1TB' } },
  { id: 'AST-225', type: 'laptop', name: 'MacBook Air 13"', tag: 'LT-0225', ownerId: null, status: 'in_stock', location: 'HQ - Storeroom', purchaseDaysAgo: 60, warrantyDaysFromNow: 700, specs: { cpu: 'M2', ram: '16GB', storage: '256GB' } },
  { id: 'AST-231', type: 'monitor', name: 'Dell U2723QE 27"', tag: 'MN-0231', ownerId: 'ag-6', status: 'in_use', location: 'HQ - Floor 3', purchaseDaysAgo: 300, warrantyDaysFromNow: 400, specs: { resolution: '4K', panel: 'IPS' } },
  { id: 'AST-240', type: 'peripheral', name: 'CalDigit TS4 Dock', tag: 'PR-0240', ownerId: 'ag-3', status: 'in_repair', location: 'HQ - Floor 2', purchaseDaysAgo: 500, warrantyDaysFromNow: 200, specs: { ports: '18', power: '98W' } },
  { id: 'AST-301', type: 'server', name: 'Reporting DB node', tag: 'SV-0301', ownerId: null, status: 'in_use', location: 'DC - Rack B12', purchaseDaysAgo: 1100, warrantyDaysFromNow: -120, specs: { cpu: '2x Xeon Gold', ram: '256GB', storage: '8TB NVMe' } },
  { id: 'AST-305', type: 'server', name: 'File server', tag: 'SV-0305', ownerId: null, status: 'in_use', location: 'DC - Rack B14', purchaseDaysAgo: 700, warrantyDaysFromNow: 300, specs: { cpu: 'Xeon Silver', ram: '128GB', storage: '48TB' } },
  { id: 'AST-410', type: 'license', name: 'Adobe Creative Cloud', tag: 'LC-0410', ownerId: null, status: 'in_use', location: 'Cloud', purchaseDaysAgo: 330, warrantyDaysFromNow: 35, specs: { seats: '25', renewal: 'annual' } },
  { id: 'AST-411', type: 'license', name: 'Microsoft 365 E5', tag: 'LC-0411', ownerId: null, status: 'in_use', location: 'Cloud', purchaseDaysAgo: 120, warrantyDaysFromNow: 245, specs: { seats: '500', renewal: 'annual' } },
  { id: 'AST-250', type: 'phone', name: 'iPhone 14', tag: 'PH-0250', ownerId: 'ag-4', status: 'in_use', location: 'Remote', purchaseDaysAgo: 420, warrantyDaysFromNow: 300, specs: { storage: '128GB', carrier: 'Verizon' } },
  { id: 'AST-251', type: 'phone', name: 'Samsung Galaxy S23', tag: 'PH-0251', ownerId: null, status: 'in_stock', location: 'HQ - Storeroom', purchaseDaysAgo: 90, warrantyDaysFromNow: 640, specs: { storage: '256GB', carrier: 'AT&T' } },
  { id: 'AST-260', type: 'monitor', name: 'LG 34" Ultrawide', tag: 'MN-0260', ownerId: 'ag-5', status: 'in_use', location: 'HQ - Floor 5', purchaseDaysAgo: 150, warrantyDaysFromNow: 580, specs: { resolution: '3440x1440', panel: 'Nano IPS' } },
  { id: 'AST-270', type: 'peripheral', name: 'Logitech MX Keys', tag: 'PR-0270', ownerId: 'ag-1', status: 'in_use', location: 'HQ - Floor 4', purchaseDaysAgo: 250, warrantyDaysFromNow: 120, specs: { type: 'Keyboard', connectivity: 'Bluetooth' } },
  { id: 'AST-271', type: 'peripheral', name: 'Jabra Evolve2 65', tag: 'PR-0271', ownerId: null, status: 'in_stock', location: 'HQ - Storeroom', purchaseDaysAgo: 40, warrantyDaysFromNow: 690, specs: { type: 'Headset', connectivity: 'USB-C' } },
  { id: 'AST-280', type: 'laptop', name: 'MacBook Pro 16"', tag: 'LT-0280', ownerId: 'ag-5', status: 'in_use', location: 'HQ - Floor 5', purchaseDaysAgo: 320, warrantyDaysFromNow: 410, specs: { cpu: 'M2 Max', ram: '32GB', storage: '1TB' } },
  { id: 'AST-281', type: 'laptop', name: 'Dell XPS 15', tag: 'LT-0281', ownerId: null, status: 'retired', location: 'HQ - Storeroom', purchaseDaysAgo: 1500, warrantyDaysFromNow: -400, specs: { cpu: 'i9-11900H', ram: '32GB', storage: '1TB' } },
  { id: 'AST-290', type: 'server', name: 'App server 03', tag: 'SV-0290', ownerId: null, status: 'in_stock', location: 'DC - Rack A02', purchaseDaysAgo: 30, warrantyDaysFromNow: 1000, specs: { cpu: 'Xeon Gold', ram: '192GB', storage: '4TB' } },
  { id: 'AST-291', type: 'monitor', name: 'Dell P2419H 24"', tag: 'MN-0291', ownerId: null, status: 'in_stock', location: 'HQ - Storeroom', purchaseDaysAgo: 600, warrantyDaysFromNow: 90, specs: { resolution: '1080p', panel: 'IPS' } },
  { id: 'AST-292', type: 'phone', name: 'iPhone 15', tag: 'PH-0292', ownerId: 'ag-1', status: 'in_use', location: 'Remote', purchaseDaysAgo: 200, warrantyDaysFromNow: 530, specs: { storage: '256GB', carrier: 'Verizon' } },
]

function buildAssets(): Asset[] {
  return ASSET_SEEDS.map((seed) => ({
    id: seed.id,
    type: seed.type,
    name: seed.name,
    tag: seed.tag,
    ownerId: seed.ownerId,
    status: seed.status,
    location: seed.location,
    purchaseDate: iso(-seed.purchaseDaysAgo * DAY),
    warrantyEnd: iso(seed.warrantyDaysFromNow * DAY),
    specs: seed.specs,
  }))
}

const ARTICLE_SEEDS: Array<Omit<Article, 'updatedAt'> & { updatedDaysAgo: number }> = [
  { id: 'KB-1', title: 'Fix Outlook stuck on loading profile', category: 'Email', tags: ['outlook', 'email', 'profile'], authorId: 'ag-1', views: 842, helpful: 71, notHelpful: 4, updatedDaysAgo: 3, body: '## Symptoms\nOutlook hangs on the "loading profile" screen and may crash.\n\n## Resolution\n1. Close Outlook completely.\n2. Open Run and enter `outlook.exe /safe`.\n3. If it opens, disable add-ins under File > Options > Add-ins.\n4. If safe mode fails, recreate the mail profile in Control Panel > Mail.\n\n## Prevention\nKeep Outlook updated and avoid third-party add-ins that are not IT approved.' },
  { id: 'KB-2', title: 'Reset your MFA device', category: 'Access', tags: ['mfa', 'security', 'okta'], authorId: 'ag-5', views: 1291, helpful: 118, notHelpful: 6, updatedDaysAgo: 5, body: '## When to use\nUse this when you have lost your phone or replaced your authenticator device.\n\n## Steps\n1. Contact the Service Desk to verify your identity.\n2. An agent resets your MFA enrollment.\n3. Re-enroll a new device from the account security page.\n\n## Note\nKeep backup codes in a safe place to avoid lockouts.' },
  { id: 'KB-3', title: 'Troubleshoot VPN disconnects', category: 'Network', tags: ['vpn', 'network', 'remote'], authorId: 'ag-4', views: 655, helpful: 52, notHelpful: 8, updatedDaysAgo: 2, body: '## Common causes\nUnstable Wi-Fi, aggressive power settings, or an outdated VPN client.\n\n## Fixes\n1. Switch to a wired connection if possible.\n2. Update the VPN client to the latest version.\n3. Disable Wi-Fi power saving in adapter settings.\n4. Reconnect on a different network to isolate the issue.' },
  { id: 'KB-4', title: 'Set up a second monitor', category: 'Hardware', tags: ['monitor', 'display', 'dock'], authorId: 'ag-6', views: 402, helpful: 33, notHelpful: 2, updatedDaysAgo: 8, body: '## Steps\n1. Connect the monitor to the dock or laptop.\n2. Press Win+P and choose "Extend".\n3. Arrange displays under Settings > System > Display.\n\n## No signal?\nReseat the cable, try a different port, and update the graphics driver.' },
  { id: 'KB-5', title: 'Request software safely', category: 'Software', tags: ['software', 'license', 'request'], authorId: 'ag-2', views: 288, helpful: 24, notHelpful: 1, updatedDaysAgo: 12, body: '## Overview\nAll software must be requested through the service catalog for licensing and security compliance.\n\n## Steps\n1. Open the Service Catalog.\n2. Choose "Software license".\n3. Provide a business justification and submit.' },
  { id: 'KB-6', title: 'Clear a full mailbox', category: 'Email', tags: ['email', 'quota', 'archive'], authorId: 'ag-1', views: 377, helpful: 29, notHelpful: 3, updatedDaysAgo: 15, body: '## Symptoms\nYou cannot send or receive mail and see a quota warning.\n\n## Resolution\n1. Empty Deleted Items and Junk folders.\n2. Archive older items to the online archive.\n3. Contact IT if you need a quota increase.' },
  { id: 'KB-7', title: 'Connect to guest Wi-Fi', category: 'Network', tags: ['wifi', 'guest', 'network'], authorId: 'ag-4', views: 210, helpful: 18, notHelpful: 0, updatedDaysAgo: 20, body: '## Steps\n1. Select the "ACME-Guest" network.\n2. Open a browser to trigger the captive portal.\n3. Enter the voucher code from reception.' },
  { id: 'KB-8', title: 'Enroll in single sign-on', category: 'Access', tags: ['sso', 'okta', 'login'], authorId: 'ag-5', views: 512, helpful: 45, notHelpful: 5, updatedDaysAgo: 6, body: '## Overview\nSSO lets you use one login across approved apps.\n\n## Steps\n1. Sign in to the identity portal.\n2. Complete MFA enrollment.\n3. Launch apps from the SSO dashboard.' },
  { id: 'KB-9', title: 'Speed up a slow laptop', category: 'Hardware', tags: ['performance', 'laptop'], authorId: 'ag-3', views: 934, helpful: 88, notHelpful: 9, updatedDaysAgo: 10, body: '## Quick wins\n1. Restart to clear memory.\n2. Close unused browser tabs and apps.\n3. Check for pending updates.\n4. Free up disk space below 85% usage.' },
  { id: 'KB-10', title: 'Fix Teams screen sharing', category: 'Software', tags: ['teams', 'screen share', 'video'], authorId: 'ag-2', views: 466, helpful: 39, notHelpful: 4, updatedDaysAgo: 7, body: '## Black screen when sharing\n1. Update Teams to the latest version.\n2. Disable GPU hardware acceleration in settings.\n3. Grant screen recording permission in OS privacy settings.' },
  { id: 'KB-11', title: 'Onboarding checklist for new hires', category: 'Access', tags: ['onboarding', 'new hire'], authorId: 'ag-1', views: 623, helpful: 60, notHelpful: 2, updatedDaysAgo: 4, body: '## Day one\n- Email and calendar provisioned\n- Laptop assigned and encrypted\n- MFA enrolled\n- Core app access granted\n\nSubmit onboarding via the catalog at least five days before the start date.' },
  { id: 'KB-12', title: 'Replace a lost or stolen device', category: 'Hardware', tags: ['security', 'device', 'lost'], authorId: 'ag-3', views: 341, helpful: 31, notHelpful: 1, updatedDaysAgo: 9, body: '## Immediately\n1. Report to the Service Desk to remotely lock and wipe.\n2. Reset your account passwords.\n3. Request a replacement device from the catalog.' },
]

function buildArticles(): Article[] {
  return ARTICLE_SEEDS.map(({ updatedDaysAgo, ...rest }) => ({
    ...rest,
    updatedAt: iso(-updatedDaysAgo * DAY),
  }))
}

export function buildSeedData(): ServiceDeskData {
  return {
    agents: AGENTS,
    incidents: buildIncidents(),
    catalogItems: CATALOG_ITEMS,
    requests: buildRequests(),
    assets: buildAssets(),
    articles: buildArticles(),
  }
}
