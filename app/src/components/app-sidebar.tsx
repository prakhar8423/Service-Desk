import { NavLink } from 'react-router-dom'
import {
  Boxes,
  BookOpen,
  LayoutDashboard,
  ListTodo,
  ShoppingCart,
  Sparkles,
  Ticket,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean }

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/incidents', label: 'Incidents', icon: Ticket },
  { to: '/catalog', label: 'Service catalog', icon: ShoppingCart },
  { to: '/requests', label: 'Requests', icon: ListTodo },
  { to: '/assets', label: 'Assets', icon: Boxes },
  { to: '/kb', label: 'Knowledge base', icon: BookOpen },
  { to: '/naruto', label: 'Naruto Explorer', icon: Sparkles },
]

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex h-full flex-col gap-1 p-3" aria-label="Primary">
      <div className="flex items-center gap-2 px-2 py-3">
        <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Ticket className="size-4" aria-hidden />
        </span>
        <span className="font-heading text-base font-semibold tracking-tight">Service Desk</span>
      </div>
      <ul className="mt-2 flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                )
              }
            >
              <item.icon className="size-4 shrink-0" aria-hidden />
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
