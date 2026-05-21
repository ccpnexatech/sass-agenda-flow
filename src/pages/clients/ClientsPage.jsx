import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { Plus, Search, Edit2, Trash2, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { Badge } from '../../components/ui/badge'
import { Card, CardContent } from '../../components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog'
import { Label } from '../../components/ui/label'
import { Textarea } from '../../components/ui/textarea'
import { Avatar, AvatarFallback } from '../../components/ui/avatar'
import { SkeletonRow } from '../../components/Skeleton'
import { useClients, useAppointments } from '../../hooks/useStore'
import { getInitials, formatPhone } from '../../lib/utils'

const EMPTY = { name: '', phone: '', email: '', notes: '' }

function ClientModal({ open, onClose, client }) {
  const { addClient, updateClient } = useClients()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setForm(client ? { name: client.name, phone: client.phone, email: client.email, notes: client.notes || '' } : EMPTY)
    setErrors({})
  }, [client, open])

  const set = (f) => (e) => {
    setForm(p => ({ ...p, [f]: e.target.value }))
    setErrors(p => ({ ...p, [f]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Nome obrigatório'
    if (!form.phone.trim()) e.phone = 'Telefone obrigatório'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    if (client) updateClient(client.id, form)
    else addClient(form)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{client ? 'Editar Cliente' : 'Novo Cliente'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label>Nome</Label>
            <Input value={form.name} onChange={set('name')} placeholder="Nome completo" className={errors.name ? 'border-destructive' : ''} />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Telefone</Label>
            <Input value={form.phone} onChange={set('phone')} placeholder="(11) 99999-9999" className={errors.phone ? 'border-destructive' : ''} />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input type="email" value={form.email} onChange={set('email')} placeholder="cliente@email.com" />
          </div>
          <div className="space-y-1.5">
            <Label>Observações</Label>
            <Textarea value={form.notes} onChange={set('notes')} placeholder="Observações sobre o cliente..." rows={3} />
          </div>
          <DialogFooter className="gap-2 mt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit">{client ? 'Salvar' : 'Criar Cliente'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function ClientsPage() {
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const { clients, deleteClient } = useClients()
  const { appointments } = useAppointments()
  const navigate = useNavigate()

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350)
    return () => clearTimeout(t)
  }, [])

  const clientsWithStats = useMemo(() => {
    return clients.map(c => {
      const clientApts = appointments.filter(a => a.clientId === c.id && a.status !== 'cancelled')
      const lastApt = clientApts.sort((a, b) => new Date(b.datetime) - new Date(a.datetime))[0]
      return { ...c, totalAppointments: clientApts.length, lastAppointment: lastApt?.datetime }
    })
  }, [clients, appointments])

  const filtered = useMemo(() => {
    return clientsWithStats
      .filter(c => {
        const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase())
        const matchStatus = statusFilter === 'all' || (statusFilter === 'active' ? c.active : !c.active)
        return matchSearch && matchStatus
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [clientsWithStats, search, statusFilter])

  const openEdit = (c) => { setEditing(c); setModalOpen(true) }
  const closeModal = () => { setModalOpen(false); setEditing(null) }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Clientes</h2>
          <p className="text-sm text-muted-foreground">{filtered.length} cliente{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => { setEditing(null); setModalOpen(true) }}>
          <Plus className="h-4 w-4" /> Novo Cliente
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar cliente..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="active">Ativos</SelectItem>
            <SelectItem value="inactive">Inativos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div>{[1,2,3,4,5].map(i => <SkeletonRow key={i} />)}</div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Users className="h-10 w-10 mb-3 opacity-30" />
              <p className="text-sm">Nenhum cliente encontrado</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((client, i) => (
                <motion.div
                  key={client.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-4 px-4 py-3.5 hover:bg-accent/30 transition-colors"
                >
                  <Avatar
                    className="h-10 w-10 shrink-0 cursor-pointer"
                    onClick={() => navigate(`/clients/${client.id}`)}
                  >
                    <AvatarFallback>{getInitials(client.name)}</AvatarFallback>
                  </Avatar>
                  <div
                    className="flex-1 min-w-0 cursor-pointer"
                    onClick={() => navigate(`/clients/${client.id}`)}
                  >
                    <p className="text-sm font-medium truncate">{client.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{client.phone}</p>
                  </div>
                  <div className="hidden sm:block text-right shrink-0">
                    <p className="text-sm font-medium">{client.totalAppointments} agend.</p>
                    <p className="text-xs text-muted-foreground">
                      {client.lastAppointment
                        ? `Último: ${format(new Date(client.lastAppointment), "dd/MM/yy")}`
                        : 'Sem histórico'}
                    </p>
                  </div>
                  <Badge variant={client.active ? 'success' : 'outline'} className="shrink-0">
                    {client.active ? 'Ativo' : 'Inativo'}
                  </Badge>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(client)} title="Editar">
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => deleteClient(client.id)} title="Excluir">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ClientModal open={modalOpen} onClose={closeModal} client={editing} />
    </div>
  )
}
