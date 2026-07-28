// Data layer — read/derive hooks over the local (zustand + localStorage) store.
// Components import these; they never touch the store's raw shape directly for reads
// that need derivation. Mutations are exposed via useDataActions.
import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { CURRENT_AGENT, useDataStore } from '@/lib/store'
import type { Agent, Article, Asset, CatalogItem, Incident, ServiceRequest } from '@/lib/types'

export function useCurrentAgent(): Agent {
  const agents = useDataStore((s) => s.agents)
  const currentAgentId = useDataStore((s) => s.currentAgentId)
  return agents.find((a) => a.id === currentAgentId) ?? agents[0]
}

export function useAgents(): Agent[] {
  return useDataStore((s) => s.agents)
}

export function useAgentMap(): Record<string, Agent> {
  const agents = useAgents()
  return useMemo(() => Object.fromEntries(agents.map((a) => [a.id, a])), [agents])
}

export function useIncidents(): Incident[] {
  return useDataStore((s) => s.incidents)
}

export function useIncident(id: string | undefined): Incident | undefined {
  return useDataStore((s) => (id ? s.incidents.find((i) => i.id === id) : undefined))
}

export function useCatalogItems(): CatalogItem[] {
  return useDataStore((s) => s.catalogItems)
}

export function useCatalogItem(id: string | undefined): CatalogItem | undefined {
  return useDataStore((s) => (id ? s.catalogItems.find((c) => c.id === id) : undefined))
}

export function useRequests(): ServiceRequest[] {
  return useDataStore((s) => s.requests)
}

export function useAssets(): Asset[] {
  return useDataStore((s) => s.assets)
}

export function useAsset(id: string | undefined): Asset | undefined {
  return useDataStore((s) => (id ? s.assets.find((a) => a.id === id) : undefined))
}

export function useArticles(): Article[] {
  return useDataStore((s) => s.articles)
}

export function useArticle(id: string | undefined): Article | undefined {
  return useDataStore((s) => (id ? s.articles.find((a) => a.id === id) : undefined))
}

// Incidents linked to a given asset.
export function useIncidentsForAsset(assetId: string | undefined): Incident[] {
  const incidents = useIncidents()
  return useMemo(
    () => (assetId ? incidents.filter((i) => i.relatedAssetId === assetId) : []),
    [incidents, assetId],
  )
}

export function useDataActions() {
  return useDataStore(
    useShallow((s) => ({
      resetDemoData: s.resetDemoData,
      updateIncident: s.updateIncident,
      appendTimeline: s.appendTimeline,
      createIncident: s.createIncident,
      createRequest: s.createRequest,
      updateRequest: s.updateRequest,
      updateAsset: s.updateAsset,
      voteArticle: s.voteArticle,
    })),
  )
}

export { CURRENT_AGENT }
