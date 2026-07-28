import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PRIORITY_LABEL } from '@/lib/labels'
import type { Priority } from '@/lib/types'
import type { SlaHealth, TrendPoint } from '@/lib/selectors'

const PRIORITY_COLOR: Record<Priority, string> = {
  critical: 'var(--destructive)',
  high: 'var(--chart-3)',
  medium: 'var(--chart-1)',
  low: 'var(--muted-foreground)',
}

const AXIS_STYLE = { fontSize: 11, fill: 'var(--muted-foreground)' }

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  border: '1px solid var(--border)',
  borderRadius: 6,
  fontSize: 12,
  color: 'var(--popover-foreground)',
}

export function PriorityDonut({ data }: { data: Array<{ priority: Priority; count: number }> }) {
  const total = data.reduce((sum, d) => sum + d.count, 0)
  return (
    <div className="relative h-52">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="priority"
            innerRadius={58}
            outerRadius={82}
            paddingAngle={2}
            strokeWidth={0}
          >
            {data.map((d) => (
              <Cell key={d.priority} fill={PRIORITY_COLOR[d.priority]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(value, name) => [value as number, PRIORITY_LABEL[name as Priority]]}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-2xl font-semibold tabular-nums">{total}</span>
        <span className="text-xs text-muted-foreground">Open</span>
      </div>
    </div>
  )
}

export function TrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
          style={{
            color: "#2B5F86"
          }}>
          <defs>
            <linearGradient id="fillCreated" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="fillResolved" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-5)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--chart-5)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="label" tick={AXIS_STYLE} tickLine={false} axisLine={false} interval={2} />
          <YAxis tick={AXIS_STYLE} tickLine={false} axisLine={false} allowDecimals={false} width={28} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Area
            type="monotone"
            dataKey="created"
            name="Created"
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill="url(#fillCreated)"
          />
          <Area
            type="monotone"
            dataKey="resolved"
            name="Resolved"
            stroke="var(--chart-5)"
            strokeWidth={2}
            fill="url(#fillResolved)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SlaHealthChart({ data }: { data: SlaHealth }) {
  const chart = [
    { name: 'On track', value: data.healthy, color: 'var(--chart-5)' },
    { name: 'At risk', value: data.atRisk, color: 'var(--chart-3)' },
    { name: 'Breached', value: data.breached, color: 'var(--destructive)' },
  ]
  return (
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chart} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis type="category" dataKey="name" tick={AXIS_STYLE} tickLine={false} axisLine={false} width={64} />
          <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'var(--muted)' }} />
          <Bar dataKey="value" radius={4} barSize={22}>
            {chart.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
