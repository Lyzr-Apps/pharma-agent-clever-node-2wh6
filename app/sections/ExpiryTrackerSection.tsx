'use client'

import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { FiClock, FiAlertTriangle, FiPackage } from 'react-icons/fi'

interface Medication {
  name: string
  category: string
  quantity: number
  reorderLevel: number
  expiryDate: string
  status: string
  batchNumber: string
}

interface ExpiryTrackerSectionProps {
  medications: Medication[]
  useSample: boolean
}

const DEMO_MEDICATIONS: Medication[] = [
  { name: 'Amoxicillin 500mg', category: 'Antibiotics', quantity: 45, reorderLevel: 100, expiryDate: '2026-04-15', status: 'low_stock', batchNumber: 'AMX-2024-001' },
  { name: 'Ibuprofen 400mg', category: 'Analgesics', quantity: 320, reorderLevel: 150, expiryDate: '2027-08-22', status: 'in_stock', batchNumber: 'IBU-2024-003' },
  { name: 'Metformin 850mg', category: 'Endocrine', quantity: 200, reorderLevel: 100, expiryDate: '2026-03-10', status: 'in_stock', batchNumber: 'MET-2024-007' },
  { name: 'Lisinopril 10mg', category: 'Cardiovascular', quantity: 12, reorderLevel: 50, expiryDate: '2026-03-25', status: 'low_stock', batchNumber: 'LIS-2024-002' },
  { name: 'Omeprazole 20mg', category: 'Gastrointestinal', quantity: 0, reorderLevel: 75, expiryDate: '2026-02-28', status: 'out_of_stock', batchNumber: 'OME-2023-011' },
  { name: 'Cetirizine 10mg', category: 'Antihistamines', quantity: 180, reorderLevel: 60, expiryDate: '2027-11-30', status: 'in_stock', batchNumber: 'CET-2024-005' },
  { name: 'Paracetamol 500mg', category: 'Analgesics', quantity: 500, reorderLevel: 200, expiryDate: '2027-06-15', status: 'in_stock', batchNumber: 'PAR-2024-009' },
  { name: 'Azithromycin 250mg', category: 'Antibiotics', quantity: 28, reorderLevel: 40, expiryDate: '2026-03-05', status: 'low_stock', batchNumber: 'AZI-2024-004' },
  { name: 'Losartan 50mg', category: 'Cardiovascular', quantity: 95, reorderLevel: 80, expiryDate: '2026-12-20', status: 'in_stock', batchNumber: 'LOS-2024-006' },
  { name: 'Ciprofloxacin 500mg', category: 'Antibiotics', quantity: 0, reorderLevel: 30, expiryDate: '2025-12-01', status: 'out_of_stock', batchNumber: 'CIP-2023-008' },
  { name: 'Atorvastatin 20mg', category: 'Cardiovascular', quantity: 150, reorderLevel: 70, expiryDate: '2027-03-18', status: 'in_stock', batchNumber: 'ATV-2024-010' },
  { name: 'Salbutamol Inhaler', category: 'Respiratory', quantity: 22, reorderLevel: 25, expiryDate: '2026-05-10', status: 'low_stock', batchNumber: 'SAL-2024-012' },
]

interface ExpiryBand {
  label: string
  color: string
  borderColor: string
  bgColor: string
  iconColor: string
  items: (Medication & { daysUntilExpiry: number; expiryPct: number })[]
}

export default function ExpiryTrackerSection({ medications, useSample }: ExpiryTrackerSectionProps) {
  const displayMeds = useSample ? DEMO_MEDICATIONS : (medications.length > 0 ? medications : DEMO_MEDICATIONS)

  const bands = useMemo<ExpiryBand[]>(() => {
    const now = new Date()
    const enriched = displayMeds.map((m) => {
      const expDate = new Date(m.expiryDate)
      const diffMs = expDate.getTime() - now.getTime()
      const daysUntilExpiry = Math.floor(diffMs / (1000 * 60 * 60 * 24))
      const maxDays = 365
      const expiryPct = Math.max(0, Math.min(100, Math.round((Math.max(0, daysUntilExpiry) / maxDays) * 100)))
      return { ...m, daysUntilExpiry, expiryPct }
    })

    const expired = enriched.filter((m) => m.daysUntilExpiry < 0).sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
    const within30 = enriched.filter((m) => m.daysUntilExpiry >= 0 && m.daysUntilExpiry <= 30).sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
    const within90 = enriched.filter((m) => m.daysUntilExpiry > 30 && m.daysUntilExpiry <= 90).sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
    const healthy = enriched.filter((m) => m.daysUntilExpiry > 90).sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)

    return [
      { label: 'Expired', color: 'text-red-700', borderColor: 'border-red-300', bgColor: 'bg-red-50', iconColor: 'text-red-500', items: expired },
      { label: 'Expiring within 30 days', color: 'text-amber-700', borderColor: 'border-amber-300', bgColor: 'bg-amber-50', iconColor: 'text-amber-500', items: within30 },
      { label: 'Expiring within 90 days', color: 'text-yellow-700', borderColor: 'border-yellow-300', bgColor: 'bg-yellow-50', iconColor: 'text-yellow-500', items: within90 },
      { label: 'Healthy (90+ days)', color: 'text-emerald-700', borderColor: 'border-emerald-300', bgColor: 'bg-emerald-50', iconColor: 'text-emerald-500', items: healthy },
    ]
  }, [displayMeds])

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Expiry Tracker</h2>
        <p className="text-sm text-muted-foreground">Monitor medication expiration dates grouped by urgency</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {bands.map((band, i) => (
          <Card key={i} className={cn('border bg-white/75 backdrop-blur-xl shadow-sm', band.borderColor)}>
            <CardContent className="p-4 text-center">
              <p className={cn('text-2xl font-bold', band.color)}>{band.items.length}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{band.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <ScrollArea className="h-[520px] pr-2">
        <div className="space-y-6">
          {bands.map((band, bi) => {
            if (band.items.length === 0) return null
            return (
              <div key={bi}>
                <div className="flex items-center gap-2 mb-3">
                  <div className={cn('w-3 h-3 rounded-full', band.bgColor, 'ring-2', band.borderColor)} />
                  <h3 className={cn('text-sm font-semibold', band.color)}>{band.label}</h3>
                  <Badge variant="outline" className={cn('text-[10px] ml-auto', band.borderColor, band.color)}>{band.items.length} items</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {band.items.map((med, mi) => (
                    <Card key={mi} className={cn('border shadow-sm', band.borderColor, 'bg-white/75 backdrop-blur-xl')}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{med.name}</p>
                            <p className="text-xs text-muted-foreground">{med.category}</p>
                          </div>
                          <FiAlertTriangle className={cn('w-4 h-4 shrink-0 ml-2', band.iconColor)} />
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Expiry: <strong className="text-foreground">{med.expiryDate}</strong></span>
                            <span className={cn('font-semibold', band.color)}>
                              {med.daysUntilExpiry < 0 ? `${Math.abs(med.daysUntilExpiry)}d overdue` : `${med.daysUntilExpiry}d left`}
                            </span>
                          </div>
                          <Progress value={med.expiryPct} className="h-1.5" />
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Qty: <strong className="text-foreground">{med.quantity}</strong></span>
                            <span>Batch: <strong className="text-foreground font-mono">{med.batchNumber}</strong></span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}
