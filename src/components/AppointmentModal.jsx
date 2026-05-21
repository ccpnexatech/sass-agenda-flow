import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { useClients, useServices, useAppointments } from '../hooks/useStore'
import { formatCurrency } from '../lib/utils'

const EMPTY = { clientId: '', serviceId: '', date: '', time: '', notes: '' }

export function AppointmentModal({ open, onClose, appointment }) {
  const { clients } = useClients()
  const { services } = useServices()
  const { addAppointment, updateAppointment } = useAppointments()

  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  const activeClients = clients.filter(c => c.active)
  const activeServices = services.filter(s => s.active)
  const selectedService = activeServices.find(s => s.id === form.serviceId)

  useEffect(() => {
    if (appointment) {
      const d = new Date(appointment.datetime)
      setForm({
        clientId: appointment.clientId,
        serviceId: appointment.serviceId,
        date: format(d, 'yyyy-MM-dd'),
        time: format(d, 'HH:mm'),
        notes: appointment.notes || '',
      })
    } else {
      setForm(EMPTY)
    }
    setErrors({})
  }, [appointment, open])

  const validate = () => {
    const e = {}
    if (!form.clientId) e.clientId = 'Selecione um cliente'
    if (!form.serviceId) e.serviceId = 'Selecione um serviço'
    if (!form.date) e.date = 'Informe a data'
    if (!form.time) e.time = 'Informe o horário'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const datetime = new Date(`${form.date}T${form.time}`).toISOString()
    const service = activeServices.find(s => s.id === form.serviceId)

    if (appointment) {
      updateAppointment(appointment.id, { ...form, datetime, price: service?.price })
    } else {
      addAppointment({ ...form, datetime, price: service?.price })
    }
    onClose()
  }

  const set = (field) => (val) => setForm(prev => ({ ...prev, [field]: val }))

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{appointment ? 'Editar Agendamento' : 'Novo Agendamento'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label>Cliente</Label>
            <Select value={form.clientId} onValueChange={set('clientId')}>
              <SelectTrigger className={errors.clientId ? 'border-destructive' : ''}>
                <SelectValue placeholder="Selecionar cliente..." />
              </SelectTrigger>
              <SelectContent>
                {activeClients.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.clientId && <p className="text-xs text-destructive">{errors.clientId}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Serviço</Label>
            <Select value={form.serviceId} onValueChange={set('serviceId')}>
              <SelectTrigger className={errors.serviceId ? 'border-destructive' : ''}>
                <SelectValue placeholder="Selecionar serviço..." />
              </SelectTrigger>
              <SelectContent>
                {activeServices.map(s => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} — {formatCurrency(s.price)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.serviceId && <p className="text-xs text-destructive">{errors.serviceId}</p>}
          </div>

          {selectedService && (
            <div className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
              Duração: {selectedService.duration} min · Valor: {formatCurrency(selectedService.price)}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Data</Label>
              <Input
                type="date"
                value={form.date}
                onChange={e => set('date')(e.target.value)}
                className={errors.date ? 'border-destructive' : ''}
              />
              {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Horário</Label>
              <Input
                type="time"
                value={form.time}
                onChange={e => set('time')(e.target.value)}
                className={errors.time ? 'border-destructive' : ''}
              />
              {errors.time && <p className="text-xs text-destructive">{errors.time}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Observações</Label>
            <Textarea
              placeholder="Observações opcionais..."
              value={form.notes}
              onChange={e => set('notes')(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter className="gap-2 mt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit">{appointment ? 'Salvar' : 'Criar Agendamento'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
