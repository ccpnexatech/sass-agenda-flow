import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit2, Trash2, Scissors, Clock, DollarSign, ToggleLeft, ToggleRight } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Textarea } from '../../components/ui/textarea'
import { Badge } from '../../components/ui/badge'
import { Card, CardContent } from '../../components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog'
import { SkeletonCard } from '../../components/Skeleton'
import { useServices } from '../../hooks/useStore'
import { formatCurrency } from '../../lib/utils'

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#14b8a6', '#f59e0b', '#06b6d4', '#22c55e', '#f97316', '#ef4444']
const EMPTY = { name: '', description: '', duration: '60', price: '', color: '#6366f1' }

function ServiceModal({ open, onClose, service }) {
  const { addService, updateService } = useServices()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setForm(service ? {
      name: service.name,
      description: service.description || '',
      duration: String(service.duration),
      price: String(service.price),
      color: service.color,
    } : EMPTY)
    setErrors({})
  }, [service, open])

  const set = (f) => (e) => {
    const v = typeof e === 'string' ? e : e.target.value
    setForm(p => ({ ...p, [f]: v }))
    setErrors(p => ({ ...p, [f]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Nome obrigatório'
    if (!form.duration || isNaN(Number(form.duration))) e.duration = 'Duração inválida'
    if (!form.price || isNaN(Number(form.price))) e.price = 'Preço inválido'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const data = { ...form, duration: Number(form.duration), price: Number(form.price) }
    if (service) updateService(service.id, data)
    else addService(data)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{service ? 'Editar Serviço' : 'Novo Serviço'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label>Nome</Label>
            <Input value={form.name} onChange={set('name')} placeholder="Ex: Corte de Cabelo" className={errors.name ? 'border-destructive' : ''} />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Descrição</Label>
            <Textarea value={form.description} onChange={set('description')} placeholder="Descrição do serviço..." rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Duração (min)</Label>
              <Input type="number" min="1" value={form.duration} onChange={set('duration')} placeholder="60" className={errors.duration ? 'border-destructive' : ''} />
              {errors.duration && <p className="text-xs text-destructive">{errors.duration}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Preço (R$)</Label>
              <Input type="number" min="0" step="0.01" value={form.price} onChange={set('price')} placeholder="0,00" className={errors.price ? 'border-destructive' : ''} />
              {errors.price && <p className="text-xs text-destructive">{errors.price}</p>}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Cor de identificação</Label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => set('color')(c)}
                  className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110"
                  style={{ background: c, borderColor: form.color === c ? 'white' : 'transparent' }}
                />
              ))}
            </div>
          </div>
          <DialogFooter className="gap-2 mt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit">{service ? 'Salvar' : 'Criar Serviço'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }

export default function ServicesPage() {
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const { services, deleteService, toggleService } = useServices()

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350)
    return () => clearTimeout(t)
  }, [])

  const openEdit = (s) => { setEditing(s); setModalOpen(true) }
  const closeModal = () => { setModalOpen(false); setEditing(null) }

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="flex justify-between items-center">
          <div className="space-y-1"><div className="h-6 w-24 skeleton rounded" /><div className="h-4 w-16 skeleton rounded mt-1" /></div>
          <div className="h-9 w-36 skeleton rounded-lg" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1,2,3,4,5,6,7,8].map(i => <SkeletonCard key={i} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Serviços</h2>
          <p className="text-sm text-muted-foreground">{services.length} serviço{services.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => { setEditing(null); setModalOpen(true) }}>
          <Plus className="h-4 w-4" /> Novo Serviço
        </Button>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        {services.map(service => (
          <motion.div key={service.id} variants={item}>
            <Card className={`relative overflow-hidden transition-opacity ${!service.active ? 'opacity-60' : ''}`}>
              <div className="absolute top-0 left-0 right-0 h-1" style={{ background: service.color }} />
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: `${service.color}20` }}>
                    <Scissors className="h-5 w-5" style={{ color: service.color }} />
                  </div>
                  <Badge variant={service.active ? 'success' : 'outline'} className="text-xs">
                    {service.active ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>

                <h3 className="font-semibold text-sm mb-1">{service.name}</h3>
                {service.description && (
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{service.description}</p>
                )}

                <div className="flex items-center gap-3 text-sm mb-4">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {service.duration}min
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-emerald-400">
                    <DollarSign className="h-3.5 w-3.5" />
                    {formatCurrency(service.price)}
                  </span>
                </div>

                <div className="flex items-center gap-1 pt-3 border-t border-border">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(service)} title="Editar">
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost" size="icon" className="h-7 w-7"
                    onClick={() => toggleService(service.id)}
                    title={service.active ? 'Desativar' : 'Ativar'}
                  >
                    {service.active ? <ToggleRight className="h-3.5 w-3.5 text-primary" /> : <ToggleLeft className="h-3.5 w-3.5 text-muted-foreground" />}
                  </Button>
                  <Button
                    variant="ghost" size="icon" className="h-7 w-7 ml-auto text-muted-foreground hover:text-destructive"
                    onClick={() => deleteService(service.id)} title="Excluir"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <ServiceModal open={modalOpen} onClose={closeModal} service={editing} />
    </div>
  )
}
