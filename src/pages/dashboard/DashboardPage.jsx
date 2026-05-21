import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { format, isToday, isSameDay, startOfDay, subDays, addDays, eachDayOfInterval, startOfMonth, endOfMonth, getDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Calendar, TrendingUp, Users, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { SkeletonCard, SkeletonRow, Skeleton } from '../../components/Skeleton'
import { StatusBadge } from '../../components/StatusBadge'
import { useAppointments, useClients, useServices } from '../../hooks/useStore'
import { formatCurrency } from '../../lib/utils'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.3 } } }

function CountUp({ target, prefix = '', suffix = '' }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let start = 0
    const step = target / 40
    const interval = setInterval(() => {
      start += step
      if (start >= target) { setVal(target); clearInterval(interval) }
      else setVal(Math.floor(start))
    }, 20)
    return () => clearInterval(interval)
  }, [target])
  return <span>{prefix}{typeof target === 'number' && target % 1 !== 0 ? val.toFixed(1) : val}{suffix}</span>
}

function MetricCard({ icon: Icon, label, value, prefix, suffix, change, color }) {
  return (
    <motion.div variants={item}>
      <Card className="relative overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
              <p className="mt-2 text-2xl font-bold">
                <CountUp target={value} prefix={prefix} suffix={suffix} />
              </p>
              {change !== undefined && (
                <p className={`mt-1 text-xs ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {change >= 0 ? '+' : ''}{change}% vs mês anterior
                </p>
              )}
            </div>
            <div className={`rounded-lg p-2.5 ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        </CardContent>
        <div className={`absolute bottom-0 left-0 h-0.5 w-full ${color.replace('bg-', 'bg-').replace('/10', '/40')}`} />
      </Card>
    </motion.div>
  )
}

const CustomTooltip = ({ active, payload, label, isCurrency }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-md">
      <p className="text-muted-foreground text-xs mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-semibold" style={{ color: p.color }}>
          {isCurrency ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  )
}

function MiniCalendar({ appointments }) {
  const [current, setCurrent] = useState(new Date())
  const monthStart = startOfMonth(current)
  const monthEnd = endOfMonth(current)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startWeekday = getDay(monthStart)

  const hasAppointment = (day) => appointments.some(a => {
    const d = new Date(a.datetime)
    return isSameDay(d, day) && a.status !== 'cancelled'
  })

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium capitalize">
          {format(current, 'MMMM yyyy', { locale: ptBR })}
        </span>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCurrent(d => subDays(d, 30))}>
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCurrent(d => addDays(d, 30))}>
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {['D','S','T','Q','Q','S','S'].map((d, i) => (
          <div key={i} className="text-xs text-muted-foreground py-1">{d}</div>
        ))}
        {Array(startWeekday).fill(null).map((_, i) => <div key={`e${i}`} />)}
        {days.map(day => {
          const isT = isToday(day)
          const hasApt = hasAppointment(day)
          return (
            <div
              key={day.toISOString()}
              className={`relative flex flex-col items-center justify-center rounded-md py-1 text-xs transition-colors
                ${isT ? 'bg-primary text-primary-foreground font-semibold' : 'hover:bg-accent text-foreground/80'}`}
            >
              {format(day, 'd')}
              {hasApt && !isT && (
                <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-primary" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const { appointments } = useAppointments()
  const { clients } = useClients()
  const { services } = useServices()

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(t)
  }, [])

  const today = startOfDay(new Date())
  const todayApts = appointments.filter(a => isSameDay(new Date(a.datetime), today) && a.status !== 'cancelled')
  const monthRevenue = appointments
    .filter(a => {
      const d = new Date(a.datetime)
      const now = new Date()
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && a.status === 'completed'
    })
    .reduce((sum, a) => sum + (a.price || 0), 0)

  const weekStart = subDays(today, 7)
  const newClientsThisWeek = clients.filter(c => new Date(c.createdAt) >= weekStart).length

  const totalSlots = 10
  const occupancy = Math.round((todayApts.length / totalSlots) * 100)

  const last30 = eachDayOfInterval({ start: subDays(today, 29), end: today })
  const lineData = last30.map(day => ({
    date: format(day, 'dd/MM'),
    count: appointments.filter(a => isSameDay(new Date(a.datetime), day) && a.status !== 'cancelled').length,
  }))

  const weeks = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4']
  const barData = weeks.map((w, i) => {
    const start = subDays(today, (3 - i) * 7 + 7)
    const end = subDays(today, (3 - i) * 7)
    const revenue = appointments
      .filter(a => {
        const d = new Date(a.datetime)
        return d >= start && d <= end && a.status === 'completed'
      })
      .reduce((s, a) => s + (a.price || 0), 0)
    return { week: w, revenue }
  })

  const upcomingToday = appointments
    .filter(a => isSameDay(new Date(a.datetime), today) && a.status !== 'cancelled')
    .sort((a, b) => new Date(a.datetime) - new Date(b.datetime))
    .slice(0, 5)

  const getClient = (id) => clients.find(c => c.id === id)
  const getService = (id) => services.find(s => s.id === id)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5 space-y-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-48 w-full" />
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-2">
            {[1,2,3,4,5].map(i => <SkeletonRow key={i} />)}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Metrics */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <MetricCard icon={Calendar} label="Agendamentos Hoje" value={todayApts.length} color="bg-primary/10 text-primary" change={12} />
        <MetricCard icon={TrendingUp} label="Faturamento do Mês" value={monthRevenue} prefix="R$ " color="bg-emerald-500/10 text-emerald-400" change={8} />
        <MetricCard icon={Users} label="Novos Clientes" value={newClientsThisWeek} suffix=" esta semana" color="bg-violet-500/10 text-violet-400" change={5} />
        <MetricCard icon={Clock} label="Taxa de Ocupação" value={occupancy} suffix="%" color="bg-amber-500/10 text-amber-400" />
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Agendamentos — últimos 30 dias</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={lineData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} interval={6} />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Faturamento por Semana</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip content={<CustomTooltip isCurrency />} />
                  <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Today + Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Agendamentos de Hoje</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {upcomingToday.length === 0 ? (
                <div className="px-5 pb-5 text-sm text-muted-foreground">Nenhum agendamento para hoje.</div>
              ) : (
                <div className="divide-y divide-border">
                  {upcomingToday.map((apt, i) => {
                    const client = getClient(apt.clientId)
                    const service = getService(apt.serviceId)
                    return (
                      <motion.div
                        key={apt.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.45 + i * 0.06 }}
                        className="flex items-center gap-4 px-5 py-3"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                          style={{ background: `${service?.color}20`, color: service?.color }}>
                          {format(new Date(apt.datetime), 'HH:mm')}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{client?.name || '—'}</p>
                          <p className="text-xs text-muted-foreground truncate">{service?.name || '—'}</p>
                        </div>
                        <StatusBadge status={apt.status} />
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Calendário</CardTitle>
            </CardHeader>
            <CardContent>
              <MiniCalendar appointments={appointments} />
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
