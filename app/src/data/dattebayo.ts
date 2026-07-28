// Data layer for the Dattebayo (Naruto universe) REST API.
// All fetching lives here as React Query hooks; pages consume these and never
// call fetch directly. Base URL: https://dattebayo-api.onrender.com
import { useQuery } from '@tanstack/react-query'

const BASE_URL = 'https://dattebayo-api.onrender.com'

export const DATTEBAYO_COLLECTIONS = [
  'characters',
  'clans',
  'villages',
  'kekkei-genkai',
  'tailed-beasts',
  'teams',
  'akatsuki',
  'kara',
] as const

export type DattebayoCollection = (typeof DATTEBAYO_COLLECTIONS)[number]

export const COLLECTION_LABEL: Record<DattebayoCollection, string> = {
  characters: 'Characters',
  clans: 'Clans',
  villages: 'Villages',
  'kekkei-genkai': 'Kekkei Genkai',
  'tailed-beasts': 'Tailed Beasts',
  teams: 'Teams',
  akatsuki: 'Akatsuki',
  kara: 'Kara',
}

// Items vary by collection; these are the fields we surface. Everything is optional
// because simple collections (clans, villages, teams) only ship id + name + characters.
export type DattebayoItem = {
  id: number
  name: string
  images?: string[]
  debut?: Record<string, string>
  family?: Record<string, string>
  personal?: Record<string, unknown>
  jutsu?: string[]
  natureType?: string[]
  uniqueTraits?: string[]
  tools?: string[]
  characters?: Array<number | string>
  [key: string]: unknown
}

export type DattebayoPage = {
  items: DattebayoItem[]
  currentPage: number
  pageSize: number
  total: number
  totalPages: number
}

async function fetchCollection(
  collection: DattebayoCollection,
  page: number,
  limit: number,
  name: string,
): Promise<DattebayoPage> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) })
  const trimmed = name.trim()
  if (trimmed) params.set('name', trimmed)

  const res = await fetch(`${BASE_URL}/${collection}?${params.toString()}`)
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
  const json = (await res.json()) as Record<string, unknown>

  const items = (json[collection] as DattebayoItem[] | undefined) ?? []
  const total = typeof json.total === 'number' ? json.total : items.length
  const pageSize = typeof json.pageSize === 'number' ? json.pageSize : limit
  const currentPage = typeof json.currentPage === 'number' ? json.currentPage : page
  return {
    items,
    currentPage,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / (pageSize || limit))),
  }
}

export function useDattebayoCollection(
  collection: DattebayoCollection,
  page: number,
  limit: number,
  name: string,
) {
  return useQuery({
    queryKey: ['dattebayo', collection, page, limit, name.trim()],
    queryFn: () => fetchCollection(collection, page, limit, name),
    staleTime: 5 * 60_000,
  })
}
