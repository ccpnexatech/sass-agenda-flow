import { useLocalStorage } from './useLocalStorage'
import { generateId } from '../lib/utils'
import { DEMO_USER, SERVICES, CLIENTS, APPOINTMENTS } from '../data/seed'

export function useClients() {
  const [clients, setClients] = useLocalStorage('af_clients', CLIENTS)

  const addClient = (data) => {
    const client = { id: generateId(), createdAt: new Date().toISOString(), active: true, ...data }
    setClients(prev => [client, ...prev])
    return client
  }

  const updateClient = (id, data) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, ...data } : c))
  }

  const deleteClient = (id) => {
    setClients(prev => prev.filter(c => c.id !== id))
  }

  return { clients, addClient, updateClient, deleteClient }
}

export function useServices() {
  const [services, setServices] = useLocalStorage('af_services', SERVICES)

  const addService = (data) => {
    const service = { id: generateId(), active: true, ...data }
    setServices(prev => [service, ...prev])
    return service
  }

  const updateService = (id, data) => {
    setServices(prev => prev.map(s => s.id === id ? { ...s, ...data } : s))
  }

  const deleteService = (id) => {
    setServices(prev => prev.filter(s => s.id !== id))
  }

  const toggleService = (id) => {
    setServices(prev => prev.map(s => s.id === id ? { ...s, active: !s.active } : s))
  }

  return { services, addService, updateService, deleteService, toggleService }
}

export function useAppointments() {
  const [appointments, setAppointments] = useLocalStorage('af_appointments', APPOINTMENTS)

  const addAppointment = (data) => {
    const appointment = { id: generateId(), status: 'pending', ...data }
    setAppointments(prev => [appointment, ...prev])
    return appointment
  }

  const updateAppointment = (id, data) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, ...data } : a))
  }

  const deleteAppointment = (id) => {
    setAppointments(prev => prev.filter(a => a.id !== id))
  }

  const confirmAppointment = (id) => updateAppointment(id, { status: 'confirmed' })
  const cancelAppointment = (id) => updateAppointment(id, { status: 'cancelled' })
  const completeAppointment = (id) => updateAppointment(id, { status: 'completed' })

  return {
    appointments,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    confirmAppointment,
    cancelAppointment,
    completeAppointment,
  }
}

export function useUser() {
  const [user, setUser] = useLocalStorage('af_user', DEMO_USER)
  const updateUser = (data) => setUser(prev => ({ ...prev, ...data }))
  return { user, updateUser }
}

export function useTheme() {
  const [theme, setTheme] = useLocalStorage('af_theme', 'dark')

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
  }

  return { theme, toggleTheme }
}
