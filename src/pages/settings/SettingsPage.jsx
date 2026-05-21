import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { User, Clock, Bell, Palette, CreditCard, LogOut, Check, Upload } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Switch } from '../../components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/tabs'
import { Avatar, AvatarFallback } from '../../components/ui/avatar'
import { Badge } from '../../components/ui/badge'
import { Separator } from '../../components/ui/separator'
import { useUser, useTheme } from '../../hooks/useStore'
import { getInitials } from '../../lib/utils'

const DAYS = [
  { key: 'monday', label: 'Segunda-feira' },
  { key: 'tuesday', label: 'Terça-feira' },
  { key: 'wednesday', label: 'Quarta-feira' },
  { key: 'thursday', label: 'Quinta-feira' },
  { key: 'friday', label: 'Sexta-feira' },
  { key: 'saturday', label: 'Sábado' },
  { key: 'sunday', label: 'Domingo' },
]

function Section({ title, children }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  )
}

function SavedToast({ show }) {
  if (!show) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm shadow-lg"
    >
      <Check className="h-4 w-4 text-emerald-400" />
      Configurações salvas
    </motion.div>
  )
}

export default function SettingsPage() {
  const { user, updateUser } = useUser()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [saved, setSaved] = useState(false)

  const [profile, setProfile] = useState({
    name: user.name, email: user.email, phone: user.phone, business: user.business,
  })

  const [workingHours, setWorkingHours] = useState(user.workingHours)
  const [interval, setIntervalVal] = useState(String(user.interval))
  const [notifications, setNotifications] = useState(user.notifications)

  const showSaved = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const saveProfile = () => {
    updateUser({ ...profile })
    showSaved()
  }

  const saveHours = () => {
    updateUser({ workingHours, interval: Number(interval) })
    showSaved()
  }

  const saveNotifications = () => {
    updateUser({ notifications })
    showSaved()
  }

  const setDay = (key, field, value) => {
    setWorkingHours(prev => ({
      ...prev,
      [key]: { ...prev[key], [field]: value }
    }))
  }

  const handleLogout = () => {
    localStorage.setItem('af_auth', 'false')
    navigate('/login')
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-xl font-bold">Configurações</h2>

      <Tabs defaultValue="profile">
        <TabsList className="mb-6 flex-wrap h-auto gap-1">
          <TabsTrigger value="profile" className="text-xs"><User className="h-3.5 w-3.5 mr-1" />Perfil</TabsTrigger>
          <TabsTrigger value="hours" className="text-xs"><Clock className="h-3.5 w-3.5 mr-1" />Horários</TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs"><Bell className="h-3.5 w-3.5 mr-1" />Notificações</TabsTrigger>
          <TabsTrigger value="appearance" className="text-xs"><Palette className="h-3.5 w-3.5 mr-1" />Aparência</TabsTrigger>
          <TabsTrigger value="plan" className="text-xs"><CreditCard className="h-3.5 w-3.5 mr-1" />Plano</TabsTrigger>
        </TabsList>

        {/* Profile */}
        <TabsContent value="profile">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <Section title="Informações do Perfil">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-lg">{getInitials(profile.name)}</AvatarFallback>
                </Avatar>
                <Button variant="outline" size="sm">
                  <Upload className="h-3.5 w-3.5" /> Alterar foto
                </Button>
              </div>
              <Separator />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Nome</Label>
                  <Input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Telefone</Label>
                  <Input value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Nome do negócio</Label>
                  <Input value={profile.business} onChange={e => setProfile(p => ({ ...p, business: e.target.value }))} />
                </div>
              </div>
              <Button onClick={saveProfile} className="mt-2">Salvar perfil</Button>
            </Section>
          </motion.div>
        </TabsContent>

        {/* Hours */}
        <TabsContent value="hours">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <Section title="Horários de Funcionamento">
              <div className="space-y-3">
                {DAYS.map(({ key, label }) => (
                  <div key={key} className="flex items-center gap-3 flex-wrap">
                    <Switch
                      checked={workingHours[key]?.open || false}
                      onCheckedChange={v => setDay(key, 'open', v)}
                    />
                    <span className="text-sm w-32 shrink-0">{label}</span>
                    {workingHours[key]?.open && (
                      <>
                        <Input
                          type="time"
                          value={workingHours[key]?.start || '09:00'}
                          onChange={e => setDay(key, 'start', e.target.value)}
                          className="w-28"
                        />
                        <span className="text-muted-foreground text-sm">até</span>
                        <Input
                          type="time"
                          value={workingHours[key]?.end || '18:00'}
                          onChange={e => setDay(key, 'end', e.target.value)}
                          className="w-28"
                        />
                      </>
                    )}
                    {!workingHours[key]?.open && (
                      <span className="text-sm text-muted-foreground">Fechado</span>
                    )}
                  </div>
                ))}
              </div>
            </Section>

            <Section title="Intervalo entre Agendamentos">
              <div className="space-y-1.5">
                <Label>Duração do intervalo</Label>
                <Select value={interval} onValueChange={setIntervalVal}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutos</SelectItem>
                    <SelectItem value="30">30 minutos</SelectItem>
                    <SelectItem value="45">45 minutos</SelectItem>
                    <SelectItem value="60">60 minutos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={saveHours}>Salvar horários</Button>
            </Section>
          </motion.div>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Section title="Preferências de Notificação">
              <div className="space-y-4">
                {[
                  { key: 'newAppointment', label: 'Novo agendamento', desc: 'Quando um novo agendamento é criado' },
                  { key: 'cancellation', label: 'Cancelamento', desc: 'Quando um agendamento é cancelado' },
                  { key: 'reminder', label: 'Lembrete', desc: '1 hora antes do agendamento' },
                  { key: 'marketing', label: 'Novidades e promoções', desc: 'Dicas e novidades do AgendaFlow' },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium">{label}</p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <Switch
                      checked={notifications[key] || false}
                      onCheckedChange={v => setNotifications(p => ({ ...p, [key]: v }))}
                    />
                  </div>
                ))}
              </div>
              <Button onClick={saveNotifications} className="mt-2">Salvar notificações</Button>
            </Section>
          </motion.div>
        </TabsContent>

        {/* Appearance */}
        <TabsContent value="appearance">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Section title="Tema da Interface">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Modo {theme === 'dark' ? 'Escuro' : 'Claro'}</p>
                  <p className="text-xs text-muted-foreground">Alterna entre tema escuro e claro</p>
                </div>
                <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                {['dark', 'light'].map(t => (
                  <button
                    key={t}
                    onClick={() => { if (theme !== t) toggleTheme() }}
                    className={`rounded-xl border-2 p-4 text-left transition-colors ${
                      theme === t ? 'border-primary bg-primary/5' : 'border-border hover:border-border/60'
                    }`}
                  >
                    <div className={`mb-2 h-10 rounded-lg ${t === 'dark' ? 'bg-zinc-900' : 'bg-zinc-100'}`} />
                    <p className="text-sm font-medium capitalize">{t === 'dark' ? 'Escuro' : 'Claro'}</p>
                    {theme === t && <Badge variant="default" className="mt-1 text-xs">Ativo</Badge>}
                  </button>
                ))}
              </div>
            </Section>
          </motion.div>
        </TabsContent>

        {/* Plan */}
        <TabsContent value="plan">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <Section title="Plano Atual">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-lg font-bold">Plano Pro</p>
                    <Badge variant="default">Ativo</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">R$ 49/mês · Renova em 15/06/2026</p>
                </div>
                <Button variant="outline" size="sm">Gerenciar</Button>
              </div>
              <Separator />
              <div className="space-y-3">
                {[
                  { label: 'Agendamentos', used: 55, limit: 500 },
                  { label: 'Clientes', used: 22, limit: 200 },
                  { label: 'Serviços', used: 9, limit: 50 },
                ].map(({ label, used, limit }) => (
                  <div key={label} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span>{label}</span>
                      <span className="text-muted-foreground">{used} / {limit}</span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${(used / limit) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            <Separator />

            <Button variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full justify-start" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Sair da conta
            </Button>
          </motion.div>
        </TabsContent>
      </Tabs>

      <SavedToast show={saved} />
    </div>
  )
}
