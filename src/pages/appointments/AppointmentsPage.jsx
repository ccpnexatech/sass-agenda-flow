import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Plus, Search, Filter, Check, X, Edit2, CheckCircle, Trash2 } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { Card, CardContent } from '../../components/ui/card'
import { StatusBadge } from '../../components/StatusBadge'
import { SkeletonRow } from '../../components/Skeleton'
import { AppointmentModal } from '../../components/AppointmentModal'
import { useAppointments, useClients, useServices } from '../../hooks/useStore'
import { formatCurrency } from '../../lib/utils'

const PAGE_SIZE = 10

export default function AppointmentsPage() {
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [serviceFilter, setServiceFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const { appointments, confirmAppointment, cancelAppointment, completeAppointment, deleteAppointment } = useAppointments()
  const { clients } = useClients()
  const { services } = useServices()

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350)
    return () => clearTimeout(t)
  }, [])

  const getClient = (id) => clients.find(c => c.id === id)
  const getService = (id) => services.find(s => s.id === id)

  const filtered = useMemo(() => {
    return appointments
      .filter(a => {
        const client = getClient(a.clientId)
        const matchSearch = !search || (client?.name || '').toLowerCase().includes(search.toLowerCase())
        const matchStatus = statusFilter === 'all' || a.status === statusFilter
        const matchService = serviceFilter === 'all' || a.serviceId === serviceFilter
        return matchSearch && matchStatus && matchService
      })
      .sort((a, b) => new Date(b.datetime) - new Date(a.datetime))
  }, [appointments, clients, search, statusFilter, serviceFilter])

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)

  const openEdit = (apt) => { setEditing(apt); setModalOpen(true) }
  const closeModal = () => { setModalOpen(false); setEditing(null) }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Agendamentos</h2>
          <p className="text-sm text-muted-foreground">{filtered.length} resultado{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => { setEditing(null); setModalOpen(true) }}>
          <Plus className="h-4 w-4" /> Novo Agendamento
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por cliente..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1) }}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="confirmed">Confirmado</SelectItem>
            <SelectItem value="pending">Pendente</SelectItem>
            <SelectItem value="cancelled">Cancelado</SelectItem>
            <SelectItem value="completed">Concluído</SelectItem>
          </SelectContent>
        </Select>
        <Select value={serviceFilter} onValueChange={v => { setServiceFilter(v); setPage(1) }}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Serviço" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os serviços</SelectItem>
            {services.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div>{[1,2,3,4,5].map(i => <SkeletonRow key={i} />)}</div>
          ) : paginated.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Filter className="h-10 w-10 mb-3 opacity-30" />
              <p className="text-sm">Nenhum agendamento encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                {/* Desktop header */}
                <thead className="hidden md:table-header-group">
                  <tr className="border-b border-border">
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide w-[280px]">Cliente</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Serviço</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide w-36">Data/Hora</th>
                    <th className="px-4 py-2.5 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide w-28">Valor</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide w-28">Status</th>
                    <th className="px-4 py-2.5 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide w-36">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginated.map((apt, i) => {
                    const client = getClient(apt.clientId)
                    const service = getService(apt.serviceId)
                    return (
                      <motion.tr
                        key={apt.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="group hover:bg-accent/20 transition-colors"
                      >
                        {/* Cliente */}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                              style={{ background: `${service?.color}20`, color: service?.color }}
                            >
                              {(client?.name || '?').split(' ').map(w => w[0]).slice(0, 2).join('')}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{client?.name || '—'}</p>
                              <p className="text-xs text-muted-foreground md:hidden">
                                {service?.name} · {format(new Date(apt.datetime), 'dd/MM HH:mm')}
                              </p>
                            </div>
                          </div>
                        </td>
                        {/* Serviço */}
                        <td className="hidden md:table-cell px-4 py-3.5">
                          <p className="text-sm text-muted-foreground">{service?.name || '—'}</p>
                        </td>
                        {/* Data */}
                        <td className="hidden md:table-cell px-4 py-3.5">
                          <p className="text-sm">{format(new Date(apt.datetime), "dd 'de' MMM", { locale: ptBR })}</p>
                          <p className="text-xs text-muted-foreground">{format(new Date(apt.datetime), 'HH:mm')}</p>
                        </td>
                        {/* Valor */}
                        <td className="hidden md:table-cell px-4 py-3.5 text-right">
                          <p className="text-sm font-medium">{formatCurrency(apt.price || 0)}</p>
                        </td>
                        {/* Status */}
                        <td className="px-4 py-3.5">
                          <StatusBadge status={apt.status} />
                        </td>
                        {/* Ações */}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            {apt.status === 'pending' && (
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-emerald-400 hover:text-emerald-300" onClick={() => confirmAppointment(apt.id)} title="Confirmar">
                                <Check className="h-3.5 w-3.5" />
                              </Button>
                            )}
                            {(apt.status === 'confirmed' || apt.status === 'pending') && (
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-primary hover:text-primary/80" onClick={() => completeAppointment(apt.id)} title="Concluir">
                                <CheckCircle className="h-3.5 w-3.5" />
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(apt)} title="Editar">
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                            {apt.status !== 'cancelled' && (
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive/80" onClick={() => cancelAppointment(apt.id)} title="Cancelar">
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => deleteAppointment(apt.id)} title="Excluir">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Anterior</Button>
          <span className="text-sm text-muted-foreground">{page} / {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Próxima</Button>
        </div>
      )}

      <AppointmentModal open={modalOpen} onClose={closeModal} appointment={editing} />
    </div>
  )
}
