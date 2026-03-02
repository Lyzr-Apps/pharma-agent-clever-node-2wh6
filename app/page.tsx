'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { FiActivity } from 'react-icons/fi'
import { MdLocalPharmacy } from 'react-icons/md'

import Sidebar, { NavItem } from './sections/Sidebar'
import DashboardSection from './sections/DashboardSection'
import InventoryBrowserSection from './sections/InventoryBrowserSection'
import ExpiryTrackerSection from './sections/ExpiryTrackerSection'
import ChatPanel from './sections/ChatPanel'

// --- Types ---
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

interface AgentResult {
  message: string
  medications: Medication[]
  alerts: Alert[]
  reorderSuggestions: { medication: string; currentQuantity: number; reorderLevel: number; suggestedQuantity: number; supplier: string }[]
  summary: Summary
}

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Main Page ---
export default function Page() {
  const [activeNav, setActiveNav] = useState<NavItem>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [useSample, setUseSample] = useState(false)
  const [sessionId, setSessionId] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Agent response state
  const [medications, setMedications] = useState<Medication[]>([])
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [summary, setSummary] = useState<Summary>({ totalItems: 0, lowStockCount: 0, expiringCount: 0, healthyCount: 0 })

  useEffect(() => {
    setSessionId(`session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`)
  }, [])

  const handleAgentResponse = useCallback((data: AgentResult) => {
    setActiveAgentId('69a581a191a64f9e9758fb63')
    if (Array.isArray(data.medications) && data.medications.length > 0) {
      setMedications(data.medications)
    }
    if (Array.isArray(data.alerts) && data.alerts.length > 0) {
      setAlerts(data.alerts)
    }
    if (data.summary && (data.summary.totalItems > 0 || data.summary.lowStockCount > 0)) {
      setSummary(data.summary)
    }
    setTimeout(() => setActiveAgentId(null), 2000)
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans" style={{ letterSpacing: '-0.01em', lineHeight: '1.55', background: 'linear-gradient(135deg, hsl(160 40% 94%) 0%, hsl(180 35% 93%) 30%, hsl(160 35% 95%) 60%, hsl(140 40% 94%) 100%)' }}>
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <Sidebar activeNav={activeNav} onNavChange={setActiveNav} collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed((p) => !p)} />

          {/* Main content area */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* Top bar */}
            <header className="shrink-0 flex items-center justify-between px-6 py-3 border-b border-border/40 bg-white/50 backdrop-blur-xl">
              <div>
                <h1 className="text-lg font-semibold tracking-tight">
                  {activeNav === 'dashboard' && 'Dashboard'}
                  {activeNav === 'inventory' && 'Inventory Browser'}
                  {activeNav === 'expiry' && 'Expiry Tracker'}
                </h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Sample Data</span>
                  <Switch checked={useSample} onCheckedChange={setUseSample} />
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-secondary/50 border border-border/30">
                  <div className={cn('w-2 h-2 rounded-full transition-colors', activeAgentId ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground/30')} />
                  <span className="text-[11px] text-muted-foreground">
                    {activeAgentId ? 'Agent active' : 'Agent idle'}
                  </span>
                </div>
              </div>
            </header>

            {/* Content + Chat split */}
            <div className="flex-1 flex overflow-hidden">
              {/* Main section area */}
              <div className="flex-1 overflow-y-auto p-6 min-w-0">
                {activeNav === 'dashboard' && (
                  <DashboardSection medications={medications} alerts={alerts} summary={summary} useSample={useSample} />
                )}
                {activeNav === 'inventory' && (
                  <InventoryBrowserSection medications={medications} useSample={useSample} />
                )}
                {activeNav === 'expiry' && (
                  <ExpiryTrackerSection medications={medications} useSample={useSample} />
                )}

                {/* Agent info card */}
                <Card className="mt-6 border-border/40 bg-white/60 backdrop-blur-xl shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <MdLocalPharmacy className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Inventory Assistant Agent</span>
                          <Badge variant="outline" className={cn('text-[10px]', activeAgentId ? 'border-emerald-300 text-emerald-600' : 'border-border text-muted-foreground')}>
                            <FiActivity className="w-2.5 h-2.5 mr-1" />
                            {activeAgentId ? 'Active' : 'Idle'}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">Answers queries about stock levels, expiry tracking, and reorder recommendations</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Chat panel - persistent right side */}
              <div className="w-[340px] shrink-0 h-full">
                <ChatPanel onAgentResponse={handleAgentResponse} sessionId={sessionId} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
