import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { DEMO_USER } from '../../data/seed'

export default function LoginPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: 'demo@agendaflow.com', password: 'demo1234' })
  const [errors, setErrors] = useState({})
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (f) => (e) => {
    setForm(p => ({ ...p, [f]: e.target.value }))
    setErrors(p => ({ ...p, [f]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.email.includes('@')) e.email = 'Email inválido'
    if (form.password.length < 6) e.password = 'Mínimo 6 caracteres'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return

    setLoading(true)
    await new Promise(r => setTimeout(r, 900))

    if (form.email === DEMO_USER.email && form.password === DEMO_USER.password) {
      localStorage.setItem('af_auth', 'true')
      navigate('/dashboard')
    } else {
      setErrors({ password: 'Email ou senha incorretos' })
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-1 flex-col items-center justify-center px-6 py-12"
      >
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-semibold">AgendaFlow</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight">Bem-vindo de volta</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Entre com sua conta para continuar
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={form.email}
                onChange={set('email')}
                className={errors.email ? 'border-destructive' : ''}
                autoComplete="email"
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                  className={errors.password ? 'border-destructive pr-10' : 'pr-10'}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Entrando...</>
              ) : (
                <>Entrar <ArrowRight className="h-4 w-4" /></>
              )}
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm">
            <p className="font-medium text-foreground/80 mb-1">Acesso demo</p>
            <p className="text-muted-foreground text-xs">Email: <span className="font-mono">demo@agendaflow.com</span></p>
            <p className="text-muted-foreground text-xs">Senha: <span className="font-mono">demo1234</span></p>
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Não tem conta?{' '}
            <Link to="/register" className="font-medium text-primary hover:underline">
              Criar conta
            </Link>
          </p>
        </div>
      </motion.div>

      {/* Right panel */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="hidden lg:flex flex-1 flex-col items-center justify-center bg-card border-l border-border p-12"
      >
        <div className="max-w-sm text-center">
          <div className="mb-6 mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Zap className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-2xl font-bold mb-3">Gerencie seus agendamentos com eficiência</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Dashboard completo para salões, clínicas e prestadores de serviço. Controle clientes, serviços e faturamento em um só lugar.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 text-left">
            {[
              ['55+', 'Agendamentos gerenciados'],
              ['20+', 'Clientes cadastrados'],
              ['8+', 'Serviços ativos'],
              ['100%', 'Dados em tempo real'],
            ].map(([n, l]) => (
              <div key={l} className="rounded-lg border border-border p-3">
                <p className="text-lg font-bold text-primary">{n}</p>
                <p className="text-xs text-muted-foreground">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
