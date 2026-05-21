import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { subDays, subMonths, isWithinInterval, startOfDay, endOfDay, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Download, TrendingUp, Calendar, Users, Star } from 'lucide-react'
import {
  LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Badge } from '../../components/ui/badge'
import { SkeletonCard, Skeleton } from '../../components/Skeleton'
import { useAppointments, useClients, useServices } from '../../hooks/useStore'
import { formatCurrency } from '../../lib/utils'

function MetricCard({ icon: Icon, label, value, sub, color }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
            <p className="mt-2 text-xl font-bold">{value}</p>
            {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
          </div>
          <div className={`rounded-lg p-2.5 ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const PERIOD_OPTS = [
  { value: 'week', label: 'Esta semana' },
  { value: 'month', label: 'Este mês' },
  { value: '3months', label: 'Últimos 3 meses' },
  { value: 'custom', label: 'Personalizado' },
]

const CustomTooltip = ({ active, payload, label, isCurrency }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-md">
      <p className="text-muted-foreground text-xs mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-semibold">
          {isCurrency ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  )
}

export default function ReportsPage() {
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('month')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')

  const { appointments } = useAppointments()
  const { clients } = useClients()
  const { services } = useServices()

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(t)
  }, [])

  const { start, end } = useMemo(() => {
    const now = new Date()
    if (period === 'week') return { start: subDays(now, 7), end: now }
    if (period === 'month') return { start: subDays(now, 30), end: now }
    if (period === '3months') return { start: subMonths(now, 3), end: now }
    if (period === 'custom' && customStart && customEnd) {
      return { start: new Date(customStart), end: new Date(customEnd) }
    }
    return { start: subDays(now, 30), end: now }
  }, [period, customStart, customEnd])

  const filtered = useMemo(() => {
    return appointments.filter(a => {
      const d = new Date(a.datetime)
      return isWithinInterval(d, { start: startOfDay(start), end: endOfDay(end) }) && a.status !== 'cancelled'
    })
  }, [appointments, start, end])

  const completed = filtered.filter(a => a.status === 'completed')
  const totalRevenue = completed.reduce((s, a) => s + (a.price || 0), 0)
  const avgTicket = completed.length ? totalRevenue / completed.length : 0

  const serviceCounts = useMemo(() => {
    const map = {}
    filtered.forEach(a => { map[a.serviceId] = (map[a.serviceId] || 0) + 1 })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [filtered])

  const topService = serviceCounts[0]
  const topServiceName = topService ? (services.find(s => s.id === topService[0])?.name || '—') : '—'

  const clientCounts = useMemo(() => {
    const map = {}
    filtered.forEach(a => { map[a.clientId] = (map[a.clientId] || 0) + 1 })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [filtered])

  const topClient = clientCounts[0]
  const topClientName = topClient ? (clients.find(c => c.id === topClient[0])?.name || '—') : '—'

  const pieData = useMemo(() => {
    return serviceCounts.slice(0, 6).map(([sid, count]) => ({
      name: services.find(s => s.id === sid)?.name || sid,
      value: count,
      color: services.find(s => s.id === sid)?.color || '#6366f1',
    }))
  }, [serviceCounts, services])

  const lineData = useMemo(() => {
    const days = Math.min(Math.ceil((end - start) / 86400000), 60)
    return Array.from({ length: days }, (_, i) => {
      const day = subDays(end, days - 1 - i)
      const rev = completed
        .filter(a => {
          const d = new Date(a.datetime)
          return d.toDateString() === day.toDateString()
        })
        .reduce((s, a) => s + (a.price || 0), 0)
      return { date: format(day, 'dd/MM'), revenue: rev }
    })
  }, [completed, start, end])

  const exportCSV = () => {
    const rows = [
      ['Data', 'Cliente', 'Serviço', 'Valor', 'Status'],
      ...filtered.map(a => [
        format(new Date(a.datetime), 'dd/MM/yyyy HH:mm'),
        clients.find(c => c.id === a.clientId)?.name || '',
        services.find(s => s.id === a.serviceId)?.name || '',
        (a.price || 0).toFixed(2).replace('.', ','),
        a.status,
      ])
    ]
    const csv = rows.map(r => r.join(';')).join('\n')
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `agendaflow_relatorio_${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-7 w-32 skeleton rounded" />
          <div className="h-9 w-40 skeleton rounded-lg" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Relatórios</h2>
        <div className="flex items-center gap-3">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIOD_OPTS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportCSV}>
            <Download className="h-4 w-4" /> Exportar CSV
          </Button>
        </div>
      </div>

      {period === 'custom' && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 items-end">
          <div className="space-y-1.5">
            <Label>Data início</Label>
            <Input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="w-40" />
          </div>
          <div className="space-y-1.5">
            <Label>Data fim</Label>
            <Input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="w-40" />
          </div>
        </motion.div>
      )}

      {/* Metrics */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <MetricCard icon={Calendar} label="Total de Agendamentos" value={filtered.length} sub={`${completed.length} concluídos`} color="bg-primary/10 text-primary" />
        <MetricCard icon={TrendingUp} label="Faturamento Total" value={formatCurrency(totalRevenue)} color="bg-emerald-500/10 text-emerald-400" />
        <MetricCard icon={Star} label="Ticket Médio" value={formatCurrency(avgTicket)} sub={topServiceName} color="bg-violet-500/10 text-violet-400" />
        <MetricCard icon={Users} label="Cliente Top" value={topClientName} sub={topClient ? `${topClient[1]} visitas` : ''} color="bg-amber-500/10 text-amber-400" />
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Evolução do Faturamento</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={lineData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} interval={Math.floor(lineData.length / 5)} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip content={<CustomTooltip isCurrency />} />
                <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Distribuição por Serviço</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length === 0 ? (
              <div className="flex items-center justify-center h-56 text-sm text-muted-foreground">Sem dados neste período</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={3}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(v, name) => [v, name]} />
                  <Legend formatter={(v) => <span className="text-xs text-muted-foreground">{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Detalhamento — {filtered.length} registros</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Data', 'Cliente', 'Serviço', 'Valor', 'Status'].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.slice(0, 20).map(a => {
                  const client = clients.find(c => c.id === a.clientId)
                  const service = services.find(s => s.id === a.serviceId)
                  return (
                    <tr key={a.id} className="hover:bg-accent/30 transition-colors">
                      <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">{format(new Date(a.datetime), 'dd/MM/yy HH:mm')}</td>
                      <td className="px-4 py-2.5 font-medium">{client?.name || '—'}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{service?.name || '—'}</td>
                      <td className="px-4 py-2.5 font-medium">{formatCurrency(a.price || 0)}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant={
                          a.status === 'completed' ? 'secondary' :
                          a.status === 'confirmed' ? 'success' :
                          a.status === 'pending' ? 'warning' : 'destructive'
                        }>
                          {a.status === 'completed' ? 'Concluído' : a.status === 'confirmed' ? 'Confirmado' : a.status === 'pending' ? 'Pendente' : 'Cancelado'}
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filtered.length > 20 && (
              <p className="text-center text-xs text-muted-foreground py-3 border-t border-border">
                Mostrando 20 de {filtered.length} — exporte o CSV para ver todos
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
