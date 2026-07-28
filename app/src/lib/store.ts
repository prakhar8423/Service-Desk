// Two stores:
//  - useDataStore: the domain data, persisted to localStorage (the "database").
//  - useUiStore:   ephemeral UI state (filters, selection, dialogs) — not persisted.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { buildSeedData, CURRENT_AGENT_ID } from './seed'
import type {
  Asset,
  Incident,
  IncidentStatus,
  Priority,
  ServiceDeskData,
  ServiceRequest,
  TimelineEntry,
} from './types'

const STORAGE_KEY = 'service-desk-data-v1'
const THEME_KEY = 'service-desk-theme'

export const CURRENT_AGENT = CURRENT_AGENT_ID

type DataStore = ServiceDeskData & {
  currentAgentId: string
  resetDemoData: () => void
  updateIncident: (id: string, patch: Partial<Incident>) => void
  appendTimeline: (id: string, entry: TimelineEntry) => void
  createIncident: (incident: Incident) => void
  createRequest: (request: ServiceRequest) => void
  updateRequest: (id: string, patch: Partial<ServiceRequest>) => void
  updateAsset: (id: string, patch: Partial<Asset>) => void
  voteArticle: (id: string, helpful: boolean) => void
}

export const useDataStore = create<DataStore>()(
  persist(
    (set) => ({
      ...buildSeedData(),
      currentAgentId: CURRENT_AGENT_ID,
      resetDemoData: () => set({ ...buildSeedData() }),
      updateIncident: (id, patch) =>
        set((s) => ({
          incidents: s.incidents.map((i) =>
            i.id === id ? { ...i, ...patch, updatedAt: new Date().toISOString() } : i,
          ),
        })),
      appendTimeline: (id, entry) =>
        set((s) => ({
          incidents: s.incidents.map((i) =>
            i.id === id
              ? { ...i, timeline: [...i.timeline, entry], updatedAt: new Date().toISOString() }
              : i,
          ),
        })),
      createIncident: (incident) => set((s) => ({ incidents: [incident, ...s.incidents] })),
      createRequest: (request) => set((s) => ({ requests: [request, ...s.requests] })),
      updateRequest: (id, patch) =>
        set((s) => ({
          requests: s.requests.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        })),
      updateAsset: (id, patch) =>
        set((s) => ({ assets: s.assets.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),
      voteArticle: (id, helpful) =>
        set((s) => ({
          articles: s.articles.map((a) =>
            a.id === id
              ? {
                  ...a,
                  helpful: helpful ? a.helpful + 1 : a.helpful,
                  notHelpful: helpful ? a.notHelpful : a.notHelpful + 1,
                }
              : a,
          ),
        })),
    }),
    { name: STORAGE_KEY },
  ),
)

// ----- UI state -----

export type IncidentTab = 'all' | 'mine' | 'unassigned' | 'breached'

export type IncidentFilters = {
  tab: IncidentTab
  search: string
  status: IncidentStatus | 'all'
  priority: Priority | 'all'
  assigneeId: string | 'all'
}

export const DEFAULT_INCIDENT_FILTERS: IncidentFilters = {
  tab: 'all',
  search: '',
  status: 'all',
  priority: 'all',
  assigneeId: 'all',
}

type Theme = 'dark' | 'light'

function initialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  const stored = window.localStorage.getItem(THEME_KEY)
  return stored === 'light' ? 'light' : 'dark'
}

type UiStore = {
  theme: Theme
  toggleTheme: () => void
  commandOpen: boolean
  setCommandOpen: (open: boolean) => void
  incidentFilters: IncidentFilters
  setIncidentFilters: (patch: Partial<IncidentFilters>) => void
  resetIncidentFilters: () => void
}

export const useUiStore = create<UiStore>((set) => ({
  theme: initialTheme(),
  toggleTheme: () =>
    set((s) => {
      const next: Theme = s.theme === 'dark' ? 'light' : 'dark'
      if (typeof window !== 'undefined') window.localStorage.setItem(THEME_KEY, next)
      return { theme: next }
    }),
  commandOpen: false,
  setCommandOpen: (commandOpen) => set({ commandOpen }),
  incidentFilters: DEFAULT_INCIDENT_FILTERS,
  setIncidentFilters: (patch) =>
    set((s) => ({ incidentFilters: { ...s.incidentFilters, ...patch } })),
  resetIncidentFilters: () => set({ incidentFilters: DEFAULT_INCIDENT_FILTERS }),
}))
