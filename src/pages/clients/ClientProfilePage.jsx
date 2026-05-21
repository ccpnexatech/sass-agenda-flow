import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowLeft, Phone, Mail, Calendar, Clock } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { Avatar, AvatarFallback } from '../../components/ui/avatar'
import { StatusBadge } from '../../components/StatusBadge'
import { useClients, useAppointments, useServices } from '../../hooks/useStore'
import { getInitials, formatCurrency } from '../../lib/utils'

export default function ClientProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { clients } = useClients()
  const { appointments } = useAppointments()
  const { services } = useServices()

  const client = clients.find(c => c.id === id)
  if (!client) return (
    <div className="text-center py-20 text-muted-foreground">
      <p>Cliente não encontrado.</p>
      <Button variant="link" onClick={() => navigate('/clients')}>Voltar</Button>
    </div>
  )

  const clientApts = appointments
    .filter(a => a.clientId === id)
    .sort((a, b) => new Date(b.datetime) - new Date(a.datetime))

  const totalRevenue = clientApts
    .filter(a => a.status === 'completed')
    .reduce((s, a) => s + (a.price || 0), 0)

  const getService = (sid) => services.find(s => s.id === sid)

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/clients')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-xl font-bold">Perfil do Cliente</h2>
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-5">
              <Avatar className="h-16 w-16 text-lg">
                <AvatarFallback className="text-lg">{getInitials(client.name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="text-xl font-semibold">{client.name}</h3>
                  <Badge variant={client.active ? 'success' : 'outline'}>
                    {client.active ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" />
                    {client.phone}
                  </div>
                  {client.email && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-3.5 w-3.5" />
                      {client.email}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    Cliente desde {format(new Date(client.createdAt), "MMM 'de' yyyy", { locale: ptBR })}
                  </div>
                </div>
                {client.notes && (
                  <p className="mt-3 text-sm text-muted-foreground border-t border-border pt-3">{client.notes}</p>
                )}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-5">
              <div className="text-center">
                <p className="text-2xl font-bold">{clientApts.length}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Total de agend.</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{clientApts.filter(a => a.status === 'completed').length}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Concluídos</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-emerald-400">{formatCurrency(totalRevenue)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Faturamento total</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Histórico de Agendamentos</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {clientApts.length === 0 ? (
            <div className="px-5 pb-5 text-sm text-muted-foreground">Nenhum agendamento registrado.</div>
          ) : (
            <div className="divide-y divide-border">
              {clientApts.map((apt, i) => {
                const service = getService(apt.serviceId)
                return (
                  <motion.div
                    key={apt.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-4 px-5 py-3.5"
                  >
                    <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: `${service?.color}20`, color: service?.color }}>
                      <Clock className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{service?.name || '—'}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(apt.datetime), "dd 'de' MMMM yyyy 'às' HH:mm", { locale: ptBR })}
                      </p>
                      {apt.notes && <p className="text-xs text-muted-foreground italic mt-0.5">{apt.notes}</p>}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-medium">{formatCurrency(apt.price || 0)}</p>
                      <StatusBadge status={apt.status} />
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
