'use client'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { FiChevronLeft, FiChevronRight, FiCalendar } from 'react-icons/fi'
import { RiMedicineBottleLine } from 'react-icons/ri'
import { MdLocalPharmacy, MdOutlineInventory } from 'react-icons/md'
import { FiActivity, FiPackage, FiClock } from 'react-icons/fi'

export type NavItem = 'dashboard' | 'inventory' | 'expiry'

interface SidebarProps {
  activeNav: NavItem
  onNavChange: (nav: NavItem) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

const navItems: { id: NavItem; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <FiActivity className="w-5 h-5" /> },
  { id: 'inventory', label: 'Inventory Browser', icon: <MdOutlineInventory className="w-5 h-5" /> },
  { id: 'expiry', label: 'Expiry Tracker', icon: <FiClock className="w-5 h-5" /> },
]

export default function Sidebar({ activeNav, onNavChange, collapsed, onToggleCollapse }: SidebarProps) {
  const today = new Date()
  const dateStr = today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'h-screen flex flex-col border-r border-border/50 transition-all duration-300 shrink-0',
          'bg-white/75 backdrop-blur-2xl',
          collapsed ? 'w-[68px]' : 'w-[240px]'
        )}
      >
        <div className={cn('flex items-center gap-3 px-4 py-5', collapsed && 'justify-center px-2')}>
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shrink-0">
            <MdLocalPharmacy className="w-5 h-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <h1 className="text-base font-semibold tracking-tight text-foreground leading-tight">PharmAssist</h1>
              <p className="text-[11px] text-muted-foreground leading-tight">Inventory Management</p>
            </div>
          )}
        </div>

        <Separator className="mx-3 w-auto opacity-50" />

        <nav className="flex-1 flex flex-col gap-1 px-2 py-3">
          {navItems.map((item) => {
            const isActive = activeNav === item.id
            const btn = (
              <button
                key={item.id}
                onClick={() => onNavChange(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  collapsed && 'justify-center px-2'
                )}
              >
                <span className="shrink-0">{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </button>
            )

            if (collapsed) {
              return (
                <Tooltip key={item.id}>
                  <TooltipTrigger asChild>{btn}</TooltipTrigger>
                  <TooltipContent side="right" className="text-xs">
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              )
            }
            return btn
          })}
        </nav>

        <div className="mt-auto px-2 pb-3 space-y-2">
          <Separator className="mx-1 w-auto opacity-50" />

          {!collapsed && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/50 text-xs text-muted-foreground">
              <FiCalendar className="w-3.5 h-3.5 shrink-0" />
              <span>{dateStr}</span>
            </div>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={onToggleCollapse}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs text-muted-foreground hover:bg-secondary transition-colors"
              >
                {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
                {!collapsed && <span>Collapse</span>}
              </button>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right" className="text-xs">Expand sidebar</TooltipContent>
            )}
          </Tooltip>
        </div>
      </aside>
    </TooltipProvider>
  )
}
