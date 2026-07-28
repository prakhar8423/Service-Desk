// Maps catalog-item / asset icon names to lucide components.
import {
  HelpCircle,
  Headphones,
  KeyRound,
  Laptop,
  LockKeyhole,
  Monitor,
  Package,
  Server,
  ShieldCheck,
  Smartphone,
  UserPlus,
  type LucideIcon,
} from 'lucide-react'
import type { AssetType } from './types'

const CATALOG_ICONS: Record<string, LucideIcon> = {
  Laptop,
  Monitor,
  Package,
  KeyRound,
  LockKeyhole,
  UserPlus,
  Smartphone,
  ShieldCheck,
  Headphones,
  HelpCircle,
}

export function catalogIcon(name: string): LucideIcon {
  return CATALOG_ICONS[name] ?? Package
}

const ASSET_ICONS: Record<AssetType, LucideIcon> = {
  laptop: Laptop,
  monitor: Monitor,
  server: Server,
  license: Package,
  phone: Smartphone,
  peripheral: Headphones,
}

export function assetIcon(type: AssetType): LucideIcon {
  return ASSET_ICONS[type]
}
