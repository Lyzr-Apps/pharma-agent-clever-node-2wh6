'use client'

import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiPackage, FiAlertTriangle, FiClock, FiTrendingDown, FiTrendingUp, FiActivity } from 'react-icons/fi'
import { RiMedicineBottleLine } from 'react-icons/ri'

interface Medication {
  name: string
  category: string
  quantity: number
  reorderLevel: number
  expiryDate: string
  status: string
  batchNumber: string
}

interface Alert {
  medication: string
  alertType: string
  severity: string
  message: string
}

interface Summary {
  totalItems: number
  lowStockCount: number
  expiringCount: number
  healthyCount: number
}

interface DashboardSectionProps {
  medications: Medication[]
  alerts: Alert[]
  summary: Summary
  useSample: boolean
}

const SAMPLE_ALERTS: Alert[] = [
  { medication: 'Omeprazole 20mg', alertType: 'expired', severity: 'critical', message: 'Expired on 2026-02-28. Remove from shelf immediately.' },
  { medication: 'Azithromycin 250mg', alertType: 'expiring_soon', severity: 'warning', message: 'Expires on 2026-03-05. Only 28 units left.' },
  { medication: 'Lisinopril 10mg', alertType: 'low_stock', severity: 'warning', message: 'Only 12 units remaining. Reorder level is 50.' },
  { medication: 'Amoxicillin 500mg', alertType: 'low_stock', severity: 'warning', message: '45 units left, below reorder level of 100.' },
  { medication: 'Ciprofloxacin 500mg', alertType: 'expired', severity: 'critical', message: 'Expired on 2025-12-01. Out of stock.' },
  { medication: 'Salbutamol Inhaler', alertType: 'low_stock', severity: 'warning', message: '22 units left, approaching reorder level of 25.' },
]

const SAMPLE_SUMMARY: Summary = { totalItems: 12, lowStockCount: 4, expiringCount: 3, healthyCount: 5 }

const RECENT_ACTIVITY = [
  { action: 'Stock received', item: 'Paracetamol 500mg', detail: '+200 units', time: '2h ago' },
  { action: 'Low stock alert', item: 'Amoxicillin 500mg', detail: '45 units', time: '4h ago' },
  { action: 'Reorder placed', item: 'Lisinopril 10mg', detail: '500 units', time: '1d ago' },
  { action: 'Expiry removed', item: 'Ciprofloxacin 500mg', detail: 'Batch CIP-2023-008', time: '2d ago' },
]

function severityColor(severity: string) {
  if (severity === 'critical') return 'bg-red-100 text-red-700 border-red-200'
  if (severity === 'warning') return 'bg-amber-100 text-amber-700 border-amber-200'
  return 'bg-blue-100 text-blue-700 border-blue-200'
}

function alertTypeBadge(alertType: string) {
  if (alertType === 'expired') return { label: 'Expired', className: 'bg-red-500 text-white hover:bg-red-600' }
  if (alertType === 'expiring_soon') return { label: 'Expiring', className: 'bg-amber-500 text-white hover:bg-amber-600' }
  if (alertType === 'low_stock') return { label: 'Low Stock', className: 'bg-orange-500 text-white hover:bg-orange-600' }
  return { label: alertType, className: 'bg-gray-500 text-white hover:bg-gray-600' }
}

export default function DashboardSection({ medications, alerts, summary, useSample }: DashboardSectionProps) {
  const displaySummary = useSample ? SAMPLE_SUMMARY : summary
  const displayAlerts = useSample ? SAMPLE_ALERTS : alerts

  const metrics = [
    { label: 'Total SKUs', value: displaySummary.totalItems, icon: <FiPackage className="w-5 h-5" />, color: 'text-primary', bgColor: 'bg-primary/10', trend: '+2 this week', trendUp: true },
    { label: 'Low Stock', value: displaySummary.lowStockCount, icon: <FiTrendingDown className="w-5 h-5" />, color: 'text-orange-600', bgColor: 'bg-orange-100', trend: 'Needs attention', trendUp: false },
    { label: 'Expiring Soon', value: displaySummary.expiringCount, icon: <FiClock className="w-5 h-5" />, color: 'text-amber-600', bgColor: 'bg-amber-100', trend: 'Within 90 days', trendUp: false },
    { label: 'Healthy Stock', value: displaySummary.healthyCount, icon: <FiActivity className="w-5 h-5" />, color: 'text-emerald-600', bgColor: 'bg-emerald-100', trend: 'Well stocked', trendUp: true },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Dashboard</h2>
        <p className="text-sm text-muted-foreground">Pharmacy inventory overview and critical alerts</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <Card key={i} className="border-border/40 bg-white/75 backdrop-blur-xl shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', m.bgColor, m.color)}>
                  {m.icon}
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  {m.trendUp ? <FiTrendingUp className="w-3 h-3 text-emerald-500" /> : <FiTrendingDown className="w-3 h-3 text-orange-500" />}
                  <span>{m.trend}</span>
                </div>
              </div>
              <div className="mt-3">
                <p className="text-3xl font-bold tracking-tight">{m.value}</p>
                <p className="text-sm text-muted-foreground mt-0.5">{m.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <Card className="lg:col-span-3 border-border/40 bg-white/75 backdrop-blur-xl shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FiAlertTriangle className="w-4 h-4 text-amber-500" />
              Critical Alerts
              {displayAlerts.length > 0 && (
                <Badge variant="secondary" className="ml-auto text-xs">{displayAlerts.length}</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ScrollArea className="h-[320px] pr-3">
              {displayAlerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
                  <FiActivity className="w-8 h-8 mb-2 opacity-40" />
                  <p className="text-sm">No active alerts</p>
                  <p className="text-xs opacity-60">All inventory levels are healthy</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {displayAlerts.map((alert, i) => {
                    const badge = alertTypeBadge(alert.alertType)
                    return (
                      <div key={i} className={cn('p-3 rounded-xl border', severityColor(alert.severity))}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-medium text-sm">{alert.medication}</span>
                          <Badge className={cn('text-[10px] px-2 py-0', badge.className)}>{badge.label}</Badge>
                        </div>
                        <p className="text-xs opacity-80 leading-relaxed">{alert.message}</p>
                      </div>
                    )
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-border/40 bg-white/75 backdrop-blur-xl shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <RiMedicineBottleLine className="w-4 h-4 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ScrollArea className="h-[320px] pr-3">
              <div className="space-y-3">
                {RECENT_ACTIVITY.map((act, i) => (
                  <div key={i} className="flex items-start gap-3 py-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium leading-tight">{act.action}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{act.item} — {act.detail}</p>
                    </div>
                    <span className="text-[11px] text-muted-foreground shrink-0">{act.time}</span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
