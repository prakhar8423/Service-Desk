import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Boxes, BookOpen, LayoutDashboard, ListTodo, Plus, Ticket } from 'lucide-react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { useArticles, useAssets, useIncidents, useRequests } from '@/data'
import { useUiStore } from '@/lib/store'

const MAX_RESULTS = 6

export function CommandPalette() {
  const open = useUiStore((s) => s.commandOpen)
  const setOpen = useUiStore((s) => s.setCommandOpen)
  const navigate = useNavigate()

  const incidents = useIncidents()
  const requests = useRequests()
  const assets = useAssets()
  const articles = useArticles()

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!useUiStore.getState().commandOpen)
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [setOpen])

  function go(path: string) {
    setOpen(false)
    navigate(path)
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search incidents, requests, assets, articles…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Quick actions">
          <CommandItem onSelect={() => go('/incidents')}>
            <Plus /> Go to incident queue
          </CommandItem>
          <CommandItem onSelect={() => go('/')}>
            <LayoutDashboard /> Go to dashboard
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Incidents">
          {incidents.slice(0, MAX_RESULTS).map((i) => (
            <CommandItem
              key={i.id}
              value={`${i.id} ${i.subject} ${i.requesterName}`}
              onSelect={() => go(`/incidents/${i.id}`)}
            >
              <Ticket />
              <span className="font-medium tabular-nums">{i.id}</span>
              <span className="truncate text-muted-foreground">{i.subject}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Requests">
          {requests.slice(0, MAX_RESULTS).map((r) => (
            <CommandItem
              key={r.id}
              value={`${r.id} ${r.requesterName}`}
              onSelect={() => go('/requests')}
            >
              <ListTodo />
              <span className="font-medium tabular-nums">{r.id}</span>
              <span className="truncate text-muted-foreground">{r.requesterName}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Assets">
          {assets.slice(0, MAX_RESULTS).map((a) => (
            <CommandItem
              key={a.id}
              value={`${a.id} ${a.name} ${a.tag}`}
              onSelect={() => go(`/assets/${a.id}`)}
            >
              <Boxes />
              <span className="font-medium tabular-nums">{a.tag}</span>
              <span className="truncate text-muted-foreground">{a.name}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Knowledge base">
          {articles.slice(0, MAX_RESULTS).map((a) => (
            <CommandItem
              key={a.id}
              value={`${a.title} ${a.tags.join(' ')}`}
              onSelect={() => go(`/kb/${a.id}`)}
            >
              <BookOpen />
              <span className="truncate">{a.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
