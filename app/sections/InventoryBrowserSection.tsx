'use client'

import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import { FiSearch, FiFilter, FiPackage, FiChevronDown, FiChevronRight } from 'react-icons/fi'
import { MdOutlineInventory } from 'react-icons/md'

interface Medication {
  name: string
  category: string
  quantity: number
  reorderLevel: number
  expiryDate: string
  status: string
  batchNumber: string
}

interface InventoryBrowserSectionProps {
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

const CATEGORIES = ['All', 'Antibiotics', 'Analgesics', 'Cardiovascular', 'Endocrine', 'Gastrointestinal', 'Antihistamines', 'Respiratory']
const STATUSES = ['All', 'in_stock', 'low_stock', 'out_of_stock']

function statusBadge(status: string) {
  if (status === 'in_stock') return { label: 'In Stock', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' }
  if (status === 'low_stock') return { label: 'Low Stock', className: 'bg-amber-100 text-amber-700 border-amber-200' }
  if (status === 'out_of_stock') return { label: 'Out of Stock', className: 'bg-red-100 text-red-700 border-red-200' }
  return { label: status, className: 'bg-gray-100 text-gray-700 border-gray-200' }
}

export default function InventoryBrowserSection({ medications, useSample }: InventoryBrowserSectionProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')
  const [expandedRow, setExpandedRow] = useState<string | null>(null)

  const displayMeds = useSample ? DEMO_MEDICATIONS : (medications.length > 0 ? medications : DEMO_MEDICATIONS)

  const filtered = useMemo(() => {
    return displayMeds.filter((m) => {
      const matchSearch = !search || m.name.toLowerCase().includes(search.toLowerCase()) || m.batchNumber.toLowerCase().includes(search.toLowerCase())
      const matchCategory = category === 'All' || m.category === category
      const matchStatus = status === 'All' || m.status === status
      return matchSearch && matchCategory && matchStatus
    })
  }, [displayMeds, search, category, status])

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Inventory Browser</h2>
        <p className="text-sm text-muted-foreground">Search, filter, and manage medication inventory</p>
      </div>

      <Card className="border-border/40 bg-white/75 backdrop-blur-xl shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="relative flex-1 w-full sm:max-w-sm">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search medication or batch..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-secondary/30 border-border/50" />
            </div>
            <div className="flex items-center gap-2">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-[160px] bg-secondary/30 border-border/50">
                  <FiFilter className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-[140px] bg-secondary/30 border-border/50">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{s === 'All' ? 'All Status' : statusBadge(s).label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <ScrollArea className="h-[520px]">
            <Table>
              <TableHeader>
                <TableRow className="border-border/30 hover:bg-transparent">
                  <TableHead className="w-8"></TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Medication</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Category</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Batch No.</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-muted-foreground tracking-wider text-center">Qty</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-muted-foreground tracking-wider text-center">Reorder Lvl</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Expiry</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-muted-foreground tracking-wider text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-40 text-center">
                      <div className="flex flex-col items-center text-muted-foreground">
                        <MdOutlineInventory className="w-8 h-8 mb-2 opacity-40" />
                        <p className="text-sm">No medications found</p>
                        <p className="text-xs opacity-60">Try adjusting your filters</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((med) => {
                    const badge = statusBadge(med.status)
                    const isExpanded = expandedRow === med.batchNumber
                    const stockPct = med.reorderLevel > 0 ? Math.min(100, Math.round((med.quantity / (med.reorderLevel * 2)) * 100)) : 0
                    return (
                      <TableRow key={med.batchNumber} className={cn('cursor-pointer border-border/20 transition-colors', isExpanded && 'bg-secondary/30')} onClick={() => setExpandedRow(isExpanded ? null : med.batchNumber)}>
                        <TableCell className="w-8 pr-0">
                          {isExpanded ? <FiChevronDown className="w-3.5 h-3.5 text-muted-foreground" /> : <FiChevronRight className="w-3.5 h-3.5 text-muted-foreground" />}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{med.name}</p>
                            {isExpanded && (
                              <div className="mt-2 space-y-2 text-xs text-muted-foreground">
                                <div className="flex items-center gap-4">
                                  <span>Supplier: <strong className="text-foreground">PharmaCo Dist.</strong></span>
                                  <span>Last Reorder: <strong className="text-foreground">2 weeks ago</strong></span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span>Stock Level:</span>
                                  <Progress value={stockPct} className="h-1.5 w-24" />
                                  <span className="text-foreground font-medium">{stockPct}%</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{med.category}</TableCell>
                        <TableCell className="text-sm font-mono text-xs text-muted-foreground">{med.batchNumber}</TableCell>
                        <TableCell className="text-center">
                          <span className={cn('text-sm font-semibold', med.quantity === 0 ? 'text-red-600' : med.quantity <= med.reorderLevel ? 'text-amber-600' : 'text-foreground')}>{med.quantity}</span>
                        </TableCell>
                        <TableCell className="text-center text-sm text-muted-foreground">{med.reorderLevel}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{med.expiryDate}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline" className={cn('text-[10px] font-medium', badge.className)}>{badge.label}</Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </ScrollArea>
          <div className="flex items-center justify-between pt-3 border-t border-border/30 mt-2">
            <p className="text-xs text-muted-foreground">{filtered.length} of {displayMeds.length} medications</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
