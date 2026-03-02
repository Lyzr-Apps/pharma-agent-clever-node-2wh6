'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { FiSend, FiPackage, FiAlertTriangle, FiActivity } from 'react-icons/fi'
import { RiMedicineBottleLine } from 'react-icons/ri'
import { MdLocalPharmacy } from 'react-icons/md'

const AGENT_ID = '69a581a191a64f9e9758fb63'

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

interface ReorderSuggestion {
  medication: string
  currentQuantity: number
  reorderLevel: number
  suggestedQuantity: number
  supplier: string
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
  reorderSuggestions: ReorderSuggestion[]
  summary: Summary
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  data?: AgentResult | null
  timestamp: Date
}

interface ChatPanelProps {
  onAgentResponse: (data: AgentResult) => void
  sessionId: string
}

const QUICK_QUERIES = [
  "What's the stock level of Amoxicillin?",
  'Which drugs expire this month?',
  'Generate a reorder list',
]

function parseAgentResponse(result: any): AgentResult | null {
  if (!result?.success) return null
  const data = result?.response?.result || {}
  return {
    message: data.message || '',
    medications: Array.isArray(data.medications) ? data.medications : [],
    alerts: Array.isArray(data.alerts) ? data.alerts : [],
    reorderSuggestions: Array.isArray(data.reorderSuggestions) ? data.reorderSuggestions : [],
    summary: {
      totalItems: data.summary?.totalItems ?? 0,
      lowStockCount: data.summary?.lowStockCount ?? 0,
      expiringCount: data.summary?.expiringCount ?? 0,
      healthyCount: data.summary?.healthyCount ?? 0,
    },
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-xs mt-2 mb-0.5">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-sm mt-2 mb-0.5">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-sm mt-2 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-3 list-disc text-xs">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-3 list-decimal text-xs">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-0.5" />
        return <p key={i} className="text-xs leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function statusBadgeClass(status: string) {
  if (status === 'in_stock') return 'bg-emerald-100 text-emerald-700'
  if (status === 'low_stock') return 'bg-amber-100 text-amber-700'
  if (status === 'out_of_stock') return 'bg-red-100 text-red-700'
  return 'bg-gray-100 text-gray-700'
}

function severityClass(severity: string) {
  if (severity === 'critical') return 'bg-red-100 text-red-700 border-red-200'
  if (severity === 'warning') return 'bg-amber-100 text-amber-700 border-amber-200'
  return 'bg-blue-100 text-blue-700 border-blue-200'
}

function AgentResponseRenderer({ data }: { data: AgentResult }) {
  return (
    <div className="space-y-3">
      {data.message && <div className="text-xs">{renderMarkdown(data.message)}</div>}

      {data.summary && (data.summary.totalItems > 0 || data.summary.lowStockCount > 0) && (
        <div className="grid grid-cols-2 gap-1.5">
          <div className="bg-primary/10 rounded-lg p-2 text-center">
            <p className="text-sm font-bold text-primary">{data.summary.totalItems}</p>
            <p className="text-[10px] text-muted-foreground">Total</p>
          </div>
          <div className="bg-orange-100 rounded-lg p-2 text-center">
            <p className="text-sm font-bold text-orange-600">{data.summary.lowStockCount}</p>
            <p className="text-[10px] text-muted-foreground">Low Stock</p>
          </div>
          <div className="bg-amber-100 rounded-lg p-2 text-center">
            <p className="text-sm font-bold text-amber-600">{data.summary.expiringCount}</p>
            <p className="text-[10px] text-muted-foreground">Expiring</p>
          </div>
          <div className="bg-emerald-100 rounded-lg p-2 text-center">
            <p className="text-sm font-bold text-emerald-600">{data.summary.healthyCount}</p>
            <p className="text-[10px] text-muted-foreground">Healthy</p>
          </div>
        </div>
      )}

      {data.medications.length > 0 && (
        <div className="border border-border/40 rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border/30">
                <TableHead className="text-[10px] py-1.5 px-2">Name</TableHead>
                <TableHead className="text-[10px] py-1.5 px-2 text-center">Qty</TableHead>
                <TableHead className="text-[10px] py-1.5 px-2 text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.medications.slice(0, 6).map((med, i) => (
                <TableRow key={i} className="border-border/20">
                  <TableCell className="text-[11px] py-1.5 px-2 font-medium">{med.name}</TableCell>
                  <TableCell className="text-[11px] py-1.5 px-2 text-center">{med.quantity}</TableCell>
                  <TableCell className="text-right py-1.5 px-2">
                    <Badge variant="outline" className={cn('text-[9px] px-1.5 py-0', statusBadgeClass(med.status))}>
                      {med.status === 'in_stock' ? 'OK' : med.status === 'low_stock' ? 'Low' : 'Out'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {data.alerts.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Alerts</p>
          {data.alerts.slice(0, 4).map((alert, i) => (
            <div key={i} className={cn('p-2 rounded-lg border text-[11px]', severityClass(alert.severity))}>
              <div className="flex items-center justify-between">
                <span className="font-medium">{alert.medication}</span>
                <FiAlertTriangle className="w-3 h-3" />
              </div>
              <p className="opacity-80 mt-0.5 leading-snug">{alert.message}</p>
            </div>
          ))}
        </div>
      )}

      {data.reorderSuggestions.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Reorder Suggestions</p>
          <div className="border border-border/40 rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-border/30">
                  <TableHead className="text-[10px] py-1.5 px-2">Medication</TableHead>
                  <TableHead className="text-[10px] py-1.5 px-2 text-center">Suggested Qty</TableHead>
                  <TableHead className="text-[10px] py-1.5 px-2 text-right">Supplier</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.reorderSuggestions.map((r, i) => (
                  <TableRow key={i} className="border-border/20">
                    <TableCell className="text-[11px] py-1.5 px-2 font-medium">{r.medication}</TableCell>
                    <TableCell className="text-[11px] py-1.5 px-2 text-center font-semibold text-primary">{r.suggestedQuantity}</TableCell>
                    <TableCell className="text-[11px] py-1.5 px-2 text-right text-muted-foreground">{r.supplier || 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ChatPanel({ onAgentResponse, sessionId }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: text.trim(), timestamp: new Date() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const result = await callAIAgent(text.trim(), AGENT_ID, { session_id: sessionId })
      const parsed = parseAgentResponse(result)

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: parsed?.message || result?.response?.message || 'I processed your request.',
        data: parsed,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMsg])

      if (parsed) {
        onAgentResponse(parsed)
      }
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMsg])
    } finally {
      setLoading(false)
    }
  }, [loading, sessionId, onAgentResponse])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="h-full flex flex-col border-l border-border/50 bg-white/60 backdrop-blur-2xl">
      <div className="px-4 py-3 border-b border-border/40 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <RiMedicineBottleLine className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Inventory Assistant</h3>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] text-muted-foreground">Online</span>
            </div>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-3">
              <MdLocalPharmacy className="w-6 h-6 text-primary" />
            </div>
            <h4 className="text-sm font-semibold mb-1">PharmAssist AI</h4>
            <p className="text-xs text-muted-foreground mb-4 leading-relaxed">Ask about stock levels, expiring medications, or get reorder recommendations.</p>
            <div className="space-y-1.5 w-full">
              {QUICK_QUERIES.map((q, i) => (
                <button key={i} onClick={() => sendMessage(q)} className="w-full text-left text-xs px-3 py-2.5 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors text-foreground border border-border/30">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
            <div className={cn('max-w-[88%] rounded-2xl px-3.5 py-2.5', msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-md' : 'bg-secondary/60 text-foreground rounded-bl-md border border-border/30')}>
              {msg.role === 'assistant' && msg.data ? (
                <AgentResponseRenderer data={msg.data} />
              ) : (
                <p className="text-xs leading-relaxed">{msg.text}</p>
              )}
              <p className={cn('text-[9px] mt-1.5 opacity-50', msg.role === 'user' ? 'text-right' : 'text-left')}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-secondary/60 rounded-2xl rounded-bl-md px-4 py-3 border border-border/30">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.15s' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.3s' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="px-3 py-3 border-t border-border/40 shrink-0">
        <div className="flex items-center gap-2">
          <Input placeholder="Ask about inventory..." value={input} onChange={(e) => setInput(e.target.value)} disabled={loading} className="flex-1 text-xs bg-secondary/30 border-border/50 rounded-xl" />
          <Button type="submit" size="sm" disabled={loading || !input.trim()} className="rounded-xl px-3 h-9 shrink-0">
            <FiSend className="w-3.5 h-3.5" />
          </Button>
        </div>
      </form>
    </div>
  )
}
