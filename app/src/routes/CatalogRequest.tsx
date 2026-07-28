import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/page-shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CURRENT_AGENT, useAgentMap, useCatalogItem, useDataActions, useRequests } from '@/data'
import { catalogIcon } from '@/lib/icons'
import { nextId } from '@/lib/ids'
import type { FormField } from '@/lib/types'

export default function CatalogRequest() {
  const { itemId } = useParams()
  const item = useCatalogItem(itemId)
  const requests = useRequests()
  const agentMap = useAgentMap()
  const { createRequest } = useDataActions()
  const navigate = useNavigate()

  const [values, setValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})

  if (!item) {
    return (
      <EmptyState
        icon={ArrowLeft}
        title="Catalog item not found"
        description="This request type may have been removed."
        action={{ label: 'Back to catalog', onClick: () => navigate('/catalog') }}
      />
    )
  }

  function setValue(key: string, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  function submit() {
    const nextErrors: Record<string, string> = {}
    for (const field of item!.fields) {
      if (field.required && !values[field.key]?.trim()) {
        nextErrors[field.key] = `${field.label} is required`
      }
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    const id = nextId('REQ', requests.map((r) => r.id))
    const now = Date.now()
    createRequest({
      id,
      catalogItemId: item!.id,
      requesterName: agentMap[CURRENT_AGENT]?.name ?? 'Current agent',
      values,
      stage: 'submitted',
      approverId: null,
      rejectionReason: null,
      createdAt: new Date(now).toISOString(),
      slaDueAt: new Date(now + item!.slaHours * 3600_000).toISOString(),
    })
    toast.success(`Request ${id} submitted`)
    navigate('/requests')
  }

  const Icon = catalogIcon(item.icon)

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link to="/catalog" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Service catalog
      </Link>

      <div className="flex items-start gap-3">
        <span className="flex size-11 items-center justify-center rounded-md bg-[color-mix(in_oklch,var(--chart-1),transparent_82%)] text-[var(--chart-1)]">
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="space-y-1">
          <h1 className="font-heading text-xl font-semibold tracking-tight">{item.title}</h1>
          <p className="text-sm text-muted-foreground">{item.description}</p>
          <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3" /> Target fulfillment: {item.slaHours} hours
          </p>
        </div>
      </div>

      <form
        className="space-y-4 rounded-md border border-border bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        {item.fields.map((field) => (
          <Field
            key={field.key}
            field={field}
            value={values[field.key] ?? ''}
            error={errors[field.key]}
            onChange={(v) => setValue(field.key, v)}
          />
        ))}
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={() => navigate('/catalog')}>
            Cancel
          </Button>
          <Button type="submit">Submit request</Button>
        </div>
      </form>
    </div>
  )
}

function Field({
  field,
  value,
  error,
  onChange,
}: {
  field: FormField
  value: string
  error?: string
  onChange: (v: string) => void
}) {
  const fieldId = `field-${field.key}`
  return (
    <div className="space-y-1.5">
      <Label htmlFor={fieldId}>
        {field.label}
        {field.required ? <span className="ml-0.5 text-destructive">*</span> : null}
      </Label>
      {field.type === 'textarea' ? (
        <Textarea id={fieldId} value={value} onChange={(e) => onChange(e.target.value)} rows={3} aria-invalid={!!error} />
      ) : field.type === 'select' ? (
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger id={fieldId} className="w-full" aria-invalid={!!error}>
            <SelectValue placeholder="Select…" />
          </SelectTrigger>
          <SelectContent>
            {(field.options ?? []).map((o) => (
              <SelectItem key={o} value={o}>{o}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          id={fieldId}
          type={field.type === 'date' ? 'date' : 'text'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
        />
      )}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
