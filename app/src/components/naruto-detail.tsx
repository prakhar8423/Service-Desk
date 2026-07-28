import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { DattebayoItem } from '@/data/dattebayo'

const MAX_LIST = 24

function KeyValueList({ record }: { record: Record<string, unknown> }) {
  const entries = Object.entries(record).filter(([, v]) => typeof v === 'string' && v)
  if (entries.length === 0) return null
  return (
    <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
      {entries.map(([key, value]) => (
        <div key={key} className="flex flex-col">
          <dt className="text-xs capitalize text-muted-foreground">{key}</dt>
          <dd className="text-sm font-medium">{String(value)}</dd>
        </div>
      ))}
    </dl>
  )
}

function TagList({ label, values }: { label: string; values: string[] }) {
  if (values.length === 0) return null
  const shown = values.slice(0, MAX_LIST)
  return (
    <div className="space-y-1.5">
      <h3 className="font-heading text-sm font-semibold">{label}</h3>
      <div className="flex flex-wrap gap-1.5">
        {shown.map((v) => (
          <span key={v} className="rounded-sm bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {v}
          </span>
        ))}
        {values.length > shown.length ? (
          <span className="rounded-sm px-2 py-0.5 text-xs text-muted-foreground">
            +{values.length - shown.length} more
          </span>
        ) : null}
      </div>
    </div>
  )
}

export function NarutoDetail({
  item,
  onClose,
}: {
  item: DattebayoItem | null
  onClose: () => void
}) {
  return (
    <Dialog open={!!item} onOpenChange={(open) => (!open ? onClose() : null)}>
      <DialogContent className="max-h-[85vh] gap-0 overflow-hidden p-0 sm:max-w-2xl">
        {item ? (
          <>
            <DialogHeader className="border-b border-border px-6 py-4">
              <DialogTitle className="font-heading text-xl">{item.name}</DialogTitle>
              <DialogDescription>Naruto universe · ID {item.id}</DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-5 px-6 py-5">
                {item.images && item.images.length > 0 ? (
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="h-56 w-full rounded-md border border-border bg-muted object-contain"
                    loading="lazy"
                  />
                ) : null}
                {item.debut ? (
                  <section className="space-y-2">
                    <h3 className="font-heading text-sm font-semibold">Debut</h3>
                    <KeyValueList record={item.debut} />
                  </section>
                ) : null}
                {item.personal ? (
                  <section className="space-y-2">
                    <h3 className="font-heading text-sm font-semibold">Personal</h3>
                    <KeyValueList record={item.personal as Record<string, unknown>} />
                  </section>
                ) : null}
                {item.family ? (
                  <section className="space-y-2">
                    <h3 className="font-heading text-sm font-semibold">Family</h3>
                    <KeyValueList record={item.family} />
                  </section>
                ) : null}
                <TagList label="Nature types" values={item.natureType ?? []} />
                <TagList label="Unique traits" values={item.uniqueTraits ?? []} />
                <TagList label="Tools" values={item.tools ?? []} />
                <TagList label="Jutsu" values={item.jutsu ?? []} />
                {item.characters && item.characters.length > 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {item.characters.length} associated character
                    {item.characters.length > 1 ? 's' : ''}.
                  </p>
                ) : null}
              </div>
            </ScrollArea>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
